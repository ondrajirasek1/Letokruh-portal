import { Contact, Organization, ContactRole, ContactStatus, OrganizationType } from './types';
import { calculateAge, formatHoursBySector, normalizeHoursBySector, sumHoursBySector } from './roleSchema';
import { INITIAL_CONTACTS, INITIAL_ORGANIZATIONS } from './mockData';
import { db } from './firebase';
import {
  collection,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';

// Pomocná funkce pro rozpoznání a normalizaci pobočky (Bořislavka / Michelská)
export function normalizeBranch(val?: string): 'Bořislavka' | 'Michelská' | undefined {
  if (!val) return undefined;
  const s = val.trim().toLowerCase();
  if (s === 'b' || s.startsWith('boř') || s.startsWith('bor')) return 'Bořislavka';
  if (s === 'm' || s.startsWith('mich')) return 'Michelská';
  return undefined;
}

const LOCAL_STORAGE_CONTACTS_KEY = 'letokruh_contacts_v1';
const LOCAL_STORAGE_ORGS_KEY = 'letokruh_orgs_v1';
const LOCAL_STORAGE_UNSYNCED_KEY = 'letokruh_unsynced_ids_v1';
const LOCAL_STORAGE_DELETED_KEY = 'letokruh_deleted_ids_v1';
const LOGGED_IN_MEMBER_KEY = 'letokruh_logged_in_member_id';

// Firestore odmítá hodnoty `undefined` (i ve vnořených objektech), proto je rekurzivně odstraníme
function stripUndefined<T>(value: T): any {
  if (value === undefined) return undefined;
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return value.map(item => stripUndefined(item)).filter(item => item !== undefined);
  }
  // Zachovat speciální objekty Firestore (např. serverTimestamp / FieldValue)
  if (Object.getPrototypeOf(value) !== Object.prototype) {
    return value;
  }
  const result: Record<string, any> = {};
  for (const [k, v] of Object.entries(value)) {
    if (v !== undefined) {
      result[k] = stripUndefined(v);
    }
  }
  return result;
}

function getIdSet(key: string): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(key);
    if (raw) return new Set(JSON.parse(raw));
  } catch {
    // ignore
  }
  return new Set();
}

function saveIdSet(key: string, set: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(Array.from(set)));
  } catch {
    // ignore
  }
}

function markUnsynced(ids: string[]) {
  const set = getIdSet(LOCAL_STORAGE_UNSYNCED_KEY);
  ids.forEach(id => set.add(id));
  saveIdSet(LOCAL_STORAGE_UNSYNCED_KEY, set);
}

function clearUnsynced(ids: string[]) {
  const set = getIdSet(LOCAL_STORAGE_UNSYNCED_KEY);
  ids.forEach(id => set.delete(id));
  saveIdSet(LOCAL_STORAGE_UNSYNCED_KEY, set);
}

function markDeleted(ids: string[]) {
  const set = getIdSet(LOCAL_STORAGE_DELETED_KEY);
  ids.forEach(id => set.add(id));
  saveIdSet(LOCAL_STORAGE_DELETED_KEY, set);
}

function clearDeleted(ids: string[]) {
  const set = getIdSet(LOCAL_STORAGE_DELETED_KEY);
  ids.forEach(id => set.delete(id));
  saveIdSet(LOCAL_STORAGE_DELETED_KEY, set);
}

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

// Sloučení ne-prázdných polí (nikdy nepřepíše existující údaj prázdnou hodnotou)
function mergeNonEmptyContact(existing: Contact, incoming: Contact): Contact {
  const merged: Record<string, any> = { ...existing };
  for (const [key, val] of Object.entries(incoming)) {
    if (key === 'id' || key === 'createdAt') continue;
    if (val === undefined || val === null) continue;
    if (typeof val === 'string' && val.trim() === '') continue;
    if (Array.isArray(val) && val.length === 0) continue;
    if (key === 'volunteerHoursBySector' && typeof val === 'object') {
      const combined = {
        ...normalizeHoursBySector(existing.volunteerHoursBySector),
        ...normalizeHoursBySector(val as Record<string, number>),
      };
      if (Object.keys(combined).length > 0) {
        merged.volunteerHoursBySector = combined;
        merged.volunteerHours = sumHoursBySector(combined);
      }
      continue;
    }
    merged[key] = val;
  }
  merged.id = existing.id;
  merged.updatedAt = new Date().toISOString();
  return merged as Contact;
}

