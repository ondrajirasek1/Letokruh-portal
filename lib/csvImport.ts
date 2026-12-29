import { Contact, ContactRole, ContactStatus, VolunteerAssignment, VolunteerHourRecord } from './types';
import {
  calculateAge,
  CanonicalRole,
  computeSectorTotalsFromRecords,
  getMultiValues,
  getVolunteerAssignmentsFromContact,
  mergeUniqueValues,
  mergeVolunteerAssignments,
  normalizeHoursBySector,
  roundVolunteerHours,
  sumHoursBySector,
} from './roleSchema';

export type ImportFieldKey =
  | 'ignore'
  | 'titleBefore'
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
  | 'ageCategory'
  | 'rc'
  | 'street'
  | 'city'
  | 'district'
  | 'zip'
  | 'orgName'
  | 'website'
  | 'secondaryContact'
  | 'role'
  | 'communicationStatus'
  | 'coordinatorName'
  | 'contractDate'
  | 'startDate'
  | 'endDate'
  | 'connectionName'
  | 'volunteerDistrict'
  | 'connectionHistory'
  | 'targetGroup'
  | 'otherActivities'
  | 'volunteerHours'
  | 'activityType'
  | 'healthCertificateStatus'
  | 'criminalRecordStatus'
  | 'childCertificateStatus'
  | 'introTrainingStatus'
  | 'verificationCall'
  | 'supervision'
  | 'clientInterviewStatus'
  | 'donorThankYouStatus'
  | 'motivationVolunteering'
  | 'reasonNeedsVolunteer'
  | 'genderPreference'
  | 'heardAboutUs'
  | 'volunteeredBefore'
  | 'limitations'
  | 'recommendations'
  | 'regularity'
  | 'availabilityTime'
  | 'availabilitySchedule'
  | 'interests'
  | 'education'
  | 'profession'
  | 'newsletter'
  | 'dobroklubMemberInterest'
  | 'actionsEvents'
  | 'grantNotes'
  | 'notes'
  | 'coordinatorNote';

export interface ImportFieldOption {
  key: ImportFieldKey;
  label: string;
}

