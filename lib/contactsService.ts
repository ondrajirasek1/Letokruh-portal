import { Contact, Organization, ContactRole, ContactStatus, OrganizationType } from './types';

// Pomocná funkce pro rozpoznání a normalizaci pobočky (Bořislavka / Michelská)
export function normalizeBranch(val?: string): 'Bořislavka' | 'Michelská' | undefined {
  if (!val) return undefined;
  const s = val.trim().toLowerCase();
  if (s === 'b' || s.startsWith('boř') || s.startsWith('bor')) return 'Bořislavka';
  if (s === 'm' || s.startsWith('mich')) return 'Michelská';
  return undefined;
}
import { calculateAge, CanonicalRole } from './roleSchema';
import { INITIAL_CONTACTS, INITIAL_ORGANIZATIONS } from './mockData';
import { db } from './firebase';
import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  deleteDoc, 
  serverTimestamp 
} from 'firebase/firestore';

const LOCAL_STORAGE_CONTACTS_KEY = 'letokruh_contacts_v1';
const LOCAL_STORAGE_ORGS_KEY = 'letokruh_orgs_v1';
const LOGGED_IN_MEMBER_KEY = 'letokruh_logged_in_member_id';

// Bezpečné načtení z localStorage
function getLocalContacts(): Contact[] {
  if (typeof window === 'undefined') return INITIAL_CONTACTS;
  const saved = localStorage.getItem(LOCAL_STORAGE_CONTACTS_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // ignore
    }
  }
  localStorage.setItem(LOCAL_STORAGE_CONTACTS_KEY, JSON.stringify(INITIAL_CONTACTS));
  return INITIAL_CONTACTS;
}

function saveLocalContacts(contacts: Contact[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_STORAGE_CONTACTS_KEY, JSON.stringify(contacts));
  }
}

function getLocalOrgs(): Organization[] {
  if (typeof window === 'undefined') return INITIAL_ORGANIZATIONS;
  const saved = localStorage.getItem(LOCAL_STORAGE_ORGS_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // ignore
    }
  }
  localStorage.setItem(LOCAL_STORAGE_ORGS_KEY, JSON.stringify(INITIAL_ORGANIZATIONS));
  return INITIAL_ORGANIZATIONS;
}

function saveLocalOrgs(orgs: Organization[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_STORAGE_ORGS_KEY, JSON.stringify(orgs));
  }
}