// Contacts Service API
export const contactsService = {
  async getContacts(): Promise<Contact[]> {
    const localContacts = getLocalContacts();
    const unsyncedIds = getIdSet(LOCAL_STORAGE_UNSYNCED_KEY);
    const deletedIds = getIdSet(LOCAL_STORAGE_DELETED_KEY);

    try {
      if (typeof window !== 'undefined' && db) {
        const colRef = collection(db, 'contacts');
        const snapshot = await getDocs(colRef);
        if (!snapshot.empty) {
          const remoteMap = new Map<string, Contact>();
          snapshot.forEach(docSnap => {
            if (!deletedIds.has(docSnap.id)) {
              remoteMap.set(docSnap.id, { id: docSnap.id, ...(docSnap.data() as Omit<Contact, 'id'>) });
            }
          });

          // Zachováme i případné lokální kontakty, které se nepodařilo zapsat do Firestore
          for (const local of localContacts) {
            if (unsyncedIds.has(local.id) && !deletedIds.has(local.id)) {
              remoteMap.set(local.id, local);
            }
          }

          const merged = Array.from(remoteMap.values());
          saveLocalContacts(merged);
          return merged;
        }
      }
    } catch (err) {
      console.warn('Firestore fallback to local cache:', err);
    }

    return localContacts.filter(c => !deletedIds.has(c.id));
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

    const index = contacts.findIndex(c => c.id === id);
    if (index >= 0) {
      contacts[index] = fullContact;
    } else {
      contacts.unshift(fullContact);
    }
    saveLocalContacts(contacts);
    clearDeleted([id]);

    try {
      if (db) {
        await setDoc(
          doc(db, 'contacts', id),
          stripUndefined({
            ...fullContact,
            updatedAt: serverTimestamp(),
          })
        );
        clearUnsynced([id]);
      } else {
        markUnsynced([id]);
      }
    } catch (err) {
      console.warn('Could not write contact to Firestore, kept in local storage:', err);
      markUnsynced([id]);
    }

    return fullContact;
  },

  async deleteContact(id: string): Promise<void> {
    const contacts = getLocalContacts().filter(c => c.id !== id);
    saveLocalContacts(contacts);
    clearUnsynced([id]);
    try {
      if (db) {
        await deleteDoc(doc(db, 'contacts', id));
        clearDeleted([id]);
      } else {
        markDeleted([id]);
      }
    } catch (err) {
      console.warn('Failed deleting from Firestore:', err);
      markDeleted([id]);
    }
  },

  // Hromadný import připravených kontaktů (synchronizuje localStorage i Firestore)
  async importContacts(
    incomingContacts: Contact[],
    options: { duplicateMode: 'add_all' | 'skip_email' | 'update_email' } = { duplicateMode: 'skip_email' }
  ): Promise<{ importedCount: number; updatedCount: number; skippedCount: number }> {
    const currentContacts = await this.getContacts();
    const toPersist: Contact[] = [];
    let importedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    for (const incoming of incomingContacts) {
      const cleanEmail = (incoming.email || '').trim().toLowerCase();
      const existingIdx =
        cleanEmail && options.duplicateMode !== 'add_all'
          ? currentContacts.findIndex(c => (c.email || '').trim().toLowerCase() === cleanEmail)
          : -1;

      if (existingIdx >= 0) {
        if (options.duplicateMode === 'skip_email') {
          skippedCount++;
          continue;
        }
        if (options.duplicateMode === 'update_email') {
          const merged = mergeNonEmptyContact(currentContacts[existingIdx], incoming);
          currentContacts[existingIdx] = merged;
          toPersist.push(merged);
          updatedCount++;
          continue;
        }
      }

      currentContacts.push(incoming);
      toPersist.push(incoming);
      importedCount++;
    }

    saveLocalContacts(currentContacts);
    clearDeleted(toPersist.map(c => c.id));

    // Synchronizace do Firestore po dávkách (max 400 dokumentů na batch)
    if (db && toPersist.length > 0) {
      const syncedIds: string[] = [];
      const failedIds: string[] = [];

      for (let i = 0; i < toPersist.length; i += 400) {
        const chunk = toPersist.slice(i, i + 400);
        try {
          const batch = writeBatch(db);
          for (const contact of chunk) {
            batch.set(
              doc(db, 'contacts', contact.id),
              stripUndefined({
                ...contact,
                updatedAt: serverTimestamp(),
              })
            );
          }
          await batch.commit();
          chunk.forEach(c => syncedIds.push(c.id));
        } catch (err) {
          console.warn('Firestore batch write failed, kept in local storage:', err);
          chunk.forEach(c => failedIds.push(c.id));
        }
      }

      if (syncedIds.length > 0) clearUnsynced(syncedIds);
      if (failedIds.length > 0) markUnsynced(failedIds);
    } else if (toPersist.length > 0) {
      markUnsynced(toPersist.map(c => c.id));
    }

    return { importedCount, updatedCount, skippedCount };
  },

  // Hromadná aktualizace POUZE již existujících kontaktů (nevytváří žádné nové kontakty)
  async updateExistingContacts(updatedContacts: Contact[]): Promise<number> {
    if (updatedContacts.length === 0) return 0;

    const currentContacts = await this.getContacts();
    const byId = new Map<string, Contact>();
    updatedContacts.forEach(c => byId.set(c.id, c));

    const persisted: Contact[] = [];
    const nextContacts = currentContacts.map(existing => {
      const replacement = byId.get(existing.id);
      if (replacement) {
        const finalContact: Contact = {
          ...replacement,
          id: existing.id,
          createdAt: existing.createdAt,
          updatedAt: new Date().toISOString(),
        };
        persisted.push(finalContact);
        return finalContact;
      }
      return existing;
    });

    if (persisted.length === 0) return 0;

    saveLocalContacts(nextContacts);

    // Synchronizace aktualizovaných kontaktů do Firestore
    if (db) {
      const syncedIds: string[] = [];
      const failedIds: string[] = [];

      for (let i = 0; i < persisted.length; i += 400) {
        const chunk = persisted.slice(i, i + 400);
        try {
          const batch = writeBatch(db);
          for (const contact of chunk) {
            batch.set(
              doc(db, 'contacts', contact.id),
              stripUndefined({
                ...contact,
                updatedAt: serverTimestamp(),
              })
            );
          }
          await batch.commit();
          chunk.forEach(c => syncedIds.push(c.id));
        } catch (err) {
          console.warn('Firestore batch update failed, kept in local storage:', err);
          chunk.forEach(c => failedIds.push(c.id));
        }
      }

      if (syncedIds.length > 0) clearUnsynced(syncedIds);
      if (failedIds.length > 0) markUnsynced(failedIds);
    } else {
      markUnsynced(persisted.map(c => c.id));
    }

    return persisted.length;
  },

  // Jednorázové nahrání všech aktuálních kontaktů a organizací z prohlížeče do Firebase Firestore
  async syncAllLocalToFirestore(): Promise<{ contactsSynced: number; orgsSynced: number; error?: string }> {
    if (!db) {
      return { contactsSynced: 0, orgsSynced: 0, error: 'Firebase Firestore není připojený.' };
    }

    const deletedIds = getIdSet(LOCAL_STORAGE_DELETED_KEY);
    const localContacts = getLocalContacts().filter(c => !deletedIds.has(c.id));
    const localOrgs = getLocalOrgs();

    try {
      // 1. Nahrát všechny kontakty po dávkách (max 400 na batch)
      for (let i = 0; i < localContacts.length; i += 400) {
        const chunk = localContacts.slice(i, i + 400);
        const batch = writeBatch(db);
        for (const contact of chunk) {
          batch.set(
            doc(db, 'contacts', contact.id),
            stripUndefined({
              ...contact,
              updatedAt: serverTimestamp(),
            }),
            { merge: true }
          );
        }
        await batch.commit();
      }

      // 2. Nahrát všechny organizace
      for (let i = 0; i < localOrgs.length; i += 400) {
        const chunk = localOrgs.slice(i, i + 400);
        const batch = writeBatch(db);
        for (const org of chunk) {
          batch.set(doc(db, 'organizations', org.id), stripUndefined(org), { merge: true });
        }
        await batch.commit();
      }

      // 3. Promazat ve Firestore případné dříve smazané záznamy
      const deletedList = Array.from(deletedIds);
      for (let i = 0; i < deletedList.length; i += 400) {
        const chunk = deletedList.slice(i, i + 400);
        const batch = writeBatch(db);
        for (const id of chunk) {
          batch.delete(doc(db, 'contacts', id));
        }
        await batch.commit();
      }

      clearUnsynced(localContacts.map(c => c.id));
      clearDeleted(deletedList);

      return { contactsSynced: localContacts.length, orgsSynced: localOrgs.length };
    } catch (err: any) {
      return {
        contactsSynced: 0,
        orgsSynced: 0,
        error: err?.message || 'Nepodařilo se zapsat do Firebase Firestore.',
      };
    }
  },

  // Smazat všechny kontakty vytvořené CSV importem (z localStorage i z Firestore)
  async clearImportedContacts(): Promise<number> {
    const contacts = await this.getContacts();
    const toRemove = contacts.filter(
      c => c.id.startsWith('imp-') || c.firstName.startsWith('Kontakt #') || c.firstName === 'M/B'
    );
    const remaining = contacts.filter(
      c => !c.id.startsWith('imp-') && !c.firstName.startsWith('Kontakt #') && c.firstName !== 'M/B'
    );

    saveLocalContacts(remaining);
    const removedIds = toRemove.map(c => c.id);
    clearUnsynced(removedIds);

    if (db && removedIds.length > 0) {
      for (let i = 0; i < removedIds.length; i += 400) {
        const chunk = removedIds.slice(i, i + 400);
        try {
          const batch = writeBatch(db);
          for (const id of chunk) {
            batch.delete(doc(db, 'contacts', id));
          }
          await batch.commit();
          clearDeleted(chunk);
        } catch (err) {
          console.warn('Firestore batch delete failed:', err);
          markDeleted(chunk);
        }
      }
    } else if (removedIds.length > 0) {
      markDeleted(removedIds);
    }

    return removedIds.length;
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
        error: 'Uživatel s tímto e-mailem nebyl v databázi Letokruhu nalezen. Vyplňte prosím nejdříve registrační dotazník.',
      };
    }

    if (!contact.password) {
      if (password && password.trim().length >= 4) {
        contact.password = password.trim();
        await this.saveContact({ ...contact, firstName: contact.firstName, lastName: contact.lastName });
      } else {
        return {
          success: false,
          error: 'Při prvním přihlášení zadejte heslo o délce alespoň 4 znaky pro zabezpečení vašeho účtu.',
        };
      }
    } else {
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
        await setDoc(doc(db, 'organizations', id), stripUndefined(fullOrg), { merge: true });
      }
    } catch (err) {
      console.warn('Firestore org write error:', err);
    }

    return fullOrg;
  },

  resetToInitialContacts(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_CONTACTS_KEY, JSON.stringify(INITIAL_CONTACTS));
      localStorage.removeItem(LOCAL_STORAGE_UNSYNCED_KEY);
      localStorage.removeItem(LOCAL_STORAGE_DELETED_KEY);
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
      'Věková kategorie (SEDO/JUDO)',
      'RČ',
      'E-mail',
      'Telefon',
      'Ulice',
      'Město',
      'Městská část',
      'Lokalita dobrovolničení (MČ)',
      'PSČ',
      'Web',
      'Role',
      'Stav',
      'Zpracoval',
      'Podpis smlouvy',
      'Začátek propojení',
      'Konec propojení',
      'Místo dobrovolničení (propojení)',
      'Historie předešlých propojení',
      'Cílová skupina',
      'Jiné činnosti – možnosti',
      'Dobrovolnické hodiny',
      'Hodiny podle odvětví',
      'Stav komunikace',
      'Zdravotní posudek',
      'Trestní rejstřík',
      'Dětský certifikát',
      'Vstupní školení',
      'Ověřovací telefonát',
      'Supervize',
      'Motivace',
      'Důvod poptávky',
      'Akce',
      'Dobroklub',
      'Poděkování / potvrzení o daru',
      'Šablona ECOMAIL',
      'Poznámka koordinátora',
    ];

    const rows = contacts.map(c => [
      c.sequenceNumber || '',
      c.mb || '',
      `"${(c.firstName || '').replace(/"/g, '""')}"`,
      `"${(c.lastName || '').replace(/"/g, '""')}"`,
      `"${(c.orgName || c.organizationName || '').replace(/"/g, '""')}"`,
      c.birthDate || '',
      calculateAge(c.birthDate) || c.age || '',
      `"${(c.ageCategory || '').replace(/"/g, '""')}"`,
      c.rc || '',
      `"${(c.email || '').replace(/"/g, '""')}"`,
      `"${(c.phone || '').replace(/"/g, '""')}"`,
      `"${(c.street || '').replace(/"/g, '""')}"`,
      `"${(c.city || '').replace(/"/g, '""')}"`,
      `"${(c.district || '').replace(/"/g, '""')}"`,
      `"${(c.volunteerDistrict || '').replace(/"/g, '""')}"`,
      c.zip || '',
      `"${(c.website || '').replace(/"/g, '""')}"`,
      `"${(c.roles || []).join(', ')}"`,
      `"${c.status || ''}"`,
      `"${(c.coordinatorName || '').replace(/"/g, '""')}"`,
      c.contractDate || '',
      c.startDate || '',
      c.endDate || '',
      `"${(c.connectionName || '').replace(/"/g, '""')}"`,
      `"${(c.connectionHistory || '').replace(/"/g, '""')}"`,
      `"${(c.targetGroup || '').replace(/"/g, '""')}"`,
      `"${(c.otherActivities || '').replace(/"/g, '""')}"`,
      c.volunteerHours !== undefined ? c.volunteerHours : '',
      `"${formatHoursBySector(c.volunteerHoursBySector).replace(/"/g, '""')}"`,
      `"${(c.communicationStatus || '').replace(/"/g, '""')}"`,
      c.healthCertificateStatus || '',
      c.criminalRecordStatus || '',
      c.childCertificateStatus || '',
      c.introTrainingStatus || (c.training?.completed ? 'ano' : 'čeká'),
      `"${(c.verificationCall || '').replace(/"/g, '""')}"`,
      `"${(c.supervision || '').replace(/"/g, '""')}"`,
      `"${(c.motivationVolunteering || '').replace(/"/g, '""')}"`,
      `"${(c.reasonNeedsVolunteer || '').replace(/"/g, '""')}"`,
      `"${(c.actionsEvents || '').replace(/"/g, '""')}"`,
      c.dobroklubMemberInterest ? 'ANO' : 'NE',
      `"${(c.donorThankYouStatus || '').replace(/"/g, '""')}"`,
      `"${(c.ecomailTemplate || '').replace(/"/g, '""')}"`,
      `"${(c.coordinatorNote || c.notes || '').replace(/"/g, '""')}"`,
    ]);

    return '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\r\n');
  },
};