export const IMPORT_FIELD_OPTIONS: ImportFieldOption[] = [
  { key: 'ignore', label: '— Neimportovat —' },
  { key: 'titleBefore', label: 'Titul' },
  { key: 'firstName', label: 'Jméno' },
  { key: 'lastName', label: 'Příjmení' },
  { key: 'fullName', label: 'Celé jméno (rozdělí Jméno + Příjmení)' },
  { key: 'mb', label: 'Pobočka (M/B)' },
  { key: 'sequenceNumber', label: 'Pořadové číslo (Poř. č.)' },
  { key: 'ageCategory', label: 'Věková kategorie (SEDO/JUDO)' },
  { key: 'email', label: 'E-mail' },
  { key: 'phone', label: 'Telefon' },
  { key: 'combinedContact', label: 'Telefon / E-mail v jednom sloupci' },
  { key: 'birthDate', label: 'Datum narození' },
  { key: 'age', label: 'Věk' },
  { key: 'rc', label: 'Rodné číslo (RČ)' },
  { key: 'street', label: 'Ulice a č.p.' },
  { key: 'city', label: 'Město' },
  { key: 'district', label: 'Městská část (bydliště)' },
  { key: 'zip', label: 'PSČ' },
  { key: 'orgName', label: 'Organizace / Název' },
  { key: 'website', label: 'Web (www)' },
  { key: 'secondaryContact', label: 'Další kontaktní osoba' },
  { key: 'role', label: 'Role' },
  { key: 'communicationStatus', label: 'Stav komunikace' },
  { key: 'coordinatorName', label: 'Zpracoval / Koordinátor' },
  { key: 'contractDate', label: 'Podpis smlouvy (datum)' },
  { key: 'startDate', label: 'Začátek propojení' },
  { key: 'endDate', label: 'Konec propojení' },
  { key: 'connectionName', label: 'Místo dobrovolničení / Propojení (org. / klient)' },
  { key: 'volunteerDistrict', label: 'Lokalita dobrovolničení (MČ Praha)' },
  { key: 'connectionHistory', label: 'Historie předešlých propojení' },
  { key: 'targetGroup', label: 'Odvětví / Cílová skupina' },
  { key: 'otherActivities', label: 'Oblast / Hlavní činnost / Jiné činnosti (sloučit)' },
  { key: 'volunteerHours', label: 'Dobrovolnické hodiny (celkem)' },
  { key: 'activityType', label: 'Typ aktivity (DL / KR / 1/1)' },
  { key: 'healthCertificateStatus', label: 'Zdravotní posudek' },
  { key: 'criminalRecordStatus', label: 'Trestní rejstřík' },
  { key: 'childCertificateStatus', label: 'Dětský certifikát' },
  { key: 'introTrainingStatus', label: 'Vstupní školení' },
  { key: 'verificationCall', label: 'Ověřovací telefonát' },
  { key: 'supervision', label: 'Supervize' },
  { key: 'clientInterviewStatus', label: 'Vstupní rozhovor' },
  { key: 'donorThankYouStatus', label: 'Poděkování / Potvrzení o daru' },
  { key: 'motivationVolunteering', label: 'Motivace' },
  { key: 'reasonNeedsVolunteer', label: 'Důvod poptávky dobrovolníka' },
  { key: 'genderPreference', label: 'Preference pohlaví' },
  { key: 'heardAboutUs', label: 'Jak se o nás dozvěděl/a' },
  { key: 'volunteeredBefore', label: 'Dobrovolničil / ještě ne' },
  { key: 'limitations', label: 'Omezení' },
  { key: 'recommendations', label: 'Doporučení' },
  { key: 'regularity', label: 'Pravidelnost' },
  { key: 'availabilityTime', label: 'Kdy (den a denní doba)' },
  { key: 'availabilitySchedule', label: 'Časové možnosti' },
  { key: 'interests', label: 'Zájmy / Oblast zájmu' },
  { key: 'education', label: 'Vzdělání' },
  { key: 'profession', label: 'Profese' },
  { key: 'newsletter', label: 'Newsletter (ano/ne)' },
  { key: 'dobroklubMemberInterest', label: 'Zájem o Dobroklub (ano/ne)' },
  { key: 'actionsEvents', label: 'Akce' },
  { key: 'grantNotes', label: 'Dotace / doplňující poznámky' },
  { key: 'notes', label: 'Poznámka (sloučit)' },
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
  if (h === 'titul') return 'titleBefore';
  if (h === 'm/b' || h === 'b/m' || h === 'mb' || h === 'bm' || h === 'pobocka' || h === 'pobocka (b/m)' || h === 'pobocka (m/b)') {
    return 'mb';
  }
  if (
    h === 'por.c.' ||
    h === 'por. c.' ||
    h === 'por.c' ||
    h === 'por c' ||
    h === 'poradi' ||
    h === 'cislo' ||
    h === 'reg. c.' ||
    h === 'reg. cislo' ||
    h === 'ev. c.' ||
    h === 'ev. cislo'
  ) {
    return 'sequenceNumber';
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
  if (h === 'sedo/judo' || h === 'judo/sedo' || h === 'vekova kategorie' || h === 'vek. kat.' || h === 'vek. kat' || h === 'vek kat' || h === 'vek.kat.' || h === 'vek.kat') return 'ageCategory';
  if (h === 'celkem' || h === 'celkem:' || h === 'celkem hodin' || h === 'soucet') return 'volunteerHours';
  if (h === 'typ' || h === 'typ:' || h === 'typ aktivity') return 'activityType';
  if (h === 'www' || h === 'web' || h === 'website') return 'website';
  if (h === 'role') return 'role';
  if (h === 'kategorie' || h === 'odvetvi' || h === 'program' || h === 'segment') return 'targetGroup';
  if (h === 'akce') return 'actionsEvents';
  if (h === 'vzdelani') return 'education';
  if (h === 'profese') return 'profession';
  if (h === 'zajmy') return 'interests';
  if (h === 'supervize') return 'supervision';
  if (h === 'newsletter') return 'newsletter';
  if (h === 'dobroklub') return 'dobroklubMemberInterest';

  // Kombinovaný sloupec telefon + e-mail
  if ((h.includes('tel') || h.includes('mobil')) && h.includes('mail')) {
    return 'combinedContact';
  }

  // Specifické dvouslovné / víceslovné názvy z tabulek Letokruhu
  if (h.includes('m/b') || h.includes('b/m') || h.includes('pobock')) return 'mb';
  if (
    h.includes('poradove') ||
    h.includes('por.c') ||
    h.includes('por. c') ||
    h.includes('registracni cislo') ||
    h.includes('evidencni cislo')
  ) {
    return 'sequenceNumber';
  }
  if (h.includes('vekova kategorie') || h.includes('vek. kat') || h.includes('vek kat') || h.includes('sedo/judo') || h.includes('judo/sedo') || h.includes('sedo') && h.includes('judo')) {
    return 'ageCategory';
  }
  if (h.includes('jmeno') && h.includes('prijmeni')) return 'fullName';
  if (h.includes('prijmeni')) return 'lastName';
  if (h.includes('jmeno') && !h.includes('koordinator') && !h.includes('propojeni')) {
    return hasSeparateLastName ? 'firstName' : 'fullName';
  }
  if (h.includes('overovaci telefonat') || h.includes('overovaci tel')) return 'verificationCall';
  if (h.includes('e-mail') || h.includes('email') || h.includes('mail')) return 'email';
  if (h.includes('telefon') || h.includes('mobil')) return 'phone';
  if (h.includes('datum nar') || h.includes('narozen')) return 'birthDate';
  if (h.includes('rodne cislo')) return 'rc';
  if (h.includes('dalsi kontaktni')) return 'secondaryContact';
  if (h.includes('ulice') || h.includes('adresa')) return 'street';
  if (h.includes('historie') && (h.includes('propojeni') || h.includes('mist'))) return 'connectionHistory';
  if (h.includes('lokalita') || (h.includes('mc') && h.includes('praha')) || h.includes('misto dobrovolniceni - mc')) {
    return 'volunteerDistrict';
  }
  if (h.includes('misto cinnosti') || h.includes('misto dobrovolniceni') || h.includes('propojeni') && !h.includes('zacatek') && !h.includes('konec')) {
    return 'connectionName';
  }
  if (h.includes('mestska cast') || h.includes('obvod')) return 'district';
  if (h.includes('mesto') || h.includes('obec')) return 'city';
  if (h.includes('psc')) return 'zip';
  if (h.includes('organizac') || h.includes('nazev') || h.includes('firma') || h.includes('domov')) return 'orgName';
  if (h.includes('web') || h.includes('www')) return 'website';
  if (h.includes('poznamka koordinator')) return 'coordinatorNote';
  if (h.includes('poznamk')) return 'notes';
  if (h.includes('zpracoval') || h.includes('koordinator') || h.includes('vyridil')) return 'coordinatorName';
  if (h.includes('stav komunikace') || h.includes('aktualni stav') || h === 'stav') return 'communicationStatus';
  if (h.includes('zdravotni posudek') || h.includes('posudek')) return 'healthCertificateStatus';
  if (h.includes('trestni rejstrik') || h.includes('rejstrik')) return 'criminalRecordStatus';
  if (h.includes('detsky certifikat')) return 'childCertificateStatus';
  if (h.includes('vstupni skoleni') || h.includes('skoleni')) return 'introTrainingStatus';
  if (h.includes('supervize')) return 'supervision';
  if (h.includes('vstupni rozhovor')) return 'clientInterviewStatus';
  if (h.includes('podekovani') || h.includes('potvrzeni o daru')) return 'donorThankYouStatus';
  if (h.includes('smlouv')) return 'contractDate';
  if (h.includes('zacatek')) return 'startDate';
  if (h.includes('konec') || h.includes('ukonceni')) return 'endDate';
  if (h.includes('cilova skupina') || h.includes('odvetvi') || h.includes('program dobrovol') || h.includes('typ cinnosti')) return 'targetGroup';
  if (
    h.includes('jine cinnosti') ||
    h.includes('jine moznosti') ||
    h.includes('hlavni cinnost') ||
    (h.includes('oblast') && !h.includes('zajmu'))
  ) {
    return 'otherActivities';
  }
  if (h.includes('hodin') || h === 'hod' || h === 'hod.' || h.includes('odpracovan')) return 'volunteerHours';
  if (h.includes('motivace') || h.includes('proc chce dobrovolnicit')) return 'motivationVolunteering';
  if (h.includes('duvod') || h.includes('proc chce dobrovolnika')) return 'reasonNeedsVolunteer';
  if (h.includes('preference pohlavi') || h.includes('pohlavi')) return 'genderPreference';
  if (h.includes('dozvedel')) return 'heardAboutUs';
  if (h.includes('dobrovolnicil')) return 'volunteeredBefore';
  if (h.includes('omezeni')) return 'limitations';
  if (h.includes('doporuceni')) return 'recommendations';
  if (h.includes('pravidelnost')) return 'regularity';
  if (h.includes('den a denni doba') || (h.startsWith('kdy') && !h.includes('smlouv'))) return 'availabilityTime';
  if (h.includes('casove moznosti') || h.includes('casovy rozsah')) return 'availabilitySchedule';
  if (h.includes('oblast zajmu') || h.includes('zajmy')) return 'interests';
  if (h.includes('vzdelani')) return 'education';
  if (h.includes('profese')) return 'profession';
  if (h.includes('newsletter')) return 'newsletter';
  if (h.includes('dobroklub')) return 'dobroklubMemberInterest';
  if (h.includes('dotac')) return 'grantNotes';
  if (h.includes('role')) return 'role';

  return 'ignore';
}

const MONTH_ALIAS_MAP: Record<string, string> = {
  led: 'LED',
  leden: 'LED',
  jan: 'LED',
  uno: 'ÚNO',
  unor: 'ÚNO',
  feb: 'ÚNO',
  bre: 'BŘE',
  brezen: 'BŘE',
  mar: 'BŘE',
  dub: 'DUB',
  duben: 'DUB',
  apr: 'DUB',
  kve: 'KVĚ',
  kveten: 'KVĚ',
  may: 'KVĚ',
  cvn: 'ČVN',
  cerven: 'ČVN',
  jun: 'ČVN',
  cvc: 'ČVC',
  cervenec: 'ČVC',
  jul: 'ČVC',
  srp: 'SRP',
  srpen: 'SRP',
  aug: 'SRP',
  zar: 'ZÁŘ',
  zari: 'ZÁŘ',
  sep: 'ZÁŘ',
  rij: 'ŘÍJ',
  rijen: 'ŘÍJ',
  oct: 'ŘÍJ',
  lis: 'LIS',
  listopad: 'LIS',
  nov: 'LIS',
  pro: 'PRO',
  prosinec: 'PRO',
  dec: 'PRO',
};

function matchMonthCode(raw: string): string | null {
  const norm = normalizeText(raw).replace(/\./g, '').trim();
  if (!norm) return null;
  return MONTH_ALIAS_MAP[norm] || null;
}

export interface MonthlyMatrixInfo {
  isMonthlyMatrix: boolean;
  year?: string;
  monthRowIndex?: number;
  monthColumns: Record<number, string>;
  dataStartRowIndex: number;
}

function extractYearFromRow(row?: string[]): string | undefined {
  if (!row) return undefined;
  for (const cell of row) {
    const trimmed = (cell || '').trim();
    const match = trimmed.match(/^(20\d{2})$/);
    if (match) return match[1];
  }
  return undefined;
}

export function extractYearFromFileName(fileName?: string): string | undefined {
  if (!fileName) return undefined;
  const match = fileName.match(/\b(20\d{2})\b/);
  return match ? match[1] : undefined;
}

/**
 * Detekuje dvouřádkovou nebo jednořádkovou měsíční matici z tabulky „Seznam dobrovolníků – HODINY“
 * (např. řádek 1: příjmení, jméno | věk. kat. | cílová skupina | lokalita | 2026 | ... | celkem:,
 *        řádek 2: ... | LED | ÚNO | BŘE | ... | PRO).
 */
export function detectMonthlyMatrix(
  rows: string[][],
  headerRowIndex: number,
  fallbackYear?: string
): MonthlyMatrixInfo {
  const collectMonths = (row?: string[]): Record<number, string> => {
    const map: Record<number, string> = {};
    if (!row) return map;
    row.forEach((cell, idx) => {
      const code = matchMonthCode(cell || '');
      if (code) map[idx] = code;
    });
    return map;
  };

  // Varianta A: měsíce jsou přímo na dalším řádku pod hlavičkou (přesný export z Google Sheets)
  const nextRowMonths = collectMonths(rows[headerRowIndex + 1]);
  if (Object.keys(nextRowMonths).length >= 3) {
    return {
      isMonthlyMatrix: true,
      year: extractYearFromRow(rows[headerRowIndex]) || fallbackYear,
      monthRowIndex: headerRowIndex + 1,
      monthColumns: nextRowMonths,
      dataStartRowIndex: headerRowIndex + 2,
    };
  }

  // Varianta B: měsíce jsou na samotném řádku hlavičky
  const sameRowMonths = collectMonths(rows[headerRowIndex]);
  if (Object.keys(sameRowMonths).length >= 3) {
    return {
      isMonthlyMatrix: true,
      year: extractYearFromRow(rows[headerRowIndex - 1]) || fallbackYear,
      monthRowIndex: headerRowIndex,
      monthColumns: sameRowMonths,
      dataStartRowIndex: headerRowIndex + 1,
    };
  }

  return {
    isMonthlyMatrix: false,
    year: extractYearFromRow(rows[headerRowIndex]) || fallbackYear,
    monthColumns: {},
    dataStartRowIndex: headerRowIndex + 1,
  };
}

function isSummaryOrInstructionRow(row: string[]): boolean {
  const nonEmpty = row.map(c => (c || '').trim()).filter(Boolean);
  if (nonEmpty.length === 0) return true;
  const firstNorm = normalizeText(row[0] || '');
  if (
    firstNorm === 'celkem' ||
    firstNorm === 'celkem:' ||
    firstNorm.startsWith('celkem:') ||
    firstNorm === 'soucet' ||
    firstNorm.startsWith('tucne vyznacen') ||
    firstNorm.startsWith('poznamka:')
  ) {
    return true;
  }
  const fourthNorm = normalizeText(row[3] || '');
  if (fourthNorm === 'dobrovolniceni' || (fourthNorm === 'misto' && firstNorm.startsWith('celkem'))) {
    return true;
  }
  return false;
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
    } else if (matched === 'notes' || matched === 'otherActivities' || matched === 'volunteerHours') {
      mapping[idx] = matched;
    } else if (!usedKeys.has(matched)) {
      mapping[idx] = matched;
      usedKeys.add(matched);
    } else {
      mapping[idx] = 'ignore';
    }
  });

  // Pokud je namapovaný jen sloupec "Příjmení" bez samostatného "Jméno", rozdělíme jej automaticky jako celé jméno
  const values = Object.values(mapping);
  if (values.includes('lastName') && !values.includes('firstName') && !values.includes('fullName')) {
    for (const [k, v] of Object.entries(mapping)) {
      if (v === 'lastName') {
        mapping[Number(k)] = 'fullName';
        break;
      }
    }
  }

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
  if (r.includes('statni') || r.includes('urad') || r.includes('magistrat') || r.includes('sprava')) detected.push('statni_sprava');
  if (r.includes('darc') || r.includes('darce')) detected.push('darce');
  if (r.includes('partn') || r.includes('spoluprac')) detected.push('partner');
  if (r.includes('nezisk') || r.includes('nno')) detected.push('neziskovky');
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

