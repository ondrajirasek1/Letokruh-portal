import { Contact, ContactRole, ContactStatus } from './types';
import { calculateAge, CanonicalRole } from './roleSchema';

export type ImportFieldKey =
  | 'ignore'
  | 'firstName'
  | 'lastName'
  | 'fullName'
  | 'mb'
  | 'sequenceNumber'
  | 'email'
  | 'phone'
  | 'combinedContact'
  | 'birthDate'
  | 'age'
  | 'rc'
  | 'street'
  | 'city'
  | 'district'
  | 'zip'
  | 'orgName'
  | 'website'
  | 'role'
  | 'communicationStatus'
  | 'coordinatorName'
  | 'contractDate'
  | 'connectionName'
  | 'volunteerHours'
  | 'healthCertificateStatus'
  | 'criminalRecordStatus'
  | 'childCertificateStatus'
  | 'introTrainingStatus'
  | 'motivationVolunteering'
  | 'reasonNeedsVolunteer'
  | 'availabilitySchedule'
  | 'interests'
  | 'education'
  | 'profession'
  | 'actionsEvents'
  | 'notes'
  | 'coordinatorNote';

export interface ImportFieldOption {
  key: ImportFieldKey;
  label: string;
}

export const IMPORT_FIELD_OPTIONS: ImportFieldOption[] = [
  { key: 'ignore', label: '— Neimportovat —' },
  { key: 'firstName', label: 'Jméno' },
  { key: 'lastName', label: 'Příjmení' },
  { key: 'fullName', label: 'Celé jméno (rozdělí Jméno + Příjmení)' },
  { key: 'mb', label: 'Pobočka (B/M)' },
  { key: 'sequenceNumber', label: 'Pořadové číslo' },
  { key: 'email', label: 'E-mail' },
  { key: 'phone', label: 'Telefon' },
  { key: 'combinedContact', label: 'Telefon / E-mail v jednom sloupci' },
  { key: 'birthDate', label: 'Datum narození' },
  { key: 'age', label: 'Věk' },
  { key: 'rc', label: 'Rodné číslo (RČ)' },
  { key: 'street', label: 'Ulice a č.p.' },
  { key: 'city', label: 'Město' },
  { key: 'district', label: 'Městská část / MČ Praha' },
  { key: 'zip', label: 'PSČ' },
  { key: 'orgName', label: 'Organizace / Název' },
  { key: 'website', label: 'Web (www)' },
  { key: 'role', label: 'Role' },
  { key: 'communicationStatus', label: 'Stav komunikace' },
  { key: 'coordinatorName', label: 'Zpracoval / Koordinátor' },
  { key: 'contractDate', label: 'Podpis smlouvy (datum)' },
  { key: 'connectionName', label: 'Propojení (jméno klienta)' },
  { key: 'volunteerHours', label: 'Dobrovolnické hodiny' },
  { key: 'healthCertificateStatus', label: 'Zdravotní posudek' },
  { key: 'criminalRecordStatus', label: 'Trestní rejstřík' },
  { key: 'childCertificateStatus', label: 'Dětský certifikát' },
  { key: 'introTrainingStatus', label: 'Vstupní školení' },
  { key: 'motivationVolunteering', label: 'Motivace' },
  { key: 'reasonNeedsVolunteer', label: 'Důvod poptávky dobrovolníka' },
  { key: 'availabilitySchedule', label: 'Časové možnosti / Kdy' },
  { key: 'interests', label: 'Zájmy / Oblast zájmu' },
  { key: 'education', label: 'Vzdělání' },
  { key: 'profession', label: 'Profese' },
  { key: 'actionsEvents', label: 'Akce' },
  { key: 'notes', label: 'Poznámka' },
  { key: 'coordinatorNote', label: 'Poznámka koordinátora' },
];

