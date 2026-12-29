import { ContactRole, VolunteerAssignment, VolunteerHourRecord } from './types';

export type RoleGroup = 'dobrovolnik' | 'prijimajici' | 'partneri' | 'kontakty';

export interface RoleGroupMeta {
  id: RoleGroup;
  label: string;
  description: string;
}

export const ROLE_GROUPS: RoleGroupMeta[] = [
  {
    id: 'dobrovolnik',
    label: 'Dobrovolník',
    description: 'Zájemci, aktivní a neaktivní dobrovolníci',
  },
  {
    id: 'prijimajici',
    label: 'Přijímající',
    description: 'Osoby přijímající a přijímající organizace',
  },
  {
    id: 'partneri',
    label: 'Partneři',
    description: 'Dárci a spolupracující organizace',
  },
  {
    id: 'kontakty',
    label: 'Kontakty',
    description: 'Média, státní správa, neziskovky a ostatní',
  },
];

export type CanonicalRole =
  | 'zajemce'
  | 'aktivni_dobrovolnik'
  | 'neaktivni_dobrovolnik'
  | 'prijimajici_osoba'
  | 'organizace'
  | 'darce'
  | 'partner'
  | 'media'
  | 'statni_sprava'
  | 'neziskovky'
  | 'ostatni'
  | 'pratele_letokruhu';

export interface RoleMeta {
  id: CanonicalRole;
  group: RoleGroup;
  label: string;
  shortLabel: string;
  color: string;
  badgeClass: string;
  description: string;
}

export const CANONICAL_ROLES: RoleMeta[] = [
  // DOBROVOLNÍK
  {
    id: 'zajemce',
    group: 'dobrovolnik',
    label: 'Zájemce o dobrovolnictví',
    shortLabel: 'Zájemci',
    color: 'amber',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    description: 'Noví zájemci evidovaní k náboru, čekající na schůzku nebo školení'
  },
  {
    id: 'aktivni_dobrovolnik',
    group: 'dobrovolnik',
    label: 'Aktivní dobrovolník',
    shortLabel: 'Aktivní',
    color: 'emerald',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    description: 'Proškolení dobrovolníci s platnou smlouvou zapojení v programu'
  },
  {
    id: 'neaktivni_dobrovolnik',
    group: 'dobrovolnik',
    label: 'Neaktivní dobrovolník',
    shortLabel: 'Neaktivní',
    color: 'gray',
    badgeClass: 'bg-gray-100 text-gray-800 border-gray-300',
    description: 'Dříve aktivní dobrovolníci s pozastavenou či ukončenou činností'
  },
  // PŘIJÍMAJÍCÍ
  {
    id: 'prijimajici_osoba',
    group: 'prijimajici',
    label: 'Osoba přijímající',
    shortLabel: 'Fyz. osoba',
    color: 'teal',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300',
    description: 'Senioři, klienti a osoby čekající na dobrovolníka nebo spárované'
  },
  {
    id: 'organizace',
    group: 'prijimajici',
    label: 'Přijímající organizace',
    shortLabel: 'Organizace',
    color: 'blue',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-300',
    description: 'Domovy pro seniory, spolky, školy a instituce přijímající dobrovolníky'
  },
  // PARTNEŘI
  {
    id: 'darce',
    group: 'partneri',
    label: 'Dárci',
    shortLabel: 'Dárci',
    color: 'rose',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    description: 'Individuální dárci, firemní podporovatelé a členové Klubu přátel'
  },
  {
    id: 'partner',
    group: 'partneri',
    label: 'Spolupracující organizace',
    shortLabel: 'Spolupracující org.',
    color: 'indigo',
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    description: 'Spolupracující subjekty, komunitní centra a partneři'
  },
  // KONTAKTY
  {
    id: 'media',
    group: 'kontakty',
    label: 'Média',
    shortLabel: 'Média',
    color: 'purple',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300',
    description: 'Novináři, redakce, PR kontakty a mediální partneři'
  },
  {
    id: 'statni_sprava',
    group: 'kontakty',
    label: 'Státní správa',
    shortLabel: 'Státní správa',
    color: 'sky',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
    description: 'Úřady, magistrát, městské části a instituce veřejné správy'
  },
  {
    id: 'neziskovky',
    group: 'kontakty',
    label: 'Neziskovky',
    shortLabel: 'Neziskovky',
    color: 'cyan',
    badgeClass: 'bg-cyan-100 text-cyan-900 border-cyan-300',
    description: 'Spolupracující neziskové organizace, spolky, nadace a komunitní projekty'
  },
  {
    id: 'ostatni',
    group: 'kontakty',
    label: 'Ostatní',
    shortLabel: 'Ostatní',
    color: 'slate',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    description: 'FR+marketing, Erasmus, dodavatelé a další kontakty'
  }
];