function splitFullName(raw: string): {
  firstName: string;
  lastName: string;
  titleBefore?: string;
  age?: number;
  ageCategory?: string;
} {
  let text = raw.trim();
  let titleBefore: string | undefined;
  let age: number | undefined;
  let ageCategory: string | undefined;

  const catMatch = text.match(/\b(SEDO|JUDO)\b/i);
  if (catMatch) {
    ageCategory = catMatch[1].toUpperCase();
    text = text.replace(/\(\s*(SEDO|JUDO)\s*\)/gi, '').replace(/\b(SEDO|JUDO)\b/gi, '').trim();
  }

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
  if (parts.length === 0) return { firstName: '', lastName: '', titleBefore, age, ageCategory };
  if (parts.length === 1) return { firstName: parts[0], lastName: '', titleBefore, age, ageCategory };

  // Detekce pořadí "PŘÍJMENÍ Jméno" (např. "BARTOŠ Václav")
  const firstLetters = parts[0].replace(/[^A-Za-zÀ-ž]/g, '');
  const secondLetters = parts[1].replace(/[^A-Za-zÀ-ž]/g, '');
  const firstIsAllCaps = firstLetters.length >= 2 && firstLetters === firstLetters.toUpperCase() && firstLetters !== firstLetters.toLowerCase();
  const secondIsAllCaps = secondLetters.length >= 2 && secondLetters === secondLetters.toUpperCase() && secondLetters !== secondLetters.toLowerCase();

  if (firstIsAllCaps && !secondIsAllCaps) {
    return {
      firstName: parts.slice(1).join(' '),
      lastName: parts[0],
      titleBefore,
      age,
      ageCategory,
    };
  }

  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
    titleBefore,
    age,
    ageCategory,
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
  defaultYear?: string;
}

