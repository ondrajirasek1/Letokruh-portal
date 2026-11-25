import { Contact, Organization, ContactRole, ContactStatus, OrganizationType } from './types';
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

    const fullContact: Contact = {
      id,
      firstName: contact.firstName,
      lastName: contact.lastName,
      titleBefore: contact.titleBefore || '',
      titleAfter: contact.titleAfter || '',
      email: contact.email || '',
      phone: contact.phone || '',
      birthDate: contact.birthDate || '',
      age: contact.age || undefined,
      street: contact.street || '',
      city: contact.city || '',
      zip: contact.zip || '',
      district: contact.district || '',
      roles: contact.roles && contact.roles.length > 0 ? contact.roles : ['dobrovolnik'],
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

  // Reset kontaktů na původní ukázková data
  resetToInitialContacts(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_CONTACTS_KEY, JSON.stringify(INITIAL_CONTACTS));
    }
  },

  // Export kontaktů do formátu CSV (s podporou českých znaků a MS Excelu)
  exportToCSV(contacts: Contact[]): string {
    const headers = [
      'ID',
      'Jméno',
      'Příjmení',
      'E-mail',
      'Telefon',
      'Role',
      'Stav',
      'Město',
      'Městská část',
      'Organizace',
      'Pozice',
      'Školení absolvováno',
      'Datum školení',
      'Poznámka'
    ];

    const rows = contacts.map(c => [
      c.id,
      `"${(c.firstName || '').replace(/"/g, '""')}"`,
      `"${(c.lastName || '').replace(/"/g, '""')}"`,
      `"${(c.email || '').replace(/"/g, '""')}"`,
      `"${(c.phone || '').replace(/"/g, '""')}"`,
      `"${(c.roles || []).join(', ')}"`,
      `"${c.status || ''}"`,
      `"${(c.city || '').replace(/"/g, '""')}"`,
      `"${(c.district || '').replace(/"/g, '""')}"`,
      `"${(c.organizationName || '').replace(/"/g, '""')}"`,
      `"${(c.organizationPosition || '').replace(/"/g, '""')}"`,
      c.training?.completed ? 'ANO' : 'NE',
      c.training?.date || '',
      `"${(c.notes || '').replace(/"/g, '""')}"`,
    ]);

    // Používáme středník jako oddělovač (standard pro český Excel) a UTF-8 BOM
    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\r\n');
    return csvContent;
  },

  // Import CSV dat z tabulek Google Sheets / Excel
  parseAndImportCSV(csvText: string): { importedCount: number; errors: string[] } {
    const errors: string[] = [];
    if (!csvText || !csvText.trim()) {
      return { importedCount: 0, errors: ['Soubor je prázdný'] };
    }

    // Detekce oddělovače (středník nebo čárka)
    const first500 = csvText.slice(0, 500);
    const semicolonCount = (first500.match(/;/g) || []).length;
    const commaCount = (first500.match(/,/g) || []).length;
    const delimiter = semicolonCount >= commaCount ? ';' : ',';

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

    // Namapování sloupců
    const colIndex = {
      firstName: header.findIndex(h => (h.includes('jméno') || h.includes('jmeno') || h.includes('first')) && !h.includes('příjmení') && !h.includes('prijmeni') && !h.includes('celé') && !h.includes('cele')),
      lastName: header.findIndex(h => h.includes('příjmení') || h.includes('prijmeni') || h.includes('last')),
      fullName: header.findIndex(h => h.includes('celé jméno') || h.includes('cele jmeno') || h.includes('jméno a příjmení') || h === 'jméno' || h === 'jmeno'),
      combinedTelEmail: header.findIndex(h => (h.includes('tel') || h.includes('mobil')) && (h.includes('mail') || h.includes('e-mail'))),
      email: header.findIndex(h => (h.includes('mail') || h.includes('e-mail')) && !h.includes('tel') && !h.includes('mobil')),
      phone: header.findIndex(h => (h.includes('telefon') || h.includes('mobil') || h.includes('tel')) && !h.includes('mail')),
      contactDate: header.findIndex(h => h.includes('datum')),
      contactMethod: header.findIndex(h => h.includes('způsob') || h.includes('zpusob')),
      handledBy: header.findIndex(h => h.includes('vyřídil') || h.includes('vyridil')),
      handledWhen: header.findIndex(h => h.includes('kdy')),
      handledHow: header.findIndex(h => h.includes('jak') || h.includes('výsledek') || h.includes('vysledek')),
      role: header.findIndex(h => h.includes('role') || h.includes('kategorie') || h.includes('typ')),
      city: header.findIndex(h => h.includes('město') || h.includes('mesto') || h.includes('obec')),
      district: header.findIndex(h => h.includes('část') || h.includes('cast') || h.includes('obvod') || h.includes('praha')),
      org: header.findIndex(h => h.includes('organizace') || h.includes('firma') || h.includes('domov')),
      notes: header.findIndex(h => h.includes('poznámk') || h.includes('poznamk') || h.includes('detail')),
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

        // Určení role
        let roles: ContactRole[] = ['dobrovolnik'];
        if (colIndex.role >= 0 && row[colIndex.role]) {
          const rStr = row[colIndex.role].toLowerCase();
          const detected: ContactRole[] = [];
          if (rStr.includes('dobrovol')) detected.push('dobrovolnik');
          if (rStr.includes('senior') || rStr.includes('klient') || rStr.includes('přijímající') || rStr.includes('prijimajici')) detected.push('prijimajici_osoba');
          if (rStr.includes('novin') || rStr.includes('méd')) detected.push('novinar');
          if (rStr.includes('dár') || rStr.includes('dar')) detected.push('darce');
          if (rStr.includes('partn')) detected.push('partner');
          if (rStr.includes('org')) detected.push('organizace_kontakt');
          if (rStr.includes('stát') || rStr.includes('stat')) detected.push('statni_sprava');
          if (detected.length > 0) roles = detected;
        }

        // Určení stavu
        let status: ContactStatus = 'novy_zajemce';
        const combinedNotes = (notes + ' ' + (colIndex.handledHow >= 0 ? row[colIndex.handledHow] : '')).toLowerCase();
        if (combinedNotes.includes('nepoužiteln') || combinedNotes.includes('neozval') || combinedNotes.includes('odmítl')) {
          status = 'neaktivni';
        } else if (combinedNotes.includes('smlouv') || combinedNotes.includes('začne') || combinedNotes.includes('aktivní') || combinedNotes.includes('dochází')) {
          status = 'aktivni';
        }

        const newContact: Contact = {
          id: `imp-${Date.now()}-${i}`,
          firstName,
          lastName,
          titleBefore: titleBefore || undefined,
          age,
          email,
          phone,
          city,
          district,
          organizationName: orgName,
          roles,
          status,
          notes,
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