export interface FieldDefinition {
  key: string;
  label: string;
  isOnlineProfile: boolean; // Žlutá políčka v tabulce - lze vyplnit online
  isCalculated?: boolean;   // Spočítá se automaticky
  type: 'text' | 'number' | 'date' | 'boolean' | 'textarea' | 'select';
  roles: Record<CanonicalRole, boolean>;
}

// Kompletní definice všech polí z matrice Letokruhu
export const UNIFIED_FIELDS: FieldDefinition[] = [
  {
    key: 'mb',
    label: 'Pobočka (B/M)',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: false,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'sequenceNumber',
    label: 'Pořadové číslo',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'firstName',
    label: 'Jméno',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'lastName',
    label: 'Příjmení',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'orgName',
    label: 'Název organizace / firmy',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: false,
      neaktivni_dobrovolnik: false,
      prijimajici_osoba: false,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'birthDate',
    label: 'Datum narození',
    isOnlineProfile: true,
    type: 'date',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'age',
    label: 'Věk (spočítá se automaticky)',
    isOnlineProfile: false,
    isCalculated: true,
    type: 'number',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'ageCategory',
    label: 'Věková kategorie (SEDO/JUDO)',
    isOnlineProfile: false,
    type: 'select',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'rc',
    label: 'Rodné číslo',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'street',
    label: 'Ulice a č.p.',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'city',
    label: 'Město',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'zip',
    label: 'PSČ',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'phone',
    label: 'Telefon',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'email',
    label: 'Email',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'newsletter',
    label: 'Newsletter (ano / ne)',
    isOnlineProfile: true,
    type: 'boolean',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'website',
    label: 'Web (www)',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: false,
      neaktivni_dobrovolnik: false,
      prijimajici_osoba: false,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'secondaryContact',
    label: 'Další kontaktní osoba',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: false,
      neaktivni_dobrovolnik: false,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'education',
    label: 'Vzdělání (nejvyšší ukončené)',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'profession',
    label: 'Profese',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'interests',
    label: 'Zájmy a koníčky',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'motivationVolunteering',
    label: 'Motivace – proč chce dobrovolničit',
    isOnlineProfile: true,
    type: 'textarea',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'reasonNeedsVolunteer',
    label: 'Důvod – proč chce dobrovolníka',
    isOnlineProfile: true,
    type: 'textarea',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: false,
      neaktivni_dobrovolnik: false,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'genderPreference',
    label: 'Preference pohlaví (žena / muž)',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'heardAboutUs',
    label: 'Jak se o nás dozvěděl/a',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: false,
      statni_sprava: false,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'volunteeredBefore',
    label: 'Dobrovolničil / ještě ne',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'limitations',
    label: 'Omezení – jaké',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'recommendations',
    label: 'Doporučení (ano – jaké / ne)',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'interestArea',
    label: 'Oblast zájmu',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: false,
      statni_sprava: false,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'regularity',
    label: 'Pravidelnost (jednorázově / pravidelně)',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: false,
      statni_sprava: false,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'availabilityTime',
    label: 'Kdy (den a denní doba)',
    isOnlineProfile: true,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'availabilitySchedule',
    label: 'Časové možnosti',
    isOnlineProfile: true,
    type: 'select',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'dobroklubMemberInterest',
    label: 'Zájem o členství v Dobroklubu (ano / ne)',
    isOnlineProfile: true,
    type: 'boolean',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'notes',
    label: 'Poznámka / upřesnění',
    isOnlineProfile: true,
    type: 'textarea',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  // --- Koordinátorská a interní pole ---
  {
    key: 'coordinatorName',
    label: 'Zpracoval/a (koordinátor)',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'coordinatorNote',
    label: 'Poznámka koordinátora',
    isOnlineProfile: false,
    type: 'textarea',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'communicationStatus',
    label: 'Stav – aktuální stav komunikace',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'healthCertificateStatus',
    label: 'Zdravotní posudek (dal / ještě ne)',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'criminalRecordStatus',
    label: 'Trestní rejstřík (dal / ještě ne)',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'childCertificateStatus',
    label: 'Dětský certifikát (dal / ještě ne)',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'introTrainingStatus',
    label: 'Vstupní školení (ano / čeká)',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'verificationCall',
    label: 'Ověřovací telefonát',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: false,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'supervision',
    label: 'Supervize',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'contractDate',
    label: 'Podpis smlouvy – datum',
    isOnlineProfile: false,
    type: 'date',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'volunteerDistrict',
    label: 'Lokalita dobrovolničení (MČ Praha)',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'connectionName',
    label: 'Místo dobrovolničení (přijímající org. / klient)',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'startDate',
    label: 'Začátek propojení',
    isOnlineProfile: false,
    type: 'date',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'endDate',
    label: 'Konec propojení',
    isOnlineProfile: false,
    type: 'date',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'connectionHistory',
    label: 'Historie předešlých propojení',
    isOnlineProfile: false,
    type: 'textarea',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'targetGroup',
    label: 'Cílová skupina',
    isOnlineProfile: false,
    type: 'select',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'predefinedArea',
    label: 'Oblast (kategorie)',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'mainVolunteerActivity',
    label: 'Hlavní činnost / oblast',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'otherActivities',
    label: 'Jiné činnosti – možnosti',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'volunteerHours',
    label: 'Dobrovolnické hodiny',
    isOnlineProfile: false,
    type: 'number',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'grantNotes',
    label: 'Dotace (doplní Ilonka)',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'clientInterviewStatus',
    label: 'Vstupní rozhovor s osobou přijímající',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: false,
      neaktivni_dobrovolnik: false,
      prijimajici_osoba: true,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'actionsEvents',
    label: 'Akce',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: true,
    }
  },
  {
    key: 'donorThankYouStatus',
    label: 'Odeslání poděkování a Potvrzení o daru',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: false,
      neaktivni_dobrovolnik: false,
      prijimajici_osoba: false,
      organizace: false,
      neziskovky: false,
      media: false,
      statni_sprava: false,
      darce: true,
      partner: true,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'ecomailTemplate',
    label: 'Šablona ECOMAIL',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: true,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      neziskovky: true,
      media: true,
      statni_sprava: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: true,
    }
  }
];