export interface BuiltCsvResult {
  contacts: Contact[];
  skippedRows: number;
  monthlyMatrix: MonthlyMatrixInfo;
}

/**
 * Sestaví seznam kontaktů přesně podle mapování sloupců (bez skrytého hádání).
 * Podporuje i měsíční tabulku „Seznam dobrovolníků – HODINY“ (LED–PRO + celkem: + typ:).
 */
export function buildContactsFromCsv({
  rows,
  headerRowIndex,
  columnMap,
  selectedRole,
  selectedStatus,
  defaultYear,
}: BuildCsvContactsOptions): BuiltCsvResult {
  const monthlyMatrix = detectMonthlyMatrix(rows, headerRowIndex, defaultYear);
  const dataRows = rows.slice(monthlyMatrix.dataStartRowIndex);
  const contacts: Contact[] = [];
  let skippedRows = 0;
  const batchTimestamp = Date.now();
  const nowIso = new Date().toISOString();

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i];
    if (!row || isSummaryOrInstructionRow(row)) {
      skippedRows++;
      continue;
    }

    let firstName = '';
    let lastName = '';
    let titleBefore: string | undefined;
    let age: number | undefined;
    let ageCategory: string | undefined;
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
    let secondaryContact: string | undefined;
    let rawRoleCell = '';
    let communicationStatus: string | undefined;
    let coordinatorName: string | undefined;
    let contractDate: string | undefined;
    let startDate: string | undefined;
    let endDate: string | undefined;
    let connectionName: string | undefined;
    let volunteerDistrict: string | undefined;
    let connectionHistory: string | undefined;
    let targetGroup: string | undefined;
    const otherActivitiesParts: string[] = [];
    let volunteerHours: number | undefined;
    let activityType: string | undefined;
    let healthCertificateStatus: string | undefined;
    let criminalRecordStatus: string | undefined;
    let childCertificateStatus: string | undefined;
    let introTrainingStatus: string | undefined;
    let verificationCall: string | undefined;
    let supervision: string | undefined;
    let clientInterviewStatus: string | undefined;
    let donorThankYouStatus: string | undefined;
    let motivationVolunteering: string | undefined;
    let reasonNeedsVolunteer: string | undefined;
    let genderPreference: string | undefined;
    let heardAboutUs: string | undefined;
    let volunteeredBefore: string | undefined;
    let limitations: string | undefined;
    let recommendations: string | undefined;
    let regularity: string | undefined;
    let availabilityTime: string | undefined;
    let availabilitySchedule: string | undefined;
    let interests: string | undefined;
    let education: string | undefined;
    let profession: string | undefined;
    let newsletter: boolean | undefined;
    let dobroklubMemberInterest: boolean | undefined;
    let actionsEvents: string | undefined;
    let grantNotes: string | undefined;
    let coordinatorNote: string | undefined;
    const noteParts: string[] = [];

    const headerRow = rows[headerRowIndex] || [];

    for (const [colIdxStr, fieldKey] of Object.entries(columnMap)) {
      if (fieldKey === 'ignore') continue;
      const colIdx = Number(colIdxStr);
      const val = (row[colIdx] || '').trim();
      if (!val) continue;

      switch (fieldKey) {
        case 'titleBefore':
          titleBefore = val;
          break;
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
          if (parsed.titleBefore && !titleBefore) titleBefore = parsed.titleBefore;
          if (parsed.age && !age) age = parsed.age;
          if (parsed.ageCategory && !ageCategory) ageCategory = parsed.ageCategory;
          break;
        }
        case 'mb':
          mb = normalizeBranchValue(val);
          break;
        case 'sequenceNumber':
          sequenceNumber = val;
          break;
        case 'ageCategory': {
          const norm = normalizeText(val);
          if (norm.includes('sedo')) ageCategory = 'SEDO';
          else if (norm.includes('judo')) ageCategory = 'JUDO';
          else ageCategory = val.toUpperCase();
          break;
        }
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
        case 'secondaryContact':
          secondaryContact = val;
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
        case 'startDate':
          startDate = val;
          break;
        case 'endDate':
          endDate = val;
          break;
        case 'connectionName':
          connectionName = val;
          break;
        case 'volunteerDistrict':
          volunteerDistrict = val;
          break;
        case 'connectionHistory':
          connectionHistory = val;
          break;
        case 'targetGroup':
          targetGroup = val;
          break;
        case 'otherActivities': {
          const colTitle = (headerRow[colIdx] || '').trim();
          otherActivitiesParts.push(colTitle ? `${colTitle}: ${val}` : val);
          break;
        }
        case 'volunteerHours': {
          // Pokud je sloupec zároveň měsíčním sloupcem v matici, nesčítáme jej zde dvakrát
          if (monthlyMatrix.isMonthlyMatrix && monthlyMatrix.monthColumns[colIdx]) {
            break;
          }
          const parsedHours = parseHoursValue(val);
          if (parsedHours !== undefined) {
            volunteerHours = roundHours((volunteerHours || 0) + parsedHours);
          }
          break;
        }
        case 'activityType':
          activityType = val;
          break;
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
        case 'verificationCall':
          verificationCall = val;
          break;
        case 'supervision':
          supervision = val;
          break;
        case 'clientInterviewStatus':
          clientInterviewStatus = val;
          break;
        case 'donorThankYouStatus':
          donorThankYouStatus = val;
          break;
        case 'motivationVolunteering':
          motivationVolunteering = val;
          break;
        case 'reasonNeedsVolunteer':
          reasonNeedsVolunteer = val;
          break;
        case 'genderPreference':
          genderPreference = val;
          break;
        case 'heardAboutUs':
          heardAboutUs = val;
          break;
        case 'volunteeredBefore':
          volunteeredBefore = val;
          break;
        case 'limitations':
          limitations = val;
          break;
        case 'recommendations':
          recommendations = val;
          break;
        case 'regularity':
          regularity = val;
          break;
        case 'availabilityTime':
          availabilityTime = val;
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
        case 'newsletter': {
          const n = normalizeText(val);
          newsletter = n.startsWith('ano') || n === 'true' || n === '1' || n === 'yes' || n === 'x';
          break;
        }
        case 'dobroklubMemberInterest': {
          const n = normalizeText(val);
          dobroklubMemberInterest = n.startsWith('ano') || n === 'true' || n === '1' || n === 'yes' || n === 'x';
          break;
        }
        case 'actionsEvents':
          actionsEvents = val;
          break;
        case 'grantNotes':
          grantNotes = val;
          break;
        case 'coordinatorNote':
          coordinatorNote = val;
          break;
        case 'notes':
          noteParts.push(val);
          break;
      }
    }

    const otherActivities = otherActivitiesParts.join(' | ') || undefined;

    // Pokud skončilo celé jméno jen v jedné kolonce (např. jen v příjmení jako "BARTOŠ Václav"), rozdělíme jej
    if ((!firstName && lastName) || (firstName && !lastName)) {
      const combined = (firstName || lastName).trim();
      const words = combined.split(/\s+/).filter(Boolean);
      if (words.length >= 2) {
        const parsed = splitFullName(combined);
        if (!firstName && lastName) {
          // Z kolonky příjmení bývá u 2 slov pořadí "Příjmení Jméno"
          const firstLetters = words[0].replace(/[^A-Za-zÀ-ž]/g, '');
          const firstIsAllCaps =
            firstLetters.length >= 2 &&
            firstLetters === firstLetters.toUpperCase() &&
            firstLetters !== firstLetters.toLowerCase();
          if (firstIsAllCaps || words.length === 2) {
            firstName = parsed.firstName !== words[0] ? parsed.firstName : words.slice(1).join(' ');
            lastName = parsed.firstName !== words[0] ? parsed.lastName : words[0];
          } else {
            firstName = parsed.firstName;
            lastName = parsed.lastName;
          }
        } else {
          firstName = parsed.firstName;
          lastName = parsed.lastName;
        }
        if (parsed.titleBefore && !titleBefore) titleBefore = parsed.titleBefore;
        if (parsed.age && !age) age = parsed.age;
        if (parsed.ageCategory && !ageCategory) ageCategory = parsed.ageCategory;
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

    // Načtení měsíčních hodin (LED–PRO) pokud jde o matici HODINY
    const rowMonths: Record<string, number> = {};
    let monthSum = 0;
    if (monthlyMatrix.isMonthlyMatrix) {
      for (const [mColStr, monthCode] of Object.entries(monthlyMatrix.monthColumns)) {
        const mVal = (row[Number(mColStr)] || '').trim();
        if (!mVal) continue;
        const parsedM = parseHoursValue(mVal);
        if (parsedM !== undefined && parsedM > 0) {
          rowMonths[monthCode] = roundHours((rowMonths[monthCode] || 0) + parsedM);
          monthSum = roundHours(monthSum + parsedM);
        }
      }
      if ((volunteerHours === undefined || volunteerHours === 0) && monthSum > 0) {
        volunteerHours = monthSum;
      }
    }

    // Automatický výpočet věku z data narození
    if (birthDate && !age) {
      age = calculateAge(birthDate);
    }

    // Pokud řádek obsahuje dobrovolnické hodiny i odvětví/cílovou skupinu, rovnou uložíme rozpis po odvětvích i detailní záznam
    const initialSectorLabel = targetGroup?.trim() || (monthlyMatrix.isMonthlyMatrix ? 'Nezařazeno' : '');
    const volunteerHoursBySector =
      volunteerHours !== undefined && volunteerHours > 0 && initialSectorLabel
        ? { [initialSectorLabel]: roundHours(volunteerHours) }
        : undefined;

    const hasRowMonths = Object.keys(rowMonths).length > 0;
    const volunteerHourRecords: VolunteerHourRecord[] | undefined =
      volunteerHours !== undefined && volunteerHours > 0 && (monthlyMatrix.isMonthlyMatrix || initialSectorLabel)
        ? [
            {
              sector: initialSectorLabel || 'Nezařazeno',
              ...(volunteerDistrict || district ? { district: volunteerDistrict || district } : {}),
              ...(monthlyMatrix.year ? { year: monthlyMatrix.year } : {}),
              hours: roundHours(volunteerHours),
              ...(hasRowMonths ? { months: rowMonths } : {}),
              ...(activityType ? { activityType } : {}),
            },
          ]
        : undefined;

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
      ...(ageCategory ? { ageCategory } : {}),
      ...(birthDate ? { birthDate } : {}),
      ...(rc ? { rc } : {}),
      ...(sequenceNumber ? { sequenceNumber } : {}),
      ...(mb ? { mb } : {}),
      ...(street ? { street } : {}),
      ...(zip ? { zip } : {}),
      ...(orgName ? { orgName } : {}),
      ...(website ? { website } : {}),
      ...(secondaryContact ? { secondaryContact } : {}),
      ...(coordinatorName ? { coordinatorName } : {}),
      ...(communicationStatus ? { communicationStatus } : {}),
      ...(healthCertificateStatus ? { healthCertificateStatus } : {}),
      ...(criminalRecordStatus ? { criminalRecordStatus } : {}),
      ...(childCertificateStatus ? { childCertificateStatus } : {}),
      ...(introTrainingStatus ? { introTrainingStatus } : {}),
      ...(verificationCall ? { verificationCall } : {}),
      ...(supervision ? { supervision } : {}),
      ...(clientInterviewStatus ? { clientInterviewStatus } : {}),
      ...(donorThankYouStatus ? { donorThankYouStatus } : {}),
      ...(contractDate ? { contractDate } : {}),
      ...(startDate ? { startDate } : {}),
      ...(endDate ? { endDate } : {}),
      ...(connectionName ? { connectionName } : {}),
      ...(connectionHistory ? { connectionHistory } : {}),
      ...(targetGroup ? { targetGroup } : {}),
      ...(otherActivities ? { otherActivities } : {}),
      ...(volunteerHours !== undefined ? { volunteerHours } : {}),
      ...(volunteerHoursBySector ? { volunteerHoursBySector } : {}),
      ...(volunteerHourRecords ? { volunteerHourRecords } : {}),
      ...(motivationVolunteering ? { motivationVolunteering } : {}),
      ...(reasonNeedsVolunteer ? { reasonNeedsVolunteer } : {}),
      ...(genderPreference ? { genderPreference } : {}),
      ...(heardAboutUs ? { heardAboutUs } : {}),
      ...(volunteeredBefore ? { volunteeredBefore } : {}),
      ...(limitations ? { limitations } : {}),
      ...(recommendations ? { recommendations } : {}),
      ...(regularity ? { regularity } : {}),
      ...(availabilityTime ? { availabilityTime } : {}),
      ...(availabilitySchedule ? { availabilitySchedule } : {}),
      ...(interests ? { interests } : {}),
      ...(education ? { education } : {}),
      ...(profession ? { profession } : {}),
      ...(newsletter !== undefined ? { newsletter } : {}),
      ...(dobroklubMemberInterest !== undefined ? { dobroklubMemberInterest } : {}),
      ...(actionsEvents ? { actionsEvents } : {}),
      ...(grantNotes ? { grantNotes } : {}),
      ...(coordinatorNote ? { coordinatorNote } : {}),
      ...(volunteerDistrict || district ? { volunteerDistrict: volunteerDistrict || district } : {}),
    };

    contacts.push(contact);
  }

  return { contacts, skippedRows, monthlyMatrix };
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
export type SectorGroupField =
  | 'targetGroup'
  | 'connectionName'
  | 'otherActivities'
  | 'volunteerDistrict';

