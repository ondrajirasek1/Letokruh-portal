import { ContactRole } from './types';

export type CanonicalRole =
  | 'zajemce'
  | 'aktivni_dobrovolnik'
  | 'neaktivni_dobrovolnik'
  | 'prijimajici_osoba'
  | 'organizace'
  | 'media'
  | 'darce'
  | 'partner'
  | 'ostatni'
  | 'pratele_letokruhu';

export interface RoleMeta {
  id: CanonicalRole;
  label: string;
  shortLabel: string;
  color: string;
  badgeClass: string;
  description: string;
}

export const CANONICAL_ROLES: RoleMeta[] = [
  {
    id: 'zajemce',
    label: 'Zájemce o dobrovolnictví',
    shortLabel: 'Zájemci',
    color: 'amber',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    description: 'Noví zájemci evidovaní k náboru, čekající na schůzku nebo školení'
  },
  {
    id: 'aktivni_dobrovolnik',
    label: 'Aktivní dobrovolník',
    shortLabel: 'Aktivní dobrovolníci',
    color: 'emerald',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    description: 'Proškolení dobrovolníci s platnou smlouvou zapojení v programu'
  },
  {
    id: 'neaktivni_dobrovolnik',
    label: 'Neaktivní dobrovolník',
    shortLabel: 'Neaktivní dobrovolníci',
    color: 'gray',
    badgeClass: 'bg-gray-100 text-gray-800 border-gray-300',
    description: 'Dříve aktivní dobrovolníci s pozastavenou či ukončenou činností'
  },
  {
    id: 'prijimajici_osoba',
    label: 'Osoba přijímající',
    shortLabel: 'Přijímající (klienti)',
    color: 'teal',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300',
    description: 'Senioři, klienti a osoby čekající na dobrovolníka nebo spárované'
  },
  {
    id: 'organizace',
    label: 'Organizace',
    shortLabel: 'Organizace',
    color: 'blue',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-300',
    description: 'Domovy pro seniory, spolky, školy a instituce'
  },
  {
    id: 'media',
    label: 'Média',
    shortLabel: 'Média / Novináři',
    color: 'purple',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300',
    description: 'Novináři, redakce, PR kontakty a mediální partneři'
  },
  {
    id: 'darce',
    label: 'Dárci / podporovatelé',
    shortLabel: 'Dárci',
    color: 'rose',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    description: 'Individuální dárci, firemní podporovatelé a členové Klubu přátel'
  },
  {
    id: 'partner',
    label: 'Partneři',
    shortLabel: 'Partneři',
    color: 'indigo',
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    description: 'Partnerské neziskovky, komunitní centra a spolupracující subjekty'
  },
  {
    id: 'ostatni',
    label: 'Ostatní',
    shortLabel: 'Ostatní',
    color: 'slate',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    description: 'Státní správa, úřady, magistrát, dodavatelé a další kontakty'
  },
  {
    id: 'pratele_letokruhu',
    label: 'Přátelé Letokruhu (akce)',
    shortLabel: 'Přátelé Letokruhu',
    color: 'orange',
    badgeClass: 'bg-orange-100 text-orange-900 border-orange-300',
    description: 'Účastníci akcí Letokruhu, sympatizanti a fanoušci'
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
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      media: true,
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
      media: false,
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
      media: true,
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
      media: true,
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
      media: true,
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
      media: false,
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
      media: false,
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
      media: false,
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
      media: true,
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
      media: true,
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
      media: true,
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
      media: true,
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
      media: true,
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
      media: true,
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
      media: true,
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
      media: true,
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
      media: false,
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
      media: false,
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
      media: false,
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
      media: false,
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
      media: true,
      darce: true,
      partner: true,
      ostatni: true,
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
      media: false,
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
      media: true,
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
      media: false,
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
      media: false,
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
      media: false,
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
      media: true,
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
      media: true,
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
      media: false,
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
      media: false,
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
      media: false,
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
      media: true,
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
      media: true,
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
      media: true,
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
      media: true,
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
      media: false,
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
      media: false,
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
      media: false,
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
      media: false,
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
      media: false,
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
      media: false,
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
      media: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'volunteerDistrict',
    label: 'Místo dobrovolničení (MČ Praha)',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      media: false,
      darce: false,
      partner: false,
      ostatni: false,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'connectionName',
    label: 'Propojení – jméno',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      media: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'startDate',
    label: 'Začátek',
    isOnlineProfile: false,
    type: 'date',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      media: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'endDate',
    label: 'Konec',
    isOnlineProfile: false,
    type: 'date',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: true,
      organizace: true,
      media: true,
      darce: true,
      partner: true,
      ostatni: true,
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
      media: false,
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
      media: true,
      darce: true,
      partner: true,
      ostatni: true,
      pratele_letokruhu: false,
    }
  },
  {
    key: 'otherActivities',
    label: 'Jiné činnosti',
    isOnlineProfile: false,
    type: 'text',
    roles: {
      zajemce: false,
      aktivni_dobrovolnik: true,
      neaktivni_dobrovolnik: true,
      prijimajici_osoba: false,
      organizace: false,
      media: false,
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
      neaktivni_dobrovolnik: false,
      prijimajici_osoba: false,
      organizace: false,
      media: false,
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
      media: false,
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
      media: false,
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
      media: false,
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
      media: false,
      darce: true,
      partner: false,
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
      media: true,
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
    case 'media':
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
    case 'statni_sprava':
      return 'ostatni';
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
        { key: 'sequenceNumber', label: 'Číslo' },
        { key: 'mb', label: 'Pobočka' },
        { key: 'fullName', label: 'Jméno dobrovolníka' },
        { key: 'age', label: 'Věk' },
        { key: 'phone', label: 'Telefon' },
        { key: 'email', label: 'Email' },
        { key: 'volunteerDistrict', label: 'MČ Praha' },
        { key: 'connectionName', label: 'Propojení (Klient)' },
        { key: 'introTrainingStatus', label: 'Školení' },
        { key: 'contractDate', label: 'Smlouva' },
        { key: 'volunteerHours', label: 'Hodiny' },
        { key: 'coordinatorName', label: 'Zpracoval' },
      ];

    case 'neaktivni_dobrovolnik':
      return [
        { key: 'sequenceNumber', label: 'Číslo' },
        { key: 'mb', label: 'Pobočka' },
        { key: 'fullName', label: 'Jméno dobrovolníka' },
        { key: 'age', label: 'Věk' },
        { key: 'phone', label: 'Telefon' },
        { key: 'email', label: 'Email' },
        { key: 'volunteerDistrict', label: 'MČ Praha' },
        { key: 'endDate', label: 'Konec činnosti' },
        { key: 'coordinatorNote', label: 'Důvod / Poznámka' },
        { key: 'coordinatorName', label: 'Zpracoval' },
      ];

    case 'zajemce':
      return [
        { key: 'mb', label: 'Pobočka' },
        { key: 'fullName', label: 'Zájemce' },
        { key: 'age', label: 'Věk' },
        { key: 'phone', label: 'Telefon' },
        { key: 'email', label: 'Email' },
        { key: 'city', label: 'Lokalita' },
        { key: 'motivationVolunteering', label: 'Motivace' },
        { key: 'availabilitySchedule', label: 'Časové možnosti' },
        { key: 'communicationStatus', label: 'Stav komunikace' },
        { key: 'healthCertificateStatus', label: 'Zdrav. posudek' },
        { key: 'criminalRecordStatus', label: 'Rejstřík' },
        { key: 'coordinatorName', label: 'Zpracoval' },
      ];

    case 'prijimajici_osoba':
      return [
        { key: 'mb', label: 'Pobočka' },
        { key: 'fullName', label: 'Jméno klienta' },
        { key: 'age', label: 'Věk' },
        { key: 'phone', label: 'Telefon' },
        { key: 'city', label: 'Město / MČ' },
        { key: 'reasonNeedsVolunteer', label: 'Důvod poptávky' },
        { key: 'connectionName', label: 'Spárovaný dobrovolník' },
        { key: 'clientInterviewStatus', label: 'Vstupní rozhovor' },
        { key: 'contractDate', label: 'Smlouva' },
        { key: 'coordinatorName', label: 'Zpracoval' },
      ];

    case 'organizace':
    case 'partner':
    case 'media':
      return [
        { key: 'orgName', label: 'Název organizace / firmy' },
        { key: 'fullName', label: 'Kontaktní osoba' },
        { key: 'phone', label: 'Telefon' },
        { key: 'email', label: 'Email' },
        { key: 'city', label: 'Sídlo' },
        { key: 'website', label: 'Web' },
        { key: 'contractDate', label: 'Smlouva / Partnerství' },
        { key: 'coordinatorName', label: 'Koordinátor' },
      ];

    case 'darce':
      return [
        { key: 'fullName', label: 'Jméno / Název dárce' },
        { key: 'phone', label: 'Telefon' },
        { key: 'email', label: 'Email' },
        { key: 'city', label: 'Město' },
        { key: 'newsletter', label: 'Newsletter' },
        { key: 'notes', label: 'Poznámka k daru' },
        { key: 'coordinatorName', label: 'Zpracoval' },
      ];

    case 'pratele_letokruhu':
      return [
        { key: 'fullName', label: 'Jméno' },
        { key: 'phone', label: 'Telefon' },
        { key: 'email', label: 'Email' },
        { key: 'actionsEvents', label: 'Akce' },
        { key: 'dobroklubMemberInterest', label: 'Dobroklub' },
        { key: 'newsletter', label: 'Newsletter' },
      ];

    case 'ostatni':
    default:
      return [
        { key: 'mb', label: 'Pobočka' },
        { key: 'fullName', label: 'Jméno a příjmení' },
        { key: 'roles', label: 'Role' },
        { key: 'orgName', label: 'Organizace' },
        { key: 'city', label: 'Lokalita' },
        { key: 'phone', label: 'Telefon' },
        { key: 'email', label: 'Email' },
        { key: 'status', label: 'Stav' },
        { key: 'coordinatorName', label: 'Koordinátor' },
      ];
  }
}