// Převod libovolné (i starší) role kontaktu na kanonickou roli z matrice
export function normalizeCanonicalRole(role: ContactRole): CanonicalRole {
  switch (role) {
    case 'zajemce':
    case 'aktivni_dobrovolnik':
    case 'neaktivni_dobrovolnik':
    case 'prijimajici_osoba':
    case 'organizace':
    case 'neziskovky':
    case 'media':
    case 'statni_sprava':
    case 'darce':
    case 'partner':
    case 'ostatni':
    case 'pratele_letokruhu':
      return role;
    case 'dobrovolnik':
      return 'aktivni_dobrovolnik';
    case 'organizace_kontakt':
      return 'organizace';
    case 'novinar':
      return 'media';
    case 'fanousek':
      return 'pratele_letokruhu';
    default:
      return 'ostatni';
  }
}

// Ověří, zda dané pole podle matrice platí alespoň pro jednu z rolí kontaktu
export function isFieldEnabledForRoles(fieldKey: string, roles: ContactRole[] | undefined): boolean {
  const field = UNIFIED_FIELDS.find(f => f.key === fieldKey);
  if (!field) return false;
  const effectiveRoles: CanonicalRole[] =
    roles && roles.length > 0 ? roles.map(normalizeCanonicalRole) : ['zajemce'];
  return effectiveRoles.some(r => Boolean(field.roles[r]));
}