export function normalizeText(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

export function normalizeBranchValue(val?: string): string | undefined {
  if (!val) return undefined;
  const trimmed = val.trim();
  if (!trimmed) return undefined;
  const norm = normalizeText(trimmed);
  if (norm === 'b' || norm.startsWith('borislav')) return 'Bořislavka';
  if (norm === 'm' || norm.startsWith('michel')) return 'Michelská';
  return trimmed;
}

/**
 * Spolehlivá detekce oddělovače CSV (ignoruje znaky uvnitř uvozovek).
 */
export function detectCsvDelimiter(text: string): ';' | ',' | '\t' {
  const sampleLines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0)
    .slice(0, 10);

  const counts = { ';': 0, ',': 0, '\t': 0 };

  for (const line of sampleLines) {
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (!inQuotes) {
        if (ch === ';') counts[';']++;
        else if (ch === ',') counts[',']++;
        else if (ch === '\t') counts['\t']++;
      }
    }
  }

  if (counts[';'] >= counts[','] && counts[';'] >= counts['\t'] && counts[';'] > 0) return ';';
  if (counts['\t'] > counts[','] && counts['\t'] > counts[';']) return '\t';
  return ',';
}

/**
 * RFC-4180 CSV parser podporující uvozovky, víceřádkové buňky, UTF-8 BOM i české znaky.
 */