export interface ContactUpdatePreview {
  existingContact: Contact;
  updatedContact: Contact;
  matchedBy: 'sequenceNumber' | 'email' | 'name';
  matchedRowsCount: number;
  previousHours: number | undefined;
  incomingHours: number | undefined;
  newHours: number | undefined;
  previousHoursBySector: Record<string, number>;
  incomingHoursBySector: Record<string, number>;
  newHoursBySector: Record<string, number>;
  newHourRecords: VolunteerHourRecord[];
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
  { key: 'ageCategory', label: 'Věková kategorie (SEDO/JUDO)' },
  { key: 'connectionName', label: 'Místo dobrovolničení / Propojení' },
  { key: 'volunteerDistrict', label: 'Lokalita dobrovolničení (MČ Praha)' },
  { key: 'connectionHistory', label: 'Historie předešlých propojení' },
  { key: 'targetGroup', label: 'Odvětví / Cílová skupina' },
  { key: 'otherActivities', label: 'Jiné činnosti – možnosti' },
  { key: 'district', label: 'Městská část' },
  { key: 'contractDate', label: 'Podpis smlouvy' },
  { key: 'startDate', label: 'Začátek propojení' },
  { key: 'endDate', label: 'Konec propojení' },
  { key: 'introTrainingStatus', label: 'Vstupní školení' },
  { key: 'verificationCall', label: 'Ověřovací telefonát' },
  { key: 'supervision', label: 'Supervize' },
  { key: 'healthCertificateStatus', label: 'Zdravotní posudek' },
  { key: 'criminalRecordStatus', label: 'Trestní rejstřík' },
  { key: 'childCertificateStatus', label: 'Dětský certifikát' },
  { key: 'clientInterviewStatus', label: 'Vstupní rozhovor' },
  { key: 'donorThankYouStatus', label: 'Poděkování / Potvrzení o daru' },
  { key: 'communicationStatus', label: 'Stav komunikace' },
  { key: 'coordinatorName', label: 'Koordinátor' },
  { key: 'coordinatorNote', label: 'Poznámka koordinátora' },
  { key: 'actionsEvents', label: 'Akce' },
  { key: 'grantNotes', label: 'Dotace / poznámky' },
  { key: 'motivationVolunteering', label: 'Motivace' },
  { key: 'reasonNeedsVolunteer', label: 'Důvod poptávky' },
  { key: 'genderPreference', label: 'Preference pohlaví' },
  { key: 'heardAboutUs', label: 'Jak se o nás dozvěděl/a' },
  { key: 'limitations', label: 'Omezení' },
  { key: 'recommendations', label: 'Doporučení' },
  { key: 'regularity', label: 'Pravidelnost' },
  { key: 'availabilityTime', label: 'Kdy (den a denní doba)' },
  { key: 'availabilitySchedule', label: 'Časové možnosti' },
  { key: 'interests', label: 'Zájmy' },
  { key: 'education', label: 'Vzdělání' },
  { key: 'profession', label: 'Profese' },
  { key: 'secondaryContact', label: 'Další kontaktní osoba' },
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

function cleanSectorValue(raw?: string): string {
  if (!raw) return '';
  const firstPart = raw.split('|')[0].trim();
  if (!firstPart) return '';
  // Odstraníme případný prefix "Oblast: ", "Hlavní činnost: " apod. přidaný při sloučení sloupců
  const colonIdx = firstPart.indexOf(':');
  if (colonIdx > 0 && colonIdx <= 28) {
    const cleaned = firstPart.slice(colonIdx + 1).trim();
    if (cleaned) return cleaned;
  }
  return firstPart;
}

function getRowSectorLabel(
  row: Contact,
  sectorField: SectorGroupField,
  allowFallback: boolean
): string {
  const readField = (field: SectorGroupField): string => {
    const val = row[field];
    if (typeof val !== 'string') return '';
    return field === 'otherActivities' ? cleanSectorValue(val) : val.trim();
  };

  const primary = readField(sectorField);
  if (primary) return primary;

  if (!allowFallback) return '';

  const fallbackOrder: SectorGroupField[] = [
    'targetGroup',
    'otherActivities',
    'connectionName',
    'volunteerDistrict',
  ];
  for (const field of fallbackOrder) {
    if (field === sectorField) continue;
    const val = readField(field);
    if (val) return val;
  }
  return '';
}

function addHoursIntoSectorMap(
  target: Record<string, number>,
  sectorLabel: string,
  hours: number
): void {
  const cleanLabel = sectorLabel.trim();
  if (!cleanLabel || !Number.isFinite(hours) || hours <= 0) return;
  const norm = normalizeText(cleanLabel);
  const existingKey = Object.keys(target).find(k => normalizeText(k) === norm);
  const key = existingKey || cleanLabel;
  target[key] = roundVolunteerHours((target[key] || 0) + hours);
}

function hourRecordKey(rec: VolunteerHourRecord): string {
  return [
    normalizeText(rec.sector || ''),
    normalizeText(rec.district || ''),
    (rec.year || '').trim(),
  ].join('||');
}

function mergeHourRecords(
  existingRecords: VolunteerHourRecord[],
  incomingRecords: VolunteerHourRecord[],
  hoursMode: HoursUpdateMode
): VolunteerHourRecord[] {
  const incomingHasMonthsOrYear = incomingRecords.some(
    r => Boolean(r.year) || (r.months && Object.keys(r.months).length > 0)
  );

  if (hoursMode === 'replace') {
    const incomingYears = new Set(
      incomingRecords.map(r => (r.year || '').trim()).filter(Boolean)
    );
    // Pokud má CSV konkrétní rok (např. 2026), nahradíme záznamy jen pro daný rok (ostatní roky zůstanou)
    if (incomingYears.size > 0) {
      const keptOtherYears = existingRecords.filter(
        r => r.year && !incomingYears.has(r.year.trim())
      );
      return [...keptOtherYears, ...incomingRecords];
    }
    return [...incomingRecords];
  }

  // Režim ADD / sloučení
  const map = new Map<string, VolunteerHourRecord>();
  for (const rec of existingRecords) {
    map.set(hourRecordKey(rec), {
      ...rec,
      ...(rec.months ? { months: { ...rec.months } } : {}),
    });
  }

  for (const inc of incomingRecords) {
    const k = hourRecordKey(inc);
    const prev = map.get(k);
    if (!prev) {
      map.set(k, {
        ...inc,
        ...(inc.months ? { months: { ...inc.months } } : {}),
      });
      continue;
    }

    // Pokud přichází měsíční matice (např. opětovný import aktuálního roku 2026), přepíšeme měsíce místo zdvojení
    if (incomingHasMonthsOrYear && inc.months && Object.keys(inc.months).length > 0) {
      const mergedMonths: Record<string, number> = { ...(prev.months || {}), ...inc.months };
      const sumMonths = roundHours(Object.values(mergedMonths).reduce((s, v) => s + v, 0));
      map.set(k, {
        ...prev,
        ...inc,
        months: mergedMonths,
        hours: inc.hours >= sumMonths ? inc.hours : sumMonths,
        activityType: inc.activityType || prev.activityType,
      });
    } else {
      map.set(k, {
        ...prev,
        hours: roundHours(prev.hours + inc.hours),
        activityType: inc.activityType || prev.activityType,
      });
    }
  }

  return Array.from(map.values());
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
    sectorField?: SectorGroupField;
  }
): MatchUpdateResult {
  const sectorField: SectorGroupField = options.sectorField || 'targetGroup';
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

    const previousHoursBySector = normalizeHoursBySector(existing.volunteerHoursBySector);
    const incomingHoursBySector: Record<string, number> = {};
    let newHoursBySector: Record<string, number> = { ...previousHoursBySector };
    let newHourRecords: VolunteerHourRecord[] = Array.isArray(existing.volunteerHourRecords)
      ? existing.volunteerHourRecords.map(r => ({ ...r, ...(r.months ? { months: { ...r.months } } : {}) }))
      : [];

    // 1. Dobrovolnické hodiny (včetně rozpisu po odvětvích, lokalitách a měsících)
    const rowsWithHours = rows.filter(
      r => r.volunteerHours !== undefined && !isNaN(r.volunteerHours)
    );
    const hasAnyIncomingSector = rowsWithHours.some(r =>
      Boolean(getRowSectorLabel(r, sectorField, true))
    );
    const hasExistingSectorBreakdown = Object.keys(previousHoursBySector).length > 0;
    const hasExistingRecords = newHourRecords.length > 0;
    const trackBySector = hasAnyIncomingSector || hasExistingSectorBreakdown || hasExistingRecords;

    let incomingHours: number | undefined = undefined;
    let newHours: number | undefined = existing.volunteerHours;

    if (rowsWithHours.length > 0) {
      incomingHours = roundHours(
        rowsWithHours.reduce((sum, r) => sum + (r.volunteerHours || 0), 0)
      );

      if (trackBySector) {
        const incomingRecords: VolunteerHourRecord[] = [];
        for (const r of rowsWithHours) {
          const hrs = r.volunteerHours || 0;
          if (hrs <= 0) continue;
          const sectorLabel =
            getRowSectorLabel(r, sectorField, true) ||
            (existing.targetGroup?.trim() || 'Nezařazeno');
          addHoursIntoSectorMap(incomingHoursBySector, sectorLabel, hrs);

          const baseRec = r.volunteerHourRecords?.[0];
          incomingRecords.push({
            sector: sectorLabel,
            ...((baseRec?.district || r.volunteerDistrict || r.district)
              ? { district: baseRec?.district || r.volunteerDistrict || r.district }
              : {}),
            ...(baseRec?.year ? { year: baseRec.year } : {}),
            hours: roundHours(hrs),
            ...(baseRec?.months ? { months: { ...baseRec.months } } : {}),
            ...(baseRec?.activityType ? { activityType: baseRec.activityType } : {}),
          });
        }

        // Pokud jsou v tabulce měsíce/rok (matice HODINY), slučujeme detailní záznamy podle (kategorie, lokalita, rok)
        const incomingHasDetailedRecords = incomingRecords.some(
          r => Boolean(r.year) || (r.months && Object.keys(r.months).length > 0)
        );

        if (incomingHasDetailedRecords || hasExistingRecords) {
          newHourRecords = mergeHourRecords(newHourRecords, incomingRecords, options.hoursMode);
          newHoursBySector = computeSectorTotalsFromRecords(newHourRecords);
          updated.volunteerHourRecords = newHourRecords;
          updated.volunteerHoursBySector = newHoursBySector;
          newHours = sumHoursBySector(newHoursBySector);
          updated.volunteerHours = newHours;
        } else {
          if (options.hoursMode === 'add') {
            const merged: Record<string, number> = { ...previousHoursBySector };
            if (
              Object.keys(merged).length === 0 &&
              existing.volunteerHours !== undefined &&
              existing.volunteerHours > 0
            ) {
              const legacySector = existing.targetGroup?.trim() || 'Nezařazeno';
              addHoursIntoSectorMap(merged, legacySector, existing.volunteerHours);
            }
            for (const [sector, hrs] of Object.entries(incomingHoursBySector)) {
              addHoursIntoSectorMap(merged, sector, hrs);
            }
            newHoursBySector = merged;
          } else {
            newHoursBySector = { ...incomingHoursBySector };
          }

          updated.volunteerHoursBySector = newHoursBySector;
          newHours = sumHoursBySector(newHoursBySector);
          updated.volunteerHours = newHours;
        }

        // Zápis změn po jednotlivých odvětvích
        const allSectorKeys = Array.from(
          new Set([
            ...Object.keys(previousHoursBySector),
            ...Object.keys(newHoursBySector),
          ])
        );
        for (const sectorKey of allSectorKeys) {
          const beforeVal = previousHoursBySector[sectorKey] || 0;
          const afterVal = newHoursBySector[sectorKey] || 0;
          if (beforeVal !== afterVal) {
            changedFields.push({
              label: `Hodiny – ${sectorKey}`,
              before: `${beforeVal} h`,
              after: `${afterVal} h`,
            });
          }
        }
      } else {
        newHours =
          options.hoursMode === 'add'
            ? roundHours((existing.volunteerHours || 0) + incomingHours)
            : incomingHours;
        updated.volunteerHours = newHours;
      }

      if (newHours !== existing.volunteerHours) {
        changedFields.push({
          label: 'Dobrovolnické hodiny',
          before: existing.volunteerHours !== undefined ? `${existing.volunteerHours} h` : '0 h',
          after: `${newHours} h`,
        });
      }
    }

    // 2. Ostatní neprázdné doplňující údaje z CSV
    const distinctTargetGroups = Array.from(
      new Set(rows.map(r => (r.targetGroup || '').trim()).filter(Boolean))
    );
    const distinctConnections = Array.from(
      new Set(rows.map(r => (r.connectionName || '').trim()).filter(Boolean))
    );
    const distinctDistricts = Array.from(
      new Set(rows.map(r => (r.volunteerDistrict || '').trim()).filter(Boolean))
    );

    // Spárujeme místo + lokalitu + cílovou skupinu z jednotlivých řádků CSV do jednoho řádku působení
    const incomingAssignments: VolunteerAssignment[] = rows
      .map(r => ({
        place: (r.connectionName || '').trim() || undefined,
        district: (r.volunteerDistrict || '').trim() || undefined,
        targetGroup: (r.targetGroup || '').trim() || undefined,
      }))
      .filter(a => Boolean(a.place || a.district || a.targetGroup));

    if (incomingAssignments.length > 0) {
      const mergedAssignments = mergeVolunteerAssignments(
        getVolunteerAssignmentsFromContact(existing),
        incomingAssignments
      );
      if (mergedAssignments.length > 0) {
        updated.volunteerAssignments = mergedAssignments;
      }
    }

    if (distinctTargetGroups.length > 0) {
      const mergedGroups = mergeUniqueValues(
        getMultiValues(existing.targetGroups, existing.targetGroup),
        distinctTargetGroups
      );
      if (mergedGroups.length > 1 || !existing.targetGroup?.trim()) {
        updated.targetGroups = mergedGroups;
        updated.targetGroup = mergedGroups.join(', ');
      }
    }
    if (distinctConnections.length > 0) {
      const mergedConnections = mergeUniqueValues(
        getMultiValues(existing.connectionNames, existing.connectionName),
        distinctConnections
      );
      if (mergedConnections.length > 1 || !existing.connectionName?.trim()) {
        updated.connectionNames = mergedConnections;
        updated.connectionName = mergedConnections.join(', ');
      }
    }
    if (distinctDistricts.length > 0) {
      const mergedDistricts = mergeUniqueValues(
        getMultiValues(existing.volunteerDistricts, existing.volunteerDistrict),
        distinctDistricts
      );
      if (mergedDistricts.length > 1 || !existing.volunteerDistrict?.trim()) {
        updated.volunteerDistricts = mergedDistricts;
        updated.volunteerDistrict = mergedDistricts.join(', ');
      }
    }

    for (const { key, label } of SUPPLEMENTARY_FIELD_META) {
      // Multi-value pole jsme už bezpečně sloučili výše bez ztráty dřívějších hodnot
      if (key === 'targetGroup' || key === 'connectionName' || key === 'volunteerDistrict') {
        const beforeStr = typeof existing[key] === 'string' ? (existing[key] as string).trim() : '';
        const afterStr = typeof updated[key] === 'string' ? (updated[key] as string).trim() : '';
        if (afterStr && afterStr !== beforeStr) {
          changedFields.push({
            label,
            before: beforeStr || '—',
            after: afterStr,
          });
        }
        continue;
      }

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
      previousHoursBySector,
      incomingHoursBySector,
      newHoursBySector,
      newHourRecords,
      changedFields,
    });
  }

  return { updates, unmatched };
}