// Vrátí online políčka (dotazník & profil) platná pro danou roli
export function getOnlineProfileFieldsForRoles(roles: ContactRole[] | undefined): FieldDefinition[] {
  const effectiveRoles: CanonicalRole[] =
    roles && roles.length > 0 ? roles.map(normalizeCanonicalRole) : ['zajemce'];
  return UNIFIED_FIELDS.filter(
    f => (f.isOnlineProfile || f.key === 'mb' || f.key === 'age') && effectiveRoles.some(r => Boolean(f.roles[r]))
  );
}

// Automatický výpočet věku z data narození
export function calculateAge(birthDate?: string): number | undefined {
  if (!birthDate) return undefined;
  
  let date: Date | null = null;
  const str = birthDate.trim();

  // YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const parts = str.split('-').map(Number);
    date = new Date(parts[0], parts[1] - 1, parts[2]);
  }
  // DD.MM.YYYY nebo D.M.YYYY
  else if (/^\d{1,2}\.\s*\d{1,2}\.\s*\d{4}$/.test(str)) {
    const parts = str.split('.').map(p => parseInt(p.trim(), 10));
    date = new Date(parts[2], parts[1] - 1, parts[0]);
  }

  if (!date || isNaN(date.getTime())) return undefined;

  const today = new Date();
  let age = today.getFullYear() - date.getFullYear();
  const m = today.getMonth() - date.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < date.getDate())) {
    age--;
  }
  return age >= 0 && age < 130 ? age : undefined;
}

// Vrátí pole platná pro danou roli
export function getFieldsForRole(role: CanonicalRole): FieldDefinition[] {
  return UNIFIED_FIELDS.filter(f => f.roles[role]);
}

export interface TrainingBadgeMeta {
  state: 'done' | 'waiting' | 'no';
  label: string;
  badgeClass: string;
  textClass: string;
}

/**
 * Spolehlivě vyhodnotí stav vstupního školení a vrátí výrazně odlišené barvy:
 * - proškolen/a (zelená): "ano", "absolvováno", "proběhlo", "proškolen", "hotovo", "splněno", "ok", "✓", datum (např. "14.5.2025")
 * - neproškolen/a (červená): "ne", "neprošel", "nemá", "odmítl", "bez školení"
 * - čeká (oranžová/žlutá): prázdné, "čeká", "plán", cokoliv rozpracovaného
 */