// Contacts Service API
export const contactsService = {
  async getContacts(): Promise<Contact[]> {
    try {
      if (typeof window !== 'undefined' && db) {
        const colRef = collection(db, 'contacts');
        const snapshot = await getDocs(colRef);
        if (!snapshot.empty) {
          const list: Contact[] = [];
          snapshot.forEach(docSnap => {
            list.push({ id: docSnap.id, ...(docSnap.data() as Omit<Contact, 'id'>) });
          });
          saveLocalContacts(list);
          return list;
        }
      }
    } catch (err) {
      console.warn('Firestore fallback to local cache:', err);
    }
    return getLocalContacts();
  },

  async saveContact(contact: Partial<Contact> & { firstName: string; lastName: string }): Promise<Contact> {
    const contacts = getLocalContacts();
    const id = contact.id || `cnt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const now = new Date().toISOString();

    const computedAge = contact.birthDate ? calculateAge(contact.birthDate) : contact.age;

    const fullContact: Contact = {
      ...contact,
      id,
      firstName: contact.firstName,
      lastName: contact.lastName,
      titleBefore: contact.titleBefore || '',
      titleAfter: contact.titleAfter || '',
      email: contact.email || '',
      phone: contact.phone || '',
      birthDate: contact.birthDate || '',
      age: computedAge,
      street: contact.street || '',
      city: contact.city || '',
      zip: contact.zip || '',
      district: contact.district || '',
      roles: contact.roles && contact.roles.length > 0 ? contact.roles : ['zajemce'],
      status: contact.status || 'novy_zajemce',
      organizationId: contact.organizationId || '',
      organizationName: contact.organizationName || '',
      organizationPosition: contact.organizationPosition || '',
      training: contact.training || { completed: false },
      volunteerAreas: contact.volunteerAreas || [],
      healthCertificateUrl: contact.healthCertificateUrl || '',
      criminalRecordUrl: contact.criminalRecordUrl || '',
      photoUrl: contact.photoUrl || '',
      ecomailSynced: contact.ecomailSynced || false,
      ecomailLastSync: contact.ecomailLastSync || '',
      ecomailTags: contact.ecomailTags || [],
      notes: contact.notes || '',
      tags: contact.tags || [],
      createdAt: contact.createdAt || now,
      updatedAt: now,
    };

    // Uložit lokálně
    const index = contacts.findIndex(c => c.id === id);
    if (index >= 0) {
      contacts[index] = fullContact;
    } else {
      contacts.unshift(fullContact);
    }
    saveLocalContacts(contacts);

    // Zkusit uložit do Firestore
    try {
      if (db) {
        await setDoc(doc(db, 'contacts', id), {
          ...fullContact,
          updatedAt: serverTimestamp(),
        }, { merge: true });
      }
    } catch (err) {
      console.warn('Could not write contact to Firestore, kept in local storage:', err);
    }

    return fullContact;
  },

  async deleteContact(id: string): Promise<void> {
    const contacts = getLocalContacts().filter(c => c.id !== id);
    saveLocalContacts(contacts);
    try {
      if (db) {
        await deleteDoc(doc(db, 'contacts', id));
      }
    } catch (err) {
      console.warn('Failed deleting from Firestore:', err);
    }
  },

  // Zabezpečená relace člena (kdo je přihlášený do osobního profilu)
  getLoggedInMember(): Contact | null {
    if (typeof window === 'undefined') return null;
    const memberId = localStorage.getItem(LOGGED_IN_MEMBER_KEY);
    if (!memberId) return null;
    const contacts = getLocalContacts();
    return contacts.find(c => c.id === memberId) || null;
  },

  setLoggedInMember(contactId: string | null): void {
    if (typeof window === 'undefined') return;
    if (contactId) {
      localStorage.setItem(LOGGED_IN_MEMBER_KEY, contactId);
    } else {
      localStorage.removeItem(LOGGED_IN_MEMBER_KEY);
    }
  },

  logoutMember(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(LOGGED_IN_MEMBER_KEY);
  },

  async loginMember(email: string, password?: string): Promise<{ success: boolean; contact?: Contact; error?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    const contacts = await this.getContacts();
    const contact = contacts.find(c => c.email && c.email.trim().toLowerCase() === cleanEmail);

    if (!contact) {
      return {
        success: false,
        error: 'Uživatel s tímto e-mailem nebyl v databázi Letokruhu nalezen. Vyplňte prosím nejdříve registrační dotazník.'
      };
    }

    // Pokud ještě nemá zapsané heslo, nastavíme mu ho při prvním přihlášení
    if (!contact.password) {
      if (password && password.trim().length >= 4) {
        contact.password = password.trim();
        await this.saveContact({ ...contact, firstName: contact.firstName, lastName: contact.lastName });
      } else {
        return {
          success: false,
          error: 'Při prvním přihlášení zadejte heslo o délce alespoň 4 znaky pro zabezpečení vašeho účtu.'
        };
      }
    } else {
      // Pokud heslo má, ověříme ho
      if (password && contact.password !== password.trim()) {
        return { success: false, error: 'Zadané heslo není správné.' };
      }
    }

    this.setLoggedInMember(contact.id);
    return { success: true, contact };
  },

  async getOrganizations(): Promise<Organization[]> {
    try {
      if (typeof window !== 'undefined' && db) {
        const colRef = collection(db, 'organizations');
        const snapshot = await getDocs(colRef);
        if (!snapshot.empty) {
          const list: Organization[] = [];
          snapshot.forEach(docSnap => {
            list.push({ id: docSnap.id, ...(docSnap.data() as Omit<Organization, 'id'>) });
          });
          saveLocalOrgs(list);
          return list;
        }
      }
    } catch (err) {
      console.warn('Firestore fallback for orgs:', err);
    }
    return getLocalOrgs();
  },

  async saveOrganization(org: Partial<Organization> & { name: string; type: OrganizationType }): Promise<Organization> {
    const orgs = getLocalOrgs();
    const id = org.id || `org-${Date.now()}`;
    const now = new Date().toISOString();

    const fullOrg: Organization = {
      id,
      name: org.name,
      ico: org.ico || '',
      type: org.type,
      isBranch: org.isBranch || false,
      parentOrganizationId: org.parentOrganizationId || '',
      parentOrganizationName: org.parentOrganizationName || '',
      street: org.street || '',
      city: org.city || '',
      zip: org.zip || '',
      district: org.district || '',
      phone: org.phone || '',
      email: org.email || '',
      website: org.website || '',
      primaryContactName: org.primaryContactName || '',
      primaryContactId: org.primaryContactId || '',
      contractStatus: org.contractStatus || 'zadna',
      contractValidUntil: org.contractValidUntil || '',
      notes: org.notes || '',
      tags: org.tags || [],
      createdAt: org.createdAt || now,
      updatedAt: now,
    };

    const index = orgs.findIndex(o => o.id === id);
    if (index >= 0) {
      orgs[index] = fullOrg;
    } else {
      orgs.unshift(fullOrg);
    }
    saveLocalOrgs(orgs);

    try {
      if (db) {
        await setDoc(doc(db, 'organizations', id), fullOrg, { merge: true });
      }
    } catch (err) {
      console.warn('Firestore org write error:', err);
    }

    return fullOrg;
  },

  // Smazat všechny kontakty vytvořené importem (nebo reset na výchozí stav)
  clearImportedContacts(): number {
    const contacts = getLocalContacts();
    const remaining = contacts.filter(c => !c.id.startsWith('imp-') && !c.firstName.startsWith('Kontakt #') && c.firstName !== 'M/B');
    const removedCount = contacts.length - remaining.length;
    saveLocalContacts(remaining);
    return removedCount;
  },

  // Změna role a stavu pro naposledy importované kontakty (např. rychlá oprava na Aktivní dobrovolníky)
  changeImportedContactsRole(newRole: ContactRole = 'aktivni_dobrovolnik', newStatus: ContactStatus = 'aktivni'): number {
    const contacts = getLocalContacts();
    let updatedCount = 0;
    const updated = contacts.map(c => {
      if (c.id.startsWith('imp-')) {
        updatedCount++;
        return {
          ...c,
          roles: [newRole],
          status: newStatus,
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });
    saveLocalContacts(updated);
    return updatedCount;
  },

  // Reset kontaktů na původní ukázková data
  resetToInitialContacts(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_CONTACTS_KEY, JSON.stringify(INITIAL_CONTACTS));
    }
  },

  // Export kontaktů do formátu CSV (s podporou českých znaků a MS Excelu)
  exportToCSV(contacts: Contact[]): string {
    const headers = [
      'Pořadové číslo',
      'Pobočka (B/M)',
      'Jméno',
      'Příjmení',
      'Název organizace',
      'Datum narození',
      'Věk',
      'RČ',
      'E-mail',
      'Telefon',
      'Ulice',
      'Město',
      'Městská část',
      'PSČ',
      'Web',
      'Role',
      'Stav',
      'Zpracoval',
      'Podpis smlouvy',
      'Propojení',
      'Dobrovolnické hodiny',
      'Stav komunikace',
      'Zdravotní posudek',
      'Trestní rejstřík',
      'Vstupní školení',
      'Motivace',
      'Důvod poptávky',
      'Akce',
      'Dobroklub',
      'Poznámka koordinátora'
    ];

    const rows = contacts.map(c => [
      c.sequenceNumber || '',
      c.mb || '',
      `"${(c.firstName || '').replace(/"/g, '""')}"`,
      `"${(c.lastName || '').replace(/"/g, '""')}"`,
      `"${(c.orgName || c.organizationName || '').replace(/"/g, '""')}"`,
      c.birthDate || '',
      calculateAge(c.birthDate) || c.age || '',
      c.rc || '',
      `"${(c.email || '').replace(/"/g, '""')}"`,
      `"${(c.phone || '').replace(/"/g, '""')}"`,
      `"${(c.street || '').replace(/"/g, '""')}"`,
      `"${(c.city || '').replace(/"/g, '""')}"`,
      `"${(c.volunteerDistrict || c.district || '').replace(/"/g, '""')}"`,
      c.zip || '',
      `"${(c.website || '').replace(/"/g, '""')}"`,
      `"${(c.roles || []).join(', ')}"`,
      `"${c.status || ''}"`,
      `"${(c.coordinatorName || '').replace(/"/g, '""')}"`,
      c.contractDate || '',
      `"${(c.connectionName || '').replace(/"/g, '""')}"`,
      c.volunteerHours !== undefined ? c.volunteerHours : '',
      `"${(c.communicationStatus || '').replace(/"/g, '""')}"`,
      c.healthCertificateStatus || '',
      c.criminalRecordStatus || '',
      c.introTrainingStatus || (c.training?.completed ? 'ano' : 'čeká'),
      `"${(c.motivationVolunteering || '').replace(/"/g, '""')}"`,
      `"${(c.reasonNeedsVolunteer || '').replace(/"/g, '""')}"`,
      `"${(c.actionsEvents || '').replace(/"/g, '""')}"`,
      c.dobroklubMemberInterest ? 'ANO' : 'NE',
      `"${(c.coordinatorNote || c.notes || '').replace(/"/g, '""')}"`,
    ]);

    // Používáme středník jako oddělovač (standard pro český Excel) a UTF-8 BOM
    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\r\n');
    return csvContent;
  },

  // Import CSV dat z tabulek Google Sheets / Excel
  parseAndImportCSV(
    csvText: string,
    context?: {
      sheetName?: string;
      fileName?: string;
      targetRole?: ContactRole | 'auto';
      targetStatus?: ContactStatus | 'auto';
    }
  ): { importedCount: number; errors: string[] } {
    const errors: string[] = [];
    if (!csvText || !csvText.trim()) {
      return { importedCount: 0, errors: ['Soubor je prázdný'] };
    }

    // Ochrana před binárními soubory (např. starší pokus o nahrání Excelu jako text)
    if (csvText.startsWith('PK\x03\x04') || csvText.includes('\u0000') || (csvText.length > 50 && (csvText.match(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g) || []).length > 5)) {
      return { 
        importedCount: 0, 
        errors: ['Soubor byl načten jako binární data. Obnovte prosím stránku v prohlížeči (Ctrl+F5 nebo F5) pro aktivaci nového Excel importéru.'] 
      };
    }

    // Detekce oddělovače (středník nebo čárka)
    const first500 = csvText.slice(0, 500);
    const semicolonCount = (first500.match(/;/g) || []).length;
    const commaCount = (first500.match(/,/g) || []).length;
    const delimiter = semicolonCount >= commaCount ? ';' : ',';

    // Inteligentní rozpoznání výchozí role a stavu podle kontextu listu/souboru
    let sheetDefaultRole: ContactRole | null = null;
    let sheetDefaultStatus: ContactStatus | null = null;

    if (context?.targetRole && context.targetRole !== 'auto') {
      sheetDefaultRole = context.targetRole;
      if (context.targetStatus && context.targetStatus !== 'auto') {
        sheetDefaultStatus = context.targetStatus;
      } else {
        sheetDefaultStatus = context.targetRole === 'zajemce' ? 'novy_zajemce' : (context.targetRole === 'neaktivni_dobrovolnik' ? 'neaktivni' : 'aktivni');
      }
    } else {
      const combinedContext = `${context?.sheetName || ''} ${context?.fileName || ''} ${first500}`.toLowerCase();
      if (combinedContext.includes('aktivní') || combinedContext.includes('aktivni')) {
        sheetDefaultRole = 'aktivni_dobrovolnik';
        sheetDefaultStatus = 'aktivni';
      } else if (combinedContext.includes('neaktivní') || combinedContext.includes('neaktivni') || combinedContext.includes('býval') || combinedContext.includes('byval')) {
        sheetDefaultRole = 'neaktivni_dobrovolnik';
        sheetDefaultStatus = 'neaktivni';
      } else if (combinedContext.includes('zájem') || combinedContext.includes('zajem')) {
        sheetDefaultRole = 'zajemce';
        sheetDefaultStatus = 'novy_zajemce';
      } else if (combinedContext.includes('přijímající') || combinedContext.includes('prijimajici') || combinedContext.includes('klient') || combinedContext.includes('senior')) {
        sheetDefaultRole = 'prijimajici_osoba';
        sheetDefaultStatus = 'aktivni';
      } else if (combinedContext.includes('organizac') || combinedContext.includes('partner')) {
        sheetDefaultRole = 'organizace';
        sheetDefaultStatus = 'aktivni';
      } else if (combinedContext.includes('dár') || combinedContext.includes('dar')) {
        sheetDefaultRole = 'darce';
        sheetDefaultStatus = 'aktivni';
      }
    }

    const allRows = parseCSV(csvText, delimiter);
    if (allRows.length < 2) {
      return { importedCount: 0, errors: ['Soubor neobsahuje dostatek dat'] };
    }

    // Najdeme řádek se skutečnou hlavičkou (přeskočíme případné úvodní nadpisy a poznámky z Google Tabulek)
    let headerRowIndex = -1;
    const headerKeywords = ['jméno', 'jmeno', 'příjmení', 'prijmeni', 'kontakt', 'telefon', 'mobil', 'mail', 'role', 'm/b'];

    for (let r = 0; r < Math.min(allRows.length, 15); r++) {
      const row = allRows[r];
      const matchesKeyword = row.some(cell => {
        const lower = cell.trim().toLowerCase();
        return headerKeywords.some(kw => lower.includes(kw));
      });
      if (matchesKeyword) {
        headerRowIndex = r;
        break;
      }
    }

    if (headerRowIndex === -1) {
      headerRowIndex = 0;
    }

    const header = allRows[headerRowIndex].map(h => h.trim().toLowerCase());
    const dataRows = allRows.slice(headerRowIndex + 1);

    // Namapování sloupců podle sjednocené matrice Letokruhu
    const colIndex = {
      mb: header.findIndex(h => h === 'm/b' || h === 'b/m' || h === 'mb' || h === 'bm' || h.includes('m/b') || h.includes('b/m') || h.includes('pobočk') || h.includes('středisk')),
      sequenceNumber: header.findIndex(h => h.includes('pořadové') || h.includes('poradove') || h.includes('číslo') || h.includes('cislo')),
      firstName: header.findIndex(h => (h.includes('jméno') || h.includes('jmeno') || h.includes('first')) && !h.includes('příjmení') && !h.includes('prijmeni') && !h.includes('celé') && !h.includes('cele')),
      lastName: header.findIndex(h => h.includes('příjmení') || h.includes('prijmeni') || h.includes('last')),
      fullName: header.findIndex(h => h.includes('celé jméno') || h.includes('cele jmeno') || h.includes('jméno a příjmení') || h === 'jméno' || h === 'jmeno'),
      combinedTelEmail: header.findIndex(h => (h.includes('tel') || h.includes('mobil')) && (h.includes('mail') || h.includes('e-mail'))),
      email: header.findIndex(h => (h.includes('mail') || h.includes('e-mail')) && !h.includes('tel') && !h.includes('mobil')),
      phone: header.findIndex(h => (h.includes('telefon') || h.includes('mobil') || h.includes('tel')) && !h.includes('mail')),
      birthDate: header.findIndex(h => h.includes('narozen') || h.includes('datum nar')),
      rc: header.findIndex(h => h.includes('rč') || h.includes('rc') || h.includes('rodné') || h.includes('rodne')),
      contactDate: header.findIndex(h => h.includes('datum kontaktu') || h.includes('kontaktoval')),
      contactMethod: header.findIndex(h => h.includes('způsob') || h.includes('zpusob')),
      handledBy: header.findIndex(h => h.includes('vyřídil') || h.includes('vyridil')),
      handledWhen: header.findIndex(h => h.includes('kdy')),
      handledHow: header.findIndex(h => h.includes('jak') || h.includes('výsledek') || h.includes('vysledek')),
      role: header.findIndex(h => h.includes('role') || h.includes('kategorie') || h.includes('typ')),
      city: header.findIndex(h => h.includes('město') || h.includes('mesto') || h.includes('obec')),
      district: header.findIndex(h => h.includes('část') || h.includes('cast') || h.includes('obvod') || h.includes('praha')),
      street: header.findIndex(h => h.includes('ulice') || h.includes('adresa')),
      zip: header.findIndex(h => h.includes('psč') || h.includes('psc')),
      org: header.findIndex(h => h.includes('organizace') || h.includes('firma') || h.includes('domov') || h.includes('název') || h.includes('nazev')),
      website: header.findIndex(h => h.includes('www') || h.includes('web')),
      notes: header.findIndex(h => h.includes('poznámk') || h.includes('poznamk') || h.includes('detail')),
      motivationVolunteering: header.findIndex(h => h.includes('motivace') || h.includes('proč chce dobrovolničit')),
      reasonNeedsVolunteer: header.findIndex(h => h.includes('důvod') || h.includes('duvod') || h.includes('proč chce dobrovolníka')),
      availabilitySchedule: header.findIndex(h => h.includes('časové možnosti') || h.includes('casove moznosti')),
      coordinatorName: header.findIndex(h => h.includes('zpracoval') || h.includes('koordinátor') || h.includes('koordinator')),
      communicationStatus: header.findIndex(h => h.includes('stav komunikace') || h.includes('aktuální stav')),
      healthCertificateStatus: header.findIndex(h => h.includes('zdravotní posudek') || h.includes('posudek')),
      criminalRecordStatus: header.findIndex(h => h.includes('trestní rejstřík') || h.includes('rejstrik')),
      childCertificateStatus: header.findIndex(h => h.includes('dětský certifikát') || h.includes('detsky')),
      introTrainingStatus: header.findIndex(h => h.includes('vstupní školení') || h.includes('vstupni skoleni')),
      contractDate: header.findIndex(h => h.includes('smlouv')),
      connectionName: header.findIndex(h => h.includes('propojení') || h.includes('propojeni')),
      volunteerHours: header.findIndex(h => h.includes('hodin')),
      dobroklubMemberInterest: header.findIndex(h => h.includes('dobroklub')),
      actionsEvents: header.findIndex(h => h.includes('akce')),
    };

    const currentContacts = getLocalContacts();
    let count = 0;

    for (let i = 0; i < dataRows.length; i++) {
      try {
        const row = dataRows[i];
        if (row.length === 0 || row.every(cell => !cell.trim())) continue;

        let firstName = '';
        let lastName = '';
        let titleBefore = '';
        let age: number | undefined = undefined;
        const tags: string[] = [];

        // Parsování jména a příjmení
        if (colIndex.fullName >= 0 && row[colIndex.fullName]?.trim()) {
          let rawName = row[colIndex.fullName].trim();

          // Detekce věku např. (23 let), (36let), (24), (14!)
          const ageMatch = rawName.match(/\((\d{1,2})\s*(?:let|roku|!)?\)/i);
          if (ageMatch) {
            age = parseInt(ageMatch[1], 10);
          }

          // Speciální označení v závorce např. (JUDO), (SEDO...)
          const bracketMatch = rawName.match(/\(([^)]+)\)/);
          if (bracketMatch && !ageMatch) {
            tags.push(bracketMatch[1].trim());
          }
          if (rawName.includes('JUDO') && !tags.includes('JUDO')) {
            tags.push('JUDO');
          }

          // Očištění jména od závorek
          let cleanName = rawName.replace(/\([^)]*\)/g, '').replace(/JUDO/g, '').trim();

          // Detekce akademického titulu před jménem
          const titleMatch = cleanName.match(/^(Mgr|Ing|Bc|BcA|PhDr|MUDr|MVDr|RNDr)\.?\s+/i);
          if (titleMatch) {
            titleBefore = titleMatch[1] + '.';
            cleanName = cleanName.replace(titleMatch[0], '').trim();
          }

          const parts = cleanName.split(/\s+/).filter(Boolean);
          if (parts.length === 1) {
            firstName = parts[0];
            lastName = '';
          } else if (parts.length === 2) {
            firstName = parts[0];
            lastName = parts[1];
          } else if (parts.length > 2) {
            firstName = parts[0];
            lastName = parts.slice(1).join(' ');
          }
        } else {
          if (colIndex.firstName >= 0 && row[colIndex.firstName]?.trim()) {
            firstName = row[colIndex.firstName].trim();
          }
          if (colIndex.lastName >= 0 && row[colIndex.lastName]?.trim()) {
            lastName = row[colIndex.lastName].trim();
          }
        }

        // Pokud jméno chybí, zkusíme další neprázdné sloupce
        if (!firstName && !lastName) {
          const candidate = row.find(c => c && c.trim().length > 1 && !c.includes('@') && !/^\+?[0-9\s-]{6,}$/.test(c.trim()));
          if (candidate) {
            firstName = candidate.trim();
          } else {
            continue; // Přeskočit prázdný řádek
          }
        }

        // Ignorovat řádky, které vypadají jako další hlavičky nebo vysvětlivky
        if (firstName.toLowerCase().includes('jméno') || firstName.toLowerCase().includes('modře -')) {
          continue;
        }

        // Chytrá extrakce e-mailu a telefonu (i když jsou v jednom sloupci tel. / e-mail)
        let email = '';
        let phone = '';

        const contactStr = [
          colIndex.combinedTelEmail >= 0 ? row[colIndex.combinedTelEmail] : '',
          colIndex.email >= 0 ? row[colIndex.email] : '',
          colIndex.phone >= 0 ? row[colIndex.phone] : '',
        ].filter(Boolean).join(' ');

        const emailMatch = contactStr.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
        if (emailMatch) {
          email = emailMatch[1].trim();
        }

        const withoutEmail = contactStr.replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi, '').replace(/[/,;]/g, ' ');
        const phoneMatch = withoutEmail.match(/(\+?[0-9][0-9\s-]{5,15}[0-9])/);
        if (phoneMatch) {
          const rawDigits = phoneMatch[1].replace(/[\s-]/g, '');
          if (rawDigits.length === 9 && !rawDigits.startsWith('+')) {
            phone = `+420 ${rawDigits.slice(0, 3)} ${rawDigits.slice(3, 6)} ${rawDigits.slice(6)}`;
          } else {
            phone = phoneMatch[1].trim();
          }
        }

        const city = colIndex.city >= 0 ? (row[colIndex.city]?.trim() || '') : '';
        const district = colIndex.district >= 0 ? (row[colIndex.district]?.trim() || '') : '';
        const orgName = colIndex.org >= 0 ? (row[colIndex.org]?.trim() || '') : '';

        // Sestavení přehledné poznámky ze všech sloupců historie kontaktu
        const noteItems: string[] = [];
        if (colIndex.contactDate >= 0 && row[colIndex.contactDate]?.trim()) {
          noteItems.push(`Datum kontaktu: ${row[colIndex.contactDate].trim()}`);
        }
        if (colIndex.contactMethod >= 0 && row[colIndex.contactMethod]?.trim()) {
          noteItems.push(`Způsob: ${row[colIndex.contactMethod].trim()}`);
        }
        if (colIndex.handledBy >= 0 && row[colIndex.handledBy]?.trim()) {
          noteItems.push(`Vyřídil/a: ${row[colIndex.handledBy].trim()}`);
        }
        if (colIndex.handledWhen >= 0 && row[colIndex.handledWhen]?.trim()) {
          noteItems.push(`Kdy: ${row[colIndex.handledWhen].trim()}`);
        }
        if (colIndex.handledHow >= 0 && row[colIndex.handledHow]?.trim()) {
          noteItems.push(`Záznam: ${row[colIndex.handledHow].trim()}`);
        }
        if (colIndex.notes >= 0 && row[colIndex.notes]?.trim()) {
          noteItems.push(row[colIndex.notes].trim());
        }

        const notes = noteItems.join(' | ');

        const birthDate = colIndex.birthDate >= 0 ? (row[colIndex.birthDate]?.trim() || '') : '';
        if (birthDate && !age) {
          age = calculateAge(birthDate);
        }

        const sequenceNumber = colIndex.sequenceNumber >= 0 ? (row[colIndex.sequenceNumber]?.trim() || '') : '';
        const rawMb = colIndex.mb >= 0 ? (row[colIndex.mb]?.trim() || '') : '';
        const mb = normalizeBranch(rawMb) || (rawMb.toUpperCase() === 'B' ? 'Bořislavka' : rawMb.toUpperCase() === 'M' ? 'Michelská' : (rawMb || undefined));
        const rc = colIndex.rc >= 0 ? (row[colIndex.rc]?.trim() || '') : '';
        const street = colIndex.street >= 0 ? (row[colIndex.street]?.trim() || '') : '';
        const zip = colIndex.zip >= 0 ? (row[colIndex.zip]?.trim() || '') : '';
        const website = colIndex.website >= 0 ? (row[colIndex.website]?.trim() || '') : '';
        const coordinatorName = colIndex.coordinatorName >= 0 ? (row[colIndex.coordinatorName]?.trim() || '') : (colIndex.handledBy >= 0 ? row[colIndex.handledBy]?.trim() || '' : '');
        const communicationStatus = colIndex.communicationStatus >= 0 ? (row[colIndex.communicationStatus]?.trim() || '') : '';
        const healthCertificateStatus = colIndex.healthCertificateStatus >= 0 ? (row[colIndex.healthCertificateStatus]?.trim() || '') : '';
        const criminalRecordStatus = colIndex.criminalRecordStatus >= 0 ? (row[colIndex.criminalRecordStatus]?.trim() || '') : '';
        const childCertificateStatus = colIndex.childCertificateStatus >= 0 ? (row[colIndex.childCertificateStatus]?.trim() || '') : '';
        const introTrainingStatus = colIndex.introTrainingStatus >= 0 ? (row[colIndex.introTrainingStatus]?.trim() || '') : '';
        const contractDate = colIndex.contractDate >= 0 ? (row[colIndex.contractDate]?.trim() || '') : '';
        const connectionName = colIndex.connectionName >= 0 ? (row[colIndex.connectionName]?.trim() || '') : '';
        const volunteerHours = colIndex.volunteerHours >= 0 && row[colIndex.volunteerHours] ? parseFloat(row[colIndex.volunteerHours]) || undefined : undefined;
        const motivationVolunteering = colIndex.motivationVolunteering >= 0 ? (row[colIndex.motivationVolunteering]?.trim() || '') : '';
        const reasonNeedsVolunteer = colIndex.reasonNeedsVolunteer >= 0 ? (row[colIndex.reasonNeedsVolunteer]?.trim() || '') : '';
        const actionsEvents = colIndex.actionsEvents >= 0 ? (row[colIndex.actionsEvents]?.trim() || '') : '';
        const dobroklub = colIndex.dobroklubMemberInterest >= 0 ? /ano|true|1/i.test(row[colIndex.dobroklubMemberInterest]) : false;

        // Určení role
        let roles: ContactRole[] = sheetDefaultRole ? [sheetDefaultRole] : ['zajemce'];
        if (colIndex.role >= 0 && row[colIndex.role]) {
          const rStr = row[colIndex.role].toLowerCase();
          const detected: ContactRole[] = [];
          if (rStr.includes('aktivní') || rStr.includes('aktivni')) detected.push('aktivni_dobrovolnik');
          else if (rStr.includes('neaktivní') || rStr.includes('neaktivni')) detected.push('neaktivni_dobrovolnik');
          else if (rStr.includes('zájem') || rStr.includes('zajem')) detected.push('zajemce');
          else if (rStr.includes('dobrovol')) detected.push('aktivni_dobrovolnik');
          
          if (rStr.includes('senior') || rStr.includes('klient') || rStr.includes('přijímající') || rStr.includes('prijimajici')) detected.push('prijimajici_osoba');
          if (rStr.includes('novin') || rStr.includes('méd') || rStr.includes('media')) detected.push('media');
          if (rStr.includes('dár') || rStr.includes('dar')) detected.push('darce');
          if (rStr.includes('partn')) detected.push('partner');
          if (rStr.includes('org')) detected.push('organizace');
          if (rStr.includes('přátel') || rStr.includes('pratel') || rStr.includes('akce')) detected.push('pratele_letokruhu');
          if (detected.length > 0) roles = detected;
        } else if (!sheetDefaultRole) {
          // Heuristická detekce role pouze pokud nemáme předem danou roli z listu nebo nastavení
          if (reasonNeedsVolunteer) roles = ['prijimajici_osoba'];
          else if (sequenceNumber || contractDate) roles = ['aktivni_dobrovolnik'];
          else if (actionsEvents || dobroklub) roles = ['pratele_letokruhu'];
          else if (orgName && !firstName) roles = ['organizace'];
        }

        // Určení stavu
        let status: ContactStatus = sheetDefaultStatus || (roles.includes('aktivni_dobrovolnik') ? 'aktivni' : 'novy_zajemce');
        const combinedNotes = (notes + ' ' + (colIndex.handledHow >= 0 ? row[colIndex.handledHow] : '')).toLowerCase();
        if (combinedNotes.includes('nepoužiteln') || combinedNotes.includes('neozval') || combinedNotes.includes('odmítl') || roles.includes('neaktivni_dobrovolnik')) {
          status = 'neaktivni';
        } else if (roles.includes('aktivni_dobrovolnik') || combinedNotes.includes('smlouv') || combinedNotes.includes('začne') || combinedNotes.includes('aktivní') || combinedNotes.includes('dochází')) {
          status = 'aktivni';
        }

        const newContact: Contact = {
          id: `imp-${Date.now()}-${i}`,
          firstName,
          lastName,
          titleBefore: titleBefore || undefined,
          birthDate: birthDate || undefined,
          age,
          rc: rc || undefined,
          sequenceNumber: sequenceNumber || undefined,
          mb: mb || undefined,
          email,
          phone,
          street: street || undefined,
          city,
          zip: zip || undefined,
          district,
          organizationName: orgName,
          orgName: orgName || undefined,
          website: website || undefined,
          roles,
          status,
          notes,
          coordinatorName: coordinatorName || undefined,
          communicationStatus: communicationStatus || undefined,
          healthCertificateStatus: healthCertificateStatus || undefined,
          criminalRecordStatus: criminalRecordStatus || undefined,
          childCertificateStatus: childCertificateStatus || undefined,
          introTrainingStatus: introTrainingStatus || undefined,
          contractDate: contractDate || undefined,
          connectionName: connectionName || undefined,
          volunteerHours: volunteerHours,
          motivationVolunteering: motivationVolunteering || undefined,
          reasonNeedsVolunteer: reasonNeedsVolunteer || undefined,
          actionsEvents: actionsEvents || undefined,
          dobroklubMemberInterest: dobroklub || undefined,
          tags: tags.length > 0 ? tags : undefined,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // Zkontrolujeme duplicitu podle emailu nebo plného jména
        const existingIdx = currentContacts.findIndex(c => {
          if (email && c.email && c.email.toLowerCase() === email.toLowerCase()) return true;
          return c.firstName.toLowerCase() === firstName.toLowerCase() && c.lastName.toLowerCase() === lastName.toLowerCase();
        });

        if (existingIdx >= 0) {
          currentContacts[existingIdx] = { ...currentContacts[existingIdx], ...newContact, id: currentContacts[existingIdx].id };
        } else {
          currentContacts.push(newContact);
        }
        count++;
      } catch (err: any) {
        errors.push(`Řádek ${i + 1}: ${err.message || 'Chyba parsování'}`);
      }
    }

    saveLocalContacts(currentContacts);
    return { importedCount: count, errors };
  }
};

// Robustní CSV parser podporující víceřádkové texty v uvozovkách, UTF-8 BOM i české oddělovače
function parseCSV(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let curCell = '';
  let inQuotes = false;

  let cleanText = text;
  if (cleanText.charCodeAt(0) === 0xFEFF) {
    cleanText = cleanText.slice(1);
  }

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        curCell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      currentRow.push(curCell);
      curCell = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      currentRow.push(curCell);
      curCell = '';
      if (currentRow.length > 0 && currentRow.some(c => c.trim().length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
    } else {
      curCell += char;
    }
  }

  if (curCell.length > 0 || currentRow.length > 0) {
    currentRow.push(curCell);
    if (currentRow.some(c => c.trim().length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}