export function parseCsvRows(text: string, delimiter?: string): string[][] {
  const delim = delimiter || detectCsvDelimiter(text);
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let curCell = '';
  let inQuotes = false;

  const cleanText = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;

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
    } else if (char === delim && !inQuotes) {
      currentRow.push(curCell);
      curCell = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      currentRow.push(curCell);
      curCell = '';
      if (currentRow.some(c => c.trim().length > 0)) {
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

/**
 * Rozpozná, ke kterému poli databáze patří konkrétní název sloupce z CSV.
 */
function matchSingleHeader(rawHeader: string, hasSeparateLastName: boolean): ImportFieldKey {
  const h = normalizeText(rawHeader);
  if (!h) return 'ignore';

  // Přesné shody mají vždy přednost
  if (h === 'm/b' || h === 'b/m' || h === 'mb' || h === 'bm' || h === 'pobocka' || h === 'pobocka (b/m)') {
    return 'mb';
  }
  if (h === 'jmeno' || h === 'krestni jmeno' || h === 'first name' || h === 'firstname') {
    return hasSeparateLastName ? 'firstName' : 'fullName';
  }
  if (h === 'dobrovolnik' || h === 'jmeno dobrovolnika' || h === 'dobrovolnik/ce') {
    return hasSeparateLastName ? 'firstName' : 'fullName';
  }
  if (h === 'prijmeni' || h === 'last name' || h === 'lastname' || h === 'surname') {
    return 'lastName';
  }
  if (h === 'cele jmeno' || h === 'jmeno a prijmeni' || h === 'jmeno prijmeni' || h === 'fullname' || h === 'full name') {
    return 'fullName';
  }
  if (h === 'email' || h === 'e-mail' || h === 'mail') return 'email';
  if (h === 'telefon' || h === 'tel' || h === 'tel.' || h === 'mobil' || h === 'phone') return 'phone';
  if (h === 'mesto' || h === 'obec' || h === 'city') return 'city';
  if (h === 'psc' || h === 'zip') return 'zip';
  if (h === 'rc' || h === 'rodne cislo') return 'rc';
  if (h === 'vek' || h === 'age') return 'age';
  if (h === 'www' || h === 'web' || h === 'website') return 'website';
  if (h === 'role' || h === 'kategorie') return 'role';
  if (h === 'akce') return 'actionsEvents';
  if (h === 'vzdelani') return 'education';
  if (h === 'profese') return 'profession';
  if (h === 'zajmy') return 'interests';

  // Kombinovaný sloupec telefon + e-mail
  if ((h.includes('tel') || h.includes('mobil')) && h.includes('mail')) {
    return 'combinedContact';
  }

  // Specifické dvouslovné / víceslovné názvy z tabulek Letokruhu
  if (h.includes('m/b') || h.includes('b/m') || h.includes('pobock')) return 'mb';
  if (h.includes('poradove') || h === 'cislo' || h === 'por. cislo' || h === 'evidencni cislo') return 'sequenceNumber';
  if (h.includes('jmeno') && h.includes('prijmeni')) return 'fullName';
  if (h.includes('prijmeni')) return 'lastName';
  if (h.includes('jmeno') && !h.includes('koordinator') && !h.includes('propojeni')) {
    return hasSeparateLastName ? 'firstName' : 'fullName';
  }
  if (h.includes('e-mail') || h.includes('email') || h.includes('mail')) return 'email';
  if (h.includes('telefon') || h.includes('mobil')) return 'phone';
  if (h.includes('datum nar') || h.includes('narozen')) return 'birthDate';
  if (h.includes('rodne cislo')) return 'rc';
  if (h.includes('ulice') || h.includes('adresa')) return 'street';
  if (h.includes('mestska cast') || h.includes('misto dobrovolniceni') || h.includes('mc praha') || h.includes('obvod')) return 'district';
  if (h.includes('mesto') || h.includes('obec')) return 'city';
  if (h.includes('psc')) return 'zip';
  if (h.includes('organizac') || h.includes('nazev') || h.includes('firma') || h.includes('domov')) return 'orgName';
  if (h.includes('web') || h.includes('www')) return 'website';
  if (h.includes('poznamka koordinator')) return 'coordinatorNote';
  if (h.includes('poznamk')) return 'notes';
  if (h.includes('zpracoval') || h.includes('koordinator') || h.includes('vyridil')) return 'coordinatorName';
  if (h.includes('stav komunikace') || h.includes('aktualni stav')) return 'communicationStatus';
  if (h.includes('zdravotni posudek') || h.includes('posudek')) return 'healthCertificateStatus';
  if (h.includes('trestni rejstrik') || h.includes('rejstrik')) return 'criminalRecordStatus';
  if (h.includes('detsky certifikat')) return 'childCertificateStatus';
  if (h.includes('vstupni skoleni') || h.includes('skoleni')) return 'introTrainingStatus';
  if (h.includes('smlouv')) return 'contractDate';
  if (h.includes('propojeni')) return 'connectionName';
  if (h.includes('hodin') || h === 'hod' || h === 'hod.' || h.includes('odpracovan')) return 'volunteerHours';
  if (h.includes('motivace') || h.includes('proc chce dobrovolnicit')) return 'motivationVolunteering';
  if (h.includes('duvod') || h.includes('proc chce dobrovolnika')) return 'reasonNeedsVolunteer';
  if (h.includes('casove moznosti') || h.startsWith('kdy')) return 'availabilitySchedule';
  if (h.includes('oblast zajmu') || h.includes('zajmy')) return 'interests';
  if (h.includes('vzdelani')) return 'education';
  if (h.includes('profese')) return 'profession';
  if (h.includes('role')) return 'role';

  return 'ignore';
}

/**
 * Najde řádek hlavičky (ten z prvních 10 řádků, který má nejvíc rozpoznaných názvů sloupců).
 */
export function detectHeaderRowIndex(rows: string[][]): number {
  let bestIndex = 0;
  let bestScore = -1;

  const limit = Math.min(rows.length, 10);
  for (let r = 0; r < limit; r++) {
    const row = rows[r];
    const hasLastName = row.some(cell => normalizeText(cell).includes('prijmeni'));
    let score = 0;
    for (const cell of row) {
      if (matchSingleHeader(cell, hasLastName) !== 'ignore') {
        score++;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestIndex = r;
    }
  }

  return bestIndex;
}

/**
 * Automaticky namapuje hlavičky CSV na pole databáze.
 * Zabraňuje duplicitnímu přiřazení stejného pole (kromě poznámek).
 */
export function autoMapHeaders(headerRow: string[]): Record<number, ImportFieldKey> {
  const hasSeparateLastName = headerRow.some(cell => {
    const norm = normalizeText(cell);
    return norm === 'prijmeni' || norm === 'last name' || norm === 'lastname' || (norm.includes('prijmeni') && !norm.includes('jmeno'));
  });

  const mapping: Record<number, ImportFieldKey> = {};
  const usedKeys = new Set<ImportFieldKey>();

  headerRow.forEach((rawHeader, idx) => {
    const matched = matchSingleHeader(rawHeader, hasSeparateLastName);
    if (matched === 'ignore') {
      mapping[idx] = 'ignore';
    } else if (matched === 'notes') {
      mapping[idx] = 'notes';
    } else if (!usedKeys.has(matched)) {
      mapping[idx] = matched;
      usedKeys.add(matched);
    } else {
      mapping[idx] = 'ignore';
    }
  });

  return mapping;
}

function parseRoleCell(rawRole: string): ContactRole[] {
  const r = normalizeText(rawRole);
  const detected: ContactRole[] = [];

  if (r.includes('neaktivni')) detected.push('neaktivni_dobrovolnik');
  else if (r.includes('aktivni')) detected.push('aktivni_dobrovolnik');
  else if (r.includes('zajem')) detected.push('zajemce');
  else if (r.includes('dobrovol')) detected.push('aktivni_dobrovolnik');

  if (r.includes('prijimajici') || r.includes('senior') || r.includes('klient')) detected.push('prijimajici_osoba');
  if (r.includes('media') || r.includes('novin')) detected.push('media');
  if (r.includes('darc') || r.includes('darce')) detected.push('darce');
  if (r.includes('partn')) detected.push('partner');
  if (r.includes('organizac')) detected.push('organizace');
  if (r.includes('pratel') || r.includes('akce')) detected.push('pratele_letokruhu');
  if (r.includes('ostatni')) detected.push('ostatni');

  return detected;
}

export function getDefaultStatusForRole(role: ContactRole): ContactStatus {
  if (role === 'zajemce') return 'novy_zajemce';
  if (role === 'neaktivni_dobrovolnik') return 'neaktivni';
  return 'aktivni';
}

function splitFullName(raw: string): { firstName: string; lastName: string; titleBefore?: string; age?: number } {
  let text = raw.trim();
  let titleBefore: string | undefined;
  let age: number | undefined;

  const ageMatch = text.match(/\((\d{1,2})\s*(?:let|roku|!)?\)/i);
  if (ageMatch) {
    age = parseInt(ageMatch[1], 10);
    text = text.replace(ageMatch[0], '').trim();
  }

  const titleMatch = text.match(/^(Mgr|Ing|Bc|BcA|PhDr|MUDr|MVDr|RNDr|JUDr|Doc|Prof)\.?\s+/i);
  if (titleMatch) {
    titleBefore = titleMatch[1] + '.';
    text = text.replace(titleMatch[0], '').trim();
  }

  const parts = text.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: '', lastName: '', titleBefore, age };
  if (parts.length === 1) return { firstName: parts[0], lastName: '', titleBefore, age };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
    titleBefore,
    age,
  };
}

function extractContactInfo(raw: string): { email: string; phone: string } {
  let email = '';
  let phone = '';

  const emailMatch = raw.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
  if (emailMatch) {
    email = emailMatch[1].trim();
  }

  const withoutEmail = raw.replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi, ' ').replace(/[/,;]/g, ' ');
  const phoneMatch = withoutEmail.match(/(\+?[0-9][0-9\s-]{5,15}[0-9])/);
  if (phoneMatch) {
    const digits = phoneMatch[1].replace(/[\s-]/g, '');
    if (digits.length === 9 && !digits.startsWith('+')) {
      phone = `+420 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
    } else {
      phone = phoneMatch[1].trim();
    }
  }

  return { email, phone };
}

export interface BuildCsvContactsOptions {
  rows: string[][];
  headerRowIndex: number;
  columnMap: Record<number, ImportFieldKey>;
  selectedRole: CanonicalRole | 'from_csv';
  selectedStatus: ContactStatus | 'auto';
}

export interface BuiltCsvResult {
  contacts: Contact[];
  skippedRows: number;
}

/**
 * Sestaví seznam kontaktů přesně podle mapování sloupců (bez skrytého hádání).
 */
export function buildContactsFromCsv({
  rows,
  headerRowIndex,
  columnMap,
  selectedRole,
  selectedStatus,
}: BuildCsvContactsOptions): BuiltCsvResult {
  const dataRows = rows.slice(headerRowIndex + 1);
  const contacts: Contact[] = [];
  let skippedRows = 0;
  const batchTimestamp = Date.now();
  const nowIso = new Date().toISOString();

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i];
    if (!row || row.every(cell => !cell || !cell.trim())) {
      skippedRows++;
      continue;
    }

    let firstName = '';
    let lastName = '';
    let titleBefore: string | undefined;
    let age: number | undefined;
    let email = '';
    let phone = '';
    let mb: string | undefined;
    let sequenceNumber: string | undefined;
    let birthDate: string | undefined;
    let rc: string | undefined;
    let street: string | undefined;
    let city = '';
    let district = '';
    let zip: string | undefined;
    let orgName = '';
    let website: string | undefined;
    let rawRoleCell = '';
    let communicationStatus: string | undefined;
    let coordinatorName: string | undefined;
    let contractDate: string | undefined;
    let connectionName: string | undefined;
    let volunteerHours: number | undefined;
    let healthCertificateStatus: string | undefined;
    let criminalRecordStatus: string | undefined;
    let childCertificateStatus: string | undefined;
    let introTrainingStatus: string | undefined;
    let motivationVolunteering: string | undefined;
    let reasonNeedsVolunteer: string | undefined;
    let availabilitySchedule: string | undefined;
    let interests: string | undefined;
    let education: string | undefined;
    let profession: string | undefined;
    let actionsEvents: string | undefined;
    let coordinatorNote: string | undefined;
    const noteParts: string[] = [];

    for (const [colIdxStr, fieldKey] of Object.entries(columnMap)) {
      if (fieldKey === 'ignore') continue;
      const colIdx = Number(colIdxStr);
      const val = (row[colIdx] || '').trim();
      if (!val) continue;

      switch (fieldKey) {
        case 'firstName':
          firstName = val;
          break;
        case 'lastName':
          lastName = val;
          break;
        case 'fullName': {
          const parsed = splitFullName(val);
          if (!firstName) firstName = parsed.firstName;
          if (!lastName) lastName = parsed.lastName;
          if (parsed.titleBefore) titleBefore = parsed.titleBefore;
          if (parsed.age && !age) age = parsed.age;
          break;
        }
        case 'mb':
          mb = normalizeBranchValue(val);
          break;
        case 'sequenceNumber':
          sequenceNumber = val;
          break;
        case 'email':
          email = val;
          break;
        case 'phone':
          phone = val;
          break;
        case 'combinedContact': {
          const info = extractContactInfo(val);
          if (info.email && !email) email = info.email;
          if (info.phone && !phone) phone = info.phone;
          break;
        }
        case 'birthDate':
          birthDate = val;
          break;
        case 'age': {
          const parsedAge = parseInt(val.replace(/[^\d]/g, ''), 10);
          if (!isNaN(parsedAge) && parsedAge > 0 && parsedAge < 130) age = parsedAge;
          break;
        }
        case 'rc':
          rc = val;
          break;
        case 'street':
          street = val;
          break;
        case 'city':
          city = val;
          break;
        case 'district':
          district = val;
          break;
        case 'zip':
          zip = val;
          break;
        case 'orgName':
          orgName = val;
          break;
        case 'website':
          website = val;
          break;
        case 'role':
          rawRoleCell = val;
          break;
        case 'communicationStatus':
          communicationStatus = val;
          break;
        case 'coordinatorName':
          coordinatorName = val;
          break;
        case 'contractDate':
          contractDate = val;
          break;
        case 'connectionName':
          connectionName = val;
          break;
        case 'volunteerHours': {
          const parsedHours = parseHoursValue(val);
          if (parsedHours !== undefined) {
            volunteerHours = roundHours((volunteerHours || 0) + parsedHours);
          }
          break;
        }
        case 'healthCertificateStatus':
          healthCertificateStatus = val;
          break;
        case 'criminalRecordStatus':
          criminalRecordStatus = val;
          break;
        case 'childCertificateStatus':
          childCertificateStatus = val;
          break;
        case 'introTrainingStatus':
          introTrainingStatus = val;
          break;
        case 'motivationVolunteering':
          motivationVolunteering = val;
          break;
        case 'reasonNeedsVolunteer':
          reasonNeedsVolunteer = val;
          break;
        case 'availabilitySchedule':
          availabilitySchedule = val;
          break;
        case 'interests':
          interests = val;
          break;
        case 'education':
          education = val;
          break;
        case 'profession':
          profession = val;
          break;
        case 'actionsEvents':
          actionsEvents = val;
          break;
        case 'coordinatorNote':
          coordinatorNote = val;
          break;
        case 'notes':
          noteParts.push(val);
          break;
      }
    }

    // Přeskočíme řádek, pokud nemá žádný identifikační údaj (jméno, příjmení, organizaci, e-mail, telefon ani pořadové číslo)
    if (!firstName && !lastName && !orgName && !email && !phone && !sequenceNumber) {
      skippedRows++;
      continue;
    }

    // Pokud je to jen název organizace bez osoby, doplníme jej do firstName, aby se řádek zobrazil
    if (!firstName && !lastName && orgName) {
      firstName = orgName;
    }

    // Automatický výpočet věku z data narození
    if (birthDate && !age) {
      age = calculateAge(birthDate);
    }

    // Určení role: striktně podle volby uživatele
    let roles: ContactRole[];
    if (selectedRole === 'from_csv') {
      const fromCell = rawRoleCell ? parseRoleCell(rawRoleCell) : [];
      roles = fromCell.length > 0 ? fromCell : ['zajemce'];
    } else {
      roles = [selectedRole];
    }

    // Určení stavu: striktně podle volby uživatele nebo výchozího stavu dané role
    const status: ContactStatus =
      selectedStatus === 'auto' ? getDefaultStatusForRole(roles[0]) : selectedStatus;

    const contact: Contact = {
      id: `imp-${batchTimestamp}-${i}`,
      firstName,
      lastName,
      email,
      phone,
      city,
      district,
      organizationName: orgName,
      roles,
      status,
      notes: noteParts.join(' | '),
      createdAt: nowIso,
      updatedAt: nowIso,
      ...(titleBefore ? { titleBefore } : {}),
      ...(age !== undefined ? { age } : {}),
      ...(birthDate ? { birthDate } : {}),
      ...(rc ? { rc } : {}),
      ...(sequenceNumber ? { sequenceNumber } : {}),
      ...(mb ? { mb } : {}),
      ...(street ? { street } : {}),
      ...(zip ? { zip } : {}),
      ...(orgName ? { orgName } : {}),
      ...(website ? { website } : {}),
      ...(coordinatorName ? { coordinatorName } : {}),
      ...(communicationStatus ? { communicationStatus } : {}),
      ...(healthCertificateStatus ? { healthCertificateStatus } : {}),
      ...(criminalRecordStatus ? { criminalRecordStatus } : {}),
      ...(childCertificateStatus ? { childCertificateStatus } : {}),
      ...(introTrainingStatus ? { introTrainingStatus } : {}),
      ...(contractDate ? { contractDate } : {}),
      ...(connectionName ? { connectionName } : {}),
      ...(volunteerHours !== undefined ? { volunteerHours } : {}),
      ...(motivationVolunteering ? { motivationVolunteering } : {}),
      ...(reasonNeedsVolunteer ? { reasonNeedsVolunteer } : {}),
      ...(availabilitySchedule ? { availabilitySchedule } : {}),
      ...(interests ? { interests } : {}),
      ...(education ? { education } : {}),
      ...(profession ? { profession } : {}),
      ...(actionsEvents ? { actionsEvents } : {}),
      ...(coordinatorNote ? { coordinatorNote } : {}),
      ...(district ? { volunteerDistrict: district } : {}),
    };

    contacts.push(contact);
  }

  return { contacts, skippedRows };
}

export function roundHours(val: number): number {
  return Math.round(val * 100) / 100;
}

/**
 * Parsuje počet hodin z různých formátů: "12", "12,5", "12.5 h", "4 hod.", "2:30" (= 2.5).
 */
export function parseHoursValue(raw: string): number | undefined {
  const s = raw.trim();
  if (!s) return undefined;

  // Formát HH:MM (např. "2:30" = 2.5 hodiny)
  const timeMatch = s.match(/^(\d+):(\d{1,2})$/);
  if (timeMatch) {
    const hours = parseInt(timeMatch[1], 10);
    const mins = parseInt(timeMatch[2], 10);
    if (!isNaN(hours) && !isNaN(mins)) {
      return roundHours(hours + mins / 60);
    }
  }

  // Běžné číslo (vč. čárky nebo jednotek "h", "hod", "hodin")
  const cleaned = s.replace(/\s+/g, '').replace(',', '.').replace(/(hodin|hod\.?|h)$/i, '');
  const num = parseFloat(cleaned);
  if (!isNaN(num) && isFinite(num)) {
    return roundHours(num);
  }
  return undefined;
}

export type MatchByStrategy = 'auto' | 'name' | 'email' | 'sequenceNumber';
export type HoursUpdateMode = 'add' | 'replace';

export interface ContactUpdatePreview {
  existingContact: Contact;
  updatedContact: Contact;
  matchedBy: 'sequenceNumber' | 'email' | 'name';
  matchedRowsCount: number;
  previousHours: number | undefined;
  incomingHours: number | undefined;
  newHours: number | undefined;
  changedFields: { label: string; before: string; after: string }[];
}

export interface UnmatchedCsvRow {
  label: string;
  email?: string;
  sequenceNumber?: string;
  hours?: number;
}

export interface MatchUpdateResult {
  updates: ContactUpdatePreview[];
  unmatched: UnmatchedCsvRow[];
}

const SUPPLEMENTARY_FIELD_META: { key: keyof Contact; label: string }[] = [
  { key: 'connectionName', label: 'Propojení' },
  { key: 'volunteerDistrict', label: 'Místo dobrovolničení' },
  { key: 'district', label: 'Městská část' },
  { key: 'contractDate', label: 'Podpis smlouvy' },
  { key: 'introTrainingStatus', label: 'Vstupní školení' },
  { key: 'healthCertificateStatus', label: 'Zdravotní posudek' },
  { key: 'criminalRecordStatus', label: 'Trestní rejstřík' },
  { key: 'childCertificateStatus', label: 'Dětský certifikát' },
  { key: 'communicationStatus', label: 'Stav komunikace' },
  { key: 'coordinatorName', label: 'Koordinátor' },
  { key: 'coordinatorNote', label: 'Poznámka koordinátora' },
  { key: 'actionsEvents', label: 'Akce' },
  { key: 'motivationVolunteering', label: 'Motivace' },
  { key: 'reasonNeedsVolunteer', label: 'Důvod poptávky' },
  { key: 'availabilitySchedule', label: 'Časové možnosti' },
  { key: 'interests', label: 'Zájmy' },
  { key: 'education', label: 'Vzdělání' },
  { key: 'profession', label: 'Profese' },
  { key: 'mb', label: 'Pobočka' },
  { key: 'city', label: 'Město' },
  { key: 'street', label: 'Ulice' },
  { key: 'zip', label: 'PSČ' },
  { key: 'phone', label: 'Telefon' },
  { key: 'email', label: 'E-mail' },
  { key: 'sequenceNumber', label: 'Pořadové číslo' },
  { key: 'birthDate', label: 'Datum narození' },
  { key: 'rc', label: 'RČ' },
  { key: 'orgName', label: 'Organizace' },
  { key: 'website', label: 'Web' },
];

function stripTitleForMatch(str: string): string {
  return normalizeText(str).replace(/^(mgr|ing|bc|bca|phdr|mudr|mvdr|rndr|judr|doc|prof)\.?\s+/i, '');
}

function findMatchingContact(
  incoming: Contact,
  existingContacts: Contact[],
  matchBy: MatchByStrategy
): { contact: Contact; matchedBy: 'sequenceNumber' | 'email' | 'name' } | null {
  const inSeq = (incoming.sequenceNumber || '').trim().replace(/^#/, '').toLowerCase();
  const inEmail = (incoming.email || '').trim().toLowerCase();
  const inFirst = stripTitleForMatch(incoming.firstName || '');
  const inLast = stripTitleForMatch(incoming.lastName || '');
  const inFullForward = [inFirst, inLast].filter(Boolean).join(' ');
  const inFullReverse = inFirst && inLast ? `${inLast} ${inFirst}` : '';

  // 1. Pořadové číslo
  if ((matchBy === 'auto' || matchBy === 'sequenceNumber') && inSeq) {
    const found = existingContacts.find(
      c => (c.sequenceNumber || '').trim().replace(/^#/, '').toLowerCase() === inSeq
    );
    if (found) return { contact: found, matchedBy: 'sequenceNumber' };
  }

  // 2. E-mail
  if ((matchBy === 'auto' || matchBy === 'email') && inEmail) {
    const found = existingContacts.find(c => (c.email || '').trim().toLowerCase() === inEmail);
    if (found) return { contact: found, matchedBy: 'email' };
  }

  // 3. Jméno a příjmení (vč. obráceného pořadí Příjmení Jméno a bez diakritiky)
  if ((matchBy === 'auto' || matchBy === 'name') && inFullForward) {
    const found = existingContacts.find(c => {
      const exFirst = stripTitleForMatch(c.firstName || '');
      const exLast = stripTitleForMatch(c.lastName || '');
      const exFull = [exFirst, exLast].filter(Boolean).join(' ');
      if (!exFull) return false;

      // Vyžadujeme celé jméno (nejen samotné křestní jméno, pokud má kontakt i příjmení)
      if (inFullForward === exFull) return true;
      if (inFullReverse && inFullReverse === exFull) return true;
      return false;
    });
    if (found) return { contact: found, matchedBy: 'name' };
  }

  return null;
}

/**
 * Spáruje řádky z CSV s již existujícími kontakty v databázi a připraví jejich aktualizaci.
 * Nikdy nevytváří nové kontakty ani nemění stávající role/stavy.
 */
export function matchAndPrepareContactUpdates(
  incomingContacts: Contact[],
  existingContacts: Contact[],
  options: {
    hoursMode: HoursUpdateMode;
    matchBy: MatchByStrategy;
  }
): MatchUpdateResult {
  const grouped = new Map<
    string,
    {
      existing: Contact;
      matchedBy: 'sequenceNumber' | 'email' | 'name';
      rows: Contact[];
    }
  >();
  const unmatched: UnmatchedCsvRow[] = [];

  for (const row of incomingContacts) {
    const match = findMatchingContact(row, existingContacts, options.matchBy);
    if (!match) {
      const label = [row.firstName, row.lastName].filter(Boolean).join(' ') || row.orgName || row.email || (row.sequenceNumber ? `#${row.sequenceNumber}` : 'Neznámý řádek');
      unmatched.push({
        label,
        email: row.email || undefined,
        sequenceNumber: row.sequenceNumber || undefined,
        hours: row.volunteerHours,
      });
      continue;
    }

    const prev = grouped.get(match.contact.id);
    if (prev) {
      prev.rows.push(row);
    } else {
      grouped.set(match.contact.id, {
        existing: match.contact,
        matchedBy: match.matchedBy,
        rows: [row],
      });
    }
  }

  const updates: ContactUpdatePreview[] = [];
  const nowIso = new Date().toISOString();

  for (const { existing, matchedBy, rows } of grouped.values()) {
    const updated: Contact = { ...existing, updatedAt: nowIso };
    const changedFields: { label: string; before: string; after: string }[] = [];

    // 1. Dobrovolnické hodiny (sečteme všechny spárované řádky tohoto kontaktu z CSV)
    const hoursFromRows = rows
      .map(r => r.volunteerHours)
      .filter((h): h is number => h !== undefined && !isNaN(h));

    let incomingHours: number | undefined = undefined;
    let newHours: number | undefined = existing.volunteerHours;

    if (hoursFromRows.length > 0) {
      incomingHours = roundHours(hoursFromRows.reduce((sum, h) => sum + h, 0));
      newHours =
        options.hoursMode === 'add'
          ? roundHours((existing.volunteerHours || 0) + incomingHours)
          : incomingHours;

      updated.volunteerHours = newHours;
      if (newHours !== existing.volunteerHours) {
        changedFields.push({
          label: 'Dobrovolnické hodiny',
          before: existing.volunteerHours !== undefined ? `${existing.volunteerHours} h` : '0 h',
          after: `${newHours} h`,
        });
      }
    }

    // 2. Ostatní neprázdné doplňující údaje z CSV
    for (const { key, label } of SUPPLEMENTARY_FIELD_META) {
      let incomingVal = '';
      for (const r of rows) {
        const val = r[key];
        if (typeof val === 'string' && val.trim()) {
          incomingVal = val.trim();
        }
      }
      if (!incomingVal) continue;

      const currentVal = typeof existing[key] === 'string' ? (existing[key] as string).trim() : '';
      if (incomingVal !== currentVal) {
        (updated as any)[key] = incomingVal;
        changedFields.push({
          label,
          before: currentVal || '—',
          after: incomingVal,
        });
      }
    }

    // 3. Poznámky (bezpečně připojíme, nepřepisujeme staré poznámky)
    const incomingNotes = rows
      .map(r => (r.notes || '').trim())
      .filter(Boolean);

    if (incomingNotes.length > 0) {
      const uniqueNewNotes = incomingNotes.filter(n => !(existing.notes || '').includes(n));
      if (uniqueNewNotes.length > 0) {
        const combined = [existing.notes?.trim(), ...uniqueNewNotes].filter(Boolean).join(' | ');
        updated.notes = combined;
        changedFields.push({
          label: 'Poznámka',
          before: existing.notes?.trim() || '—',
          after: uniqueNewNotes.join(' | '),
        });
      }
    }

    updates.push({
      existingContact: existing,
      updatedContact: updated,
      matchedBy,
      matchedRowsCount: rows.length,
      previousHours: existing.volunteerHours,
      incomingHours,
      newHours,
      changedFields,
    });
  }

  return { updates, unmatched };
}