export function getTrainingBadgeMeta(status?: string, trainingCompleted?: boolean): TrainingBadgeMeta {
  const raw = (status || '').trim();
  const norm = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const isNegative =
    norm === 'ne' ||
    norm.startsWith('ne ') ||
    norm.startsWith('ne,') ||
    norm.startsWith('nepro') ||
    norm.startsWith('neabs') ||
    norm.includes('odmit') ||
    norm.includes('bez skolen') ||
    norm === 'nema';

  const isWaiting =
    !norm ||
    norm.includes('ceka') ||
    norm.includes('plan') ||
    norm.includes('domluv') ||
    norm.includes('termin') ||
    norm.includes('reseni');

  const hasDate = /\b\d{1,2}\.\s*\d{1,2}\./.test(raw) || /\b\d{4}-\d{2}-\d{2}\b/.test(raw);
  const hasDoneKeyword =
    norm.startsWith('ano') ||
    norm.includes(' absolv') ||
    norm.startsWith('absolv') ||
    norm.includes('proskol') ||
    norm.includes('prosel') ||
    norm.includes('probeh') ||
    norm.includes('hotov') ||
    norm.includes('spln') ||
    norm.includes('dokonc') ||
    norm === 'ok' ||
    norm === 'yes' ||
    norm === '1' ||
    raw.includes('✓') ||
    raw.includes('✔');

  if (trainingCompleted || (!isNegative && (hasDoneKeyword || (hasDate && !norm.includes('ceka') && !norm.includes('plan'))))) {
    return {
      state: 'done',
      label: raw || 'Absolvováno',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      textClass: 'text-emerald-700',
    };
  }

  if (isNegative) {
    return {
      state: 'no',
      label: raw || 'Ne',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      textClass: 'text-rose-700',
    };
  }

  return {
    state: 'waiting',
    label: raw || 'Čeká',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
    textClass: 'text-amber-700',
  };
}

function isAllCapsWord(word: string): boolean {
  const letters = word.replace(/[^A-Za-zÀ-ž]/g, '');
  return letters.length >= 2 && letters === letters.toUpperCase() && letters !== letters.toLowerCase();
}

/**
 * Rozdělí celé jméno na křestní jméno a příjmení, pokud jsou oba údaje omylem v jednom poli.
 * Rozpozná i pořadí "PŘÍJMENÍ Jméno" (např. "BARTOŠ Václav" -> firstName: "Václav", lastName: "BARTOŠ").
 */
export function splitCombinedPersonName(
  firstName?: string,
  lastName?: string
): { firstName: string; lastName: string } {
  const f = (firstName || '').trim();
  const l = (lastName || '').trim();

  // Už je vyplněno obojí zvlášť -> neměníme
  if (f && l) return { firstName: f, lastName: l };

  const single = f || l;
  if (!single) return { firstName: '', lastName: '' };

  const parts = single.split(/\s+/).filter(Boolean);
  if (parts.length < 2) return { firstName: f, lastName: l };

  // Pokud je první slovo VELKÝMI PÍSMENY a druhé není (např. "BARTOŠ Václav"), je příjmení první
  if (isAllCapsWord(parts[0]) && !isAllCapsWord(parts[1])) {
    return {
      firstName: parts.slice(1).join(' '),
      lastName: parts[0],
    };
  }

  // Pokud přišlo z kolonky příjmení (firstName je prázdné), u 2 slov je časté pořadí "Příjmení Jméno"
  if (!f && l && parts.length === 2) {
    return {
      firstName: parts[1],
      lastName: parts[0],
    };
  }

  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

// Sloupce pro zobrazení tabulky pro konkrétní roli
export interface RoleTableColumn {
  key: string;
  label: string;
  render?: (contact: any) => string | React.ReactNode;
}

export function getTableColumnsForRole(role: CanonicalRole | 'all'): { key: string; label: string }[] {
  switch (role) {
    case 'aktivni_dobrovolnik':
      return [
        { key: 'sequenceNumber', label: 'Poř. č.' },
        { key: 'fullName', label: 'Jméno a příjmení' },
        { key: 'ageCategory', label: 'SEDO/JUDO' },
        { key: 'connectionName', label: 'Místo dobrovolničení' },
        { key: 'targetGroup', label: 'Cílová skupina' },
        { key: 'introTrainingStatus', label: 'Školení' },
        { key: 'volunteerHours', label: 'Hodiny' },
      ];

    case 'neaktivni_dobrovolnik':
      return [
        { key: 'sequenceNumber', label: 'Poř. č.' },
        { key: 'fullName', label: 'Jméno a příjmení' },
        { key: 'ageCategory', label: 'SEDO/JUDO' },
        { key: 'connectionName', label: 'Místo dobrovolničení' },
        { key: 'volunteerDistrict', label: 'Lokalita (MČ)' },
        { key: 'endDate', label: 'Konec propojení' },
        { key: 'volunteerHours', label: 'Hodiny' },
      ];

    case 'zajemce':
      return [
        { key: 'mb', label: 'Pobočka' },
        { key: 'fullName', label: 'Zájemce' },
        { key: 'age', label: 'Věk' },
        { key: 'phone', label: 'Telefon' },
        { key: 'volunteerDistrict', label: 'Lokalita (MČ)' },
        { key: 'communicationStatus', label: 'Stav komunikace' },
        { key: 'healthCertificateStatus', label: 'Zdrav. posudek' },
      ];

    case 'prijimajici_osoba':
      return [
        { key: 'mb', label: 'Pobočka' },
        { key: 'fullName', label: 'Jméno klienta' },
        { key: 'age', label: 'Věk' },
        { key: 'phone', label: 'Telefon' },
        { key: 'volunteerDistrict', label: 'Lokalita (MČ)' },
        { key: 'connectionName', label: 'Propojení' },
        { key: 'status', label: 'Stav' },
      ];

    case 'organizace':
    case 'neziskovky':
    case 'partner':
    case 'media':
    case 'statni_sprava':
      return [
        { key: 'orgName', label: 'Název organizace' },
        { key: 'fullName', label: 'Kontaktní osoba' },
        { key: 'phone', label: 'Telefon' },
        { key: 'email', label: 'E-mail' },
        { key: 'city', label: 'Sídlo' },
        { key: 'contractDate', label: 'Smlouva' },
        { key: 'status', label: 'Stav' },
      ];

    case 'darce':
      return [
        { key: 'fullName', label: 'Jméno / Název dárce' },
        { key: 'phone', label: 'Telefon' },
        { key: 'email', label: 'E-mail' },
        { key: 'city', label: 'Město' },
        { key: 'donorThankYouStatus', label: 'Poděkování / Potvrzení' },
        { key: 'newsletter', label: 'Newsletter' },
      ];

    case 'pratele_letokruhu':
      return [
        { key: 'fullName', label: 'Jméno' },
        { key: 'phone', label: 'Telefon' },
        { key: 'email', label: 'E-mail' },
        { key: 'actionsEvents', label: 'Akce' },
        { key: 'dobroklubMemberInterest', label: 'Dobroklub' },
        { key: 'newsletter', label: 'Newsletter' },
      ];

    case 'ostatni':
    default:
      return [
        { key: 'fullName', label: 'Jméno a příjmení' },
        { key: 'roles', label: 'Role' },
        { key: 'connectionName', label: 'Propojení / Místo' },
        { key: 'volunteerDistrict', label: 'Lokalita (MČ)' },
        { key: 'targetGroup', label: 'Cílová skupina' },
        { key: 'introTrainingStatus', label: 'Školení' },
        { key: 'status', label: 'Stav' },
      ];
  }
}

export function roundVolunteerHours(val: number): number {
  return Math.round(val * 100) / 100;
}

export function normalizeHoursBySector(
  map?: Record<string, number>
): Record<string, number> {
  if (!map || typeof map !== 'object') return {};
  const result: Record<string, number> = {};
  for (const [rawKey, rawVal] of Object.entries(map)) {
    const key = rawKey.trim();
    const num = Number(rawVal);
    if (!key || !Number.isFinite(num) || num <= 0) continue;
    result[key] = roundVolunteerHours((result[key] || 0) + num);
  }
  return result;
}

export function sumHoursBySector(map?: Record<string, number>): number {
  const normalized = normalizeHoursBySector(map);
  return roundVolunteerHours(
    Object.values(normalized).reduce((sum, h) => sum + h, 0)
  );
}

export function getSortedHoursBySector(
  map?: Record<string, number>
): [string, number][] {
  return Object.entries(normalizeHoursBySector(map)).sort((a, b) => b[1] - a[1]);
}

export function formatHoursBySector(map?: Record<string, number>): string {
  return getSortedHoursBySector(map)
    .map(([sector, hours]) => `${sector}: ${hours} h`)
    .join(' | ');
}

export const CZECH_MONTH_ORDER = [
  'LED',
  'ÚNO',
  'BŘE',
  'DUB',
  'KVĚ',
  'ČVN',
  'ČVC',
  'SRP',
  'ZÁŘ',
  'ŘÍJ',
  'LIS',
  'PRO',
] as const;

/**
 * Barevné odlišení kategorií přesně podle tabulky Seznam dobrovolníků Letokruhu:
 * senioři (červená), společník seniora (zelená), děti (modrá), interní pro Letokruh (žlutá).
 */
export function getSectorBadgeClass(sector: string): string {
  const s = (sector || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (s.includes('spolecnik')) {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (s.includes('senior')) {
    return 'bg-rose-50 text-rose-800 border-rose-200';
  }
  if (s.includes('deti') || s.includes('dite') || s.includes('mladez')) {
    return 'bg-sky-50 text-sky-800 border-sky-200';
  }
  if (s.includes('interni') || s.includes('letokruh')) {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

export function getSortedMonthEntries(months?: Record<string, number>): [string, number][] {
  if (!months || typeof months !== 'object') return [];
  const orderMap = new Map<string, number>(CZECH_MONTH_ORDER.map((m, idx) => [m, idx]));
  return Object.entries(months)
    .filter(([k, v]) => k.trim() && Number.isFinite(Number(v)) && Number(v) > 0)
    .sort((a, b) => {
      const ia = orderMap.get(a[0].toUpperCase()) ?? 99;
      const ib = orderMap.get(b[0].toUpperCase()) ?? 99;
      return ia - ib;
    });
}

export function formatCzechHours(hours?: number): string {
  if (hours === undefined || hours === null || !Number.isFinite(Number(hours))) return '0 h';
  const rounded = roundVolunteerHours(Number(hours));
  const formatted = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(1).replace('.', ',');
  return `${formatted} h`;
}

export function computeSectorTotalsFromRecords(
  records?: VolunteerHourRecord[]
): Record<string, number> {
  if (!Array.isArray(records) || records.length === 0) return {};
  const result: Record<string, number> = {};
  for (const rec of records) {
    const label = (rec.sector || '').trim();
    const hrs = Number(rec.hours);
    if (!label || !Number.isFinite(hrs) || hrs <= 0) continue;
    const norm = label
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const existingKey = Object.keys(result).find(
      k =>
        k
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '') === norm
    );
    const key = existingKey || label;
    result[key] = roundVolunteerHours((result[key] || 0) + hrs);
  }
  return result;
}

export function recordsToFallbackFromSectorMap(
  map?: Record<string, number>
): VolunteerHourRecord[] {
  return getSortedHoursBySector(map).map(([sector, hours]) => ({
    sector,
    hours,
  }));
}

export function splitMultiValueString(raw?: string): string[] {
  if (!raw || !raw.trim()) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(/[,;\n]+/)) {
    const clean = part.trim();
    if (!clean) continue;
    const norm = clean.toLowerCase();
    if (!seen.has(norm)) {
      seen.add(norm);
      result.push(clean);
    }
  }
  return result;
}

export function getMultiValues(arr?: string[], legacyStr?: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  const source = Array.isArray(arr) && arr.length > 0 ? arr : splitMultiValueString(legacyStr);
  for (const item of source) {
    const clean = (item || '').trim();
    if (!clean) continue;
    const norm = clean.toLowerCase();
    if (!seen.has(norm)) {
      seen.add(norm);
      result.push(clean);
    }
  }
  return result;
}

export function mergeUniqueValues(existing: string[], incoming: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of [...existing, ...incoming]) {
    const clean = (item || '').trim();
    if (!clean) continue;
    const norm = clean.toLowerCase();
    if (!seen.has(norm)) {
      seen.add(norm);
      result.push(clean);
    }
  }
  return result;
}

export function getVolunteerAssignmentsFromContact(contact: {
  volunteerAssignments?: VolunteerAssignment[];
  connectionName?: string;
  connectionNames?: string[];
  volunteerDistrict?: string;
  volunteerDistricts?: string[];
  targetGroup?: string;
  targetGroups?: string[];
}): VolunteerAssignment[] {
  if (Array.isArray(contact.volunteerAssignments) && contact.volunteerAssignments.length > 0) {
    return contact.volunteerAssignments
      .map(a => ({
        place: (a.place || '').trim(),
        district: (a.district || '').trim(),
        targetGroup: (a.targetGroup || '').trim(),
      }))
      .filter(a => a.place || a.district || a.targetGroup);
  }

  const places = getMultiValues(contact.connectionNames, contact.connectionName);
  const districts = getMultiValues(contact.volunteerDistricts, contact.volunteerDistrict);
  const groups = getMultiValues(contact.targetGroups, contact.targetGroup);

  const maxLen = Math.max(places.length, districts.length, groups.length);
  if (maxLen === 0) return [];

  const rows: VolunteerAssignment[] = [];
  for (let i = 0; i < maxLen; i++) {
    rows.push({
      place: places[i] || '',
      district: districts[i] || '',
      targetGroup: groups[i] || '',
    });
  }
  return rows;
}

export function cleanVolunteerAssignments(
  assignments: VolunteerAssignment[]
): VolunteerAssignment[] {
  return assignments
    .map(a => ({
      ...(a.place?.trim() ? { place: a.place.trim() } : {}),
      ...(a.district?.trim() ? { district: a.district.trim() } : {}),
      ...(a.targetGroup?.trim() ? { targetGroup: a.targetGroup.trim() } : {}),
    }))
    .filter(a => Boolean(a.place || a.district || a.targetGroup));
}

export function deriveLegacyFieldsFromAssignments(assignments: VolunteerAssignment[]) {
  const cleaned = cleanVolunteerAssignments(assignments);
  const connectionNames = mergeUniqueValues(
    [],
    cleaned.map(a => a.place || '')
  );
  const volunteerDistricts = mergeUniqueValues(
    [],
    cleaned.map(a => a.district || '')
  );
  const targetGroups = mergeUniqueValues(
    [],
    cleaned.map(a => a.targetGroup || '')
  );

  return {
    volunteerAssignments: cleaned.length > 0 ? cleaned : undefined,
    connectionNames: connectionNames.length > 0 ? connectionNames : undefined,
    connectionName: connectionNames.join(', ') || undefined,
    volunteerDistricts: volunteerDistricts.length > 0 ? volunteerDistricts : undefined,
    volunteerDistrict: volunteerDistricts.join(', ') || undefined,
    targetGroups: targetGroups.length > 0 ? targetGroups : undefined,
    targetGroup: targetGroups.join(', ') || undefined,
  };
}

export function mergeVolunteerAssignments(
  existing: VolunteerAssignment[],
  incoming: VolunteerAssignment[]
): VolunteerAssignment[] {
  const norm = (s?: string) =>
    (s || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const keyOf = (a: VolunteerAssignment) =>
    [norm(a.place), norm(a.district), norm(a.targetGroup)].join('||');

  const result: VolunteerAssignment[] = cleanVolunteerAssignments(existing);
  const seen = new Set(result.map(keyOf));

  for (const inc of cleanVolunteerAssignments(incoming)) {
    const k = keyOf(inc);
    if (!seen.has(k)) {
      seen.add(k);
      result.push(inc);
    }
  }
  return result;
}
