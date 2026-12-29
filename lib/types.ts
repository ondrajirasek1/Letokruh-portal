export type ContactRole =
  | 'zajemce'
  | 'aktivni_dobrovolnik'
  | 'neaktivni_dobrovolnik'
  | 'prijimajici_osoba'
  | 'organizace'
  | 'neziskovky'
  | 'media'
  | 'darce'
  | 'partner'
  | 'statni_sprava'
  | 'ostatni'
  | 'pratele_letokruhu'
  // Starší zpětná kompatibilita
  | 'dobrovolnik'
  | 'organizace_kontakt'
  | 'novinar'
  | 'fanousek';

export type ContactStatus =
  | 'novy_zajemce'
  | 'aktivni'
  | 'neaktivni'
  | 'pozastaveno'
  | 'archivovano';

export interface TrainingRecord {
  completed: boolean;
  date?: string;
  trainer?: string;
  trainingType?: string;
  notes?: string;
}

export interface ClientInterviewData {
  contactSatisfaction?: string; // 1. Jak jste spokojen/a s tím, kolik máte kontaktu s druhými lidmi?
  lonelinessFrequency?: string; // 2. Jak často se cítíte osaměle?
  partOfEvents?: string; // 3. Nakolik se cítíte být součástí dění kolem sebe?
  someoneCaresFrequency?: string; // 3b. Jak často máte pocit, že na vás někdo myslí a zajímá se o vás?
  desiredGoals?: string[]; // 4. Co byste si díky setkávání s dobrovolníkem přál/a?
  customGoal?: string; // Mám jiný konkrétní cíl (vlastními slovy)
  interviewDate?: string; // Datum rozhovoru
  filledBy?: string; // Vyplnil/a
}

export interface VolunteerHourRecord {
  id?: string;
  sector: string; // Cílová skupina / kategorie (např. 'senioři', 'děti', 'společník seniora', 'interní pro Letokruh')
  district?: string; // Lokalita dobrovolničení (např. 'Praha 4', 'Praha 7')
  year?: string; // Rok (např. '2026', '2025')
  hours: number; // Celkový počet hodin v tomto řádku
  months?: Record<string, number>; // Rozpis po měsících: { LED: 5, ÚNO: 11, ... }
  activityType?: string; // Typ z tabulky (např. 'DL', 'KR', '1/1')
}

export interface VolunteerAssignment {
  place?: string; // Místo dobrovolničení (org. / klient)
  district?: string; // Lokalita dobrovolničení (MČ Praha)
  targetGroup?: string; // Cílová skupina ('senioři' | 'společník seniora' | 'děti' | 'interní pro Letokruh' | 'ostatní')
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  titleBefore?: string;
  titleAfter?: string;
  email: string;
  phone: string;
  birthDate?: string; // YYYY-MM-DD
  age?: number;
  ageCategory?: string; // Věková kategorie (SEDO / JUDO)
  password?: string; // Heslo pro přístup k osobnímu profilu
  authUid?: string; // UID z Firebase Auth
  
  // Adresa
  street?: string;
  city?: string;
  zip?: string;
  district?: string; // Městská část (např. Praha 6, Praha 7...)

  // Role a stav (jedna osoba může mít více rolí)
  roles: ContactRole[];
  status: ContactStatus;

  // Vazba na organizaci (je-li zaměstnanec / kontaktní osoba)
  organizationId?: string;
  organizationName?: string;
  organizationPosition?: string;

  // --- Pole z kompletní tabulky Letokruhu ---
  mb?: string; // M/B
  sequenceNumber?: string; // Pořadové číslo (aktivní / neaktivní dobrovolník)
  orgName?: string; // Název organizace / firmy / média
  rc?: string; // Rodné číslo
  newsletter?: boolean; // Newsletter (ano / ne)
  website?: string; // www
  secondaryContact?: string; // Další kontaktní osoba
  education?: string; // Vzdělání (nejvyšší ukončené)
  educationField?: string; // Obor vzdělání (ZŠ - SŠ - VŠ, obor)
  profession?: string; // Profese
  interests?: string; // Zájmy
  motivationVolunteering?: string; // Motivace - proč chce dobrovolničit
  reasonNeedsVolunteer?: string; // Důvod - proč chce dobrovolníka
  genderPreference?: string; // Preference pohlaví - žena / muž
  preferredVolunteerAge?: string; // Preferovaný věk dobrovolníka (Osoba přijímající)
  heardAboutUs?: string; // Jak se o nás dozvěděl
  volunteeredBefore?: boolean | string; // Dobrovolničil / ještě ne
  limitations?: string; // Omezení - jaké
  recommendations?: string; // Doporučení - ano - jaké / ne
  interestArea?: string; // Oblast zájmu - textový souhrn
  interestAreaDetails?: Record<string, string>; // Zaškrtnuté oblasti zájmu + detailní popis
  regularity?: string; // Pravidelnost - textový souhrn
  regularityTypes?: string[]; // Zaškrtnutá pravidelnost (jednorázová / dlouhodobá pravidelná)
  availabilityTime?: string; // Kdy (den a denní doba) - textový souhrn
  availabilityMatrix?: Record<string, boolean>; // Tabulka Kdy máte čas (den × ráno/odpoledne/večer/kdykoli)
  availabilitySchedule?: string; // Časové možnosti / rozsah - textový souhrn
  availabilityDuration?: string[]; // Zaškrtnutý časový rozsah (do 1 hodiny, 1-2 hodiny, 3-5 hodin, různě)
  dobroklubMemberInterest?: boolean; // Zájem o členství v Dobroklubu - ano / ne
  dobroklubComment?: string; // Příp. komentář k Dobroklubu
  clientInterview?: ClientInterviewData; // Vstupní rozhovor s osobou přijímající (strukturovaný)

  // Interní / koordinátorská pole
  coordinatorName?: string; // Zpracoval (jméno koordinátora)
  coordinatorNote?: string; // Poznámka koordinátora
  communicationStatus?: string; // Stav - aktuální stav komunikace
  healthCertificateStatus?: string; // Zdravotní posudek - dal / ještě ne
  criminalRecordStatus?: string; // Trestní rejstřík - dal / ještě ne
  childCertificateStatus?: string; // Dětský certifikát - dal / ještě ne
  introTrainingStatus?: string; // Vstupní školení - ano / čeká
  verificationCall?: string; // Ověřovací telefonát
  supervision?: string; // Supervize
  contractDate?: string; // Podpis smlouvy - datum
  volunteerDistrict?: string; // Lokalita dobrovolničení - MČ Praha (souhrn)
  volunteerDistricts?: string[]; // Více lokalit dobrovolničení (MČ Praha)
  connectionName?: string; // Místo dobrovolničení (přijímající organizace / klient - souhrn)
  connectionNames?: string[]; // Více míst dobrovolničení (org. / klient)
  connectionHistory?: string; // Historie předešlých propojení
  startDate?: string; // Začátek propojení
  endDate?: string; // Konec propojení
  targetGroup?: string; // Cílová skupina (souhrn)
  targetGroups?: string[]; // Více cílových skupin (senioři / děti / společník seniora / interní pro Letokruh / ostatní)
  volunteerAssignments?: VolunteerAssignment[]; // Spárované řádky působení: Místo + Lokalita + Cílová skupina
  predefinedArea?: string; // Oblast - výběr z předdefinovaných kategorií
  mainVolunteerActivity?: string; // Hlavní činnost / oblast dobrovolnictví
  otherActivities?: string; // Jiné činnosti - možnosti (sloučená poznámka)
  volunteerHours?: number; // Dobrovolnické hodiny (celkový součet)
  volunteerHoursBySector?: Record<string, number>; // Rozpis dobrovolnických hodin podle odvětví / cílové skupiny
  volunteerHourRecords?: VolunteerHourRecord[]; // Detailní záznamy po kategoriích, lokalitách a měsících (z tabulky HODINY)
  grantNotes?: string; // Dotace další kolonky - doplní si Ilonka
  clientInterviewStatus?: string; // Vstupní rozhovor s osobou přijímající
  actionsEvents?: string; // Akce
  donorThankYouStatus?: string; // Odeslání poděkování a Potvrzení o daru pro dárce a podporovatele
  ecomailTemplate?: string; // Šablona ECOMAIL

  // Dobrovolnictví & Školení
  training?: TrainingRecord;
  volunteerAreas?: string[]; // např. 'senioři', 'děti', 'kultura', 'administrativa'
  healthCertificateUrl?: string; // odkaz na nahrátý posudek
  criminalRecordUrl?: string; // trestní rejstřík
  photoUrl?: string;

  // Ecomail integrace
  ecomailSynced?: boolean;
  ecomailLastSync?: string;
  ecomailTags?: string[];

  // Ostatní
  notes?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export type OrganizationType =
  | 'prijimajici' // přijímající organizace pro dobrovolníky (např. domov seniorů)
  | 'donor_firma' // dárce / firemní sponzor
  | 'partner' // partnerská neziskovka / spolek
  | 'statni_sprava' // magistrát, městská část, ministerstvo
  | 'skola' // škola / univerzita
  | 'ostatni';

export interface Organization {
  id: string;
  name: string;
  ico?: string;
  type: OrganizationType;
  
  // Hierarchie (mateřská organizace vs pobočka)
  isBranch?: boolean;
  parentOrganizationId?: string;
  parentOrganizationName?: string;

  // Adresa a lokalita
  street?: string;
  city?: string;
  zip?: string;
  district?: string;

  // Kontakty
  email?: string;
  phone?: string;
  website?: string;
  primaryContactName?: string;
  primaryContactId?: string;

  // Smlouva a partnerství
  contractStatus?: 'zadna' | 'v_jednani' | 'podepsana' | 'platna' | 'ukoncena';
  contractValidUntil?: string;

  notes?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface VolunteerHourEntry {
  id: string;
  volunteerId: string;
  volunteerName: string;
  volunteerAge?: number;
  organizationId?: string;
  organizationName: string;
  cityDistrict?: string;
  date: string; // YYYY-MM-DD
  hours: number;
  targetGroup: 'seniori' | 'deti' | 'handicapovani' | 'administrativa' | 'komunita' | 'ostatni';
  activityDescription: string;
  status: 'cekajici' | 'schvaleno' | 'zamitnuto';
  signedDocumentUrl?: string; // sken podepsaného prezenčního/docházkového listu
  createdAt: string;
}

export interface EventRecord {
  id: string;
  title: string;
  date: string;
  time?: string;
  type: 'vzdelavani' | 'dobroklub' | 'verejna_akce' | 'spolecenska' | 'dobrovolnicka';
  location: string;
  district?: string;
  capacity?: number;
  isPaid: boolean;
  price?: number;
  participantsCount: number;
  status: 'naplanovano' | 'probiha' | 'dokonceno' | 'zruseno';
  notes?: string;
  createdAt: string;
}

export const ROLE_LABELS: Record<ContactRole, { label: string; color: string }> = {
  // 11 aktivních kanonických rolí Letokruhu (rozdělených do 4 hlavních skupin)
  zajemce: { label: 'Zájemce o dobrovolnictví', color: 'bg-amber-100 text-amber-900 border-amber-300' },
  aktivni_dobrovolnik: { label: 'Aktivní dobrovolník', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  neaktivni_dobrovolnik: { label: 'Neaktivní dobrovolník', color: 'bg-gray-100 text-gray-800 border-gray-300' },
  prijimajici_osoba: { label: 'Osoba přijímající', color: 'bg-teal-100 text-teal-900 border-teal-300' },
  organizace: { label: 'Přijímající organizace', color: 'bg-blue-100 text-blue-900 border-blue-300' },
  darce: { label: 'Dárci', color: 'bg-rose-100 text-rose-900 border-rose-300' },
  partner: { label: 'Spolupracující organizace', color: 'bg-indigo-100 text-indigo-900 border-indigo-300' },
  media: { label: 'Média', color: 'bg-purple-100 text-purple-900 border-purple-300' },
  statni_sprava: { label: 'Státní správa', color: 'bg-sky-100 text-sky-900 border-sky-300' },
  neziskovky: { label: 'Neziskovky', color: 'bg-cyan-100 text-cyan-900 border-cyan-300' },
  ostatni: { label: 'Ostatní', color: 'bg-slate-100 text-slate-800 border-slate-300' },
  // Zpětná kompatibilita (včetně zrušené role Přátelé Letokruhu)
  pratele_letokruhu: { label: 'Přítel Letokruhu (akce)', color: 'bg-orange-100 text-orange-900 border-orange-300' },
  dobrovolnik: { label: 'Dobrovolník', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  organizace_kontakt: { label: 'Přijímající organizace', color: 'bg-blue-100 text-blue-900 border-blue-300' },
  novinar: { label: 'Média', color: 'bg-purple-100 text-purple-900 border-purple-300' },
  fanousek: { label: 'Přítel Letokruhu', color: 'bg-orange-100 text-orange-900 border-orange-300' },
};

export const STATUS_LABELS: Record<ContactStatus, { label: string; color: string }> = {
  novy_zajemce: { label: 'Nový zájemce', color: 'bg-blue-50 text-blue-700 border-blue-300' },
  aktivni: { label: 'Aktivní', color: 'bg-emerald-50 text-emerald-700 border-emerald-300' },
  neaktivni: { label: 'Neaktivní', color: 'bg-gray-100 text-gray-700 border-gray-300' },
  pozastaveno: { label: 'Pozastaveno', color: 'bg-amber-50 text-amber-700 border-amber-300' },
  archivovano: { label: 'Archivováno', color: 'bg-red-50 text-red-700 border-red-300' },
};

// Pobočky Letokruhu (B = Bořislavka, M = Michelská)
export const BRANCH_LABELS: Record<string, { label: string; short: 'B' | 'M'; color: string }> = {
  B: { label: 'Bořislavka', short: 'B', color: 'bg-amber-50 text-amber-800 border-amber-300' },
  M: { label: 'Michelská', short: 'M', color: 'bg-purple-50 text-purple-800 border-purple-300' },
  Bořislavka: { label: 'Bořislavka', short: 'B', color: 'bg-amber-50 text-amber-800 border-amber-300' },
  Michelská: { label: 'Michelská', short: 'M', color: 'bg-purple-50 text-purple-800 border-purple-300' },
};

export function normalizeBranch(val?: string): 'Bořislavka' | 'Michelská' | undefined {
  if (!val) return undefined;
  const s = val.trim().toLowerCase();
  if (s === 'b' || s.startsWith('boř') || s.startsWith('bor')) return 'Bořislavka';
  if (s === 'm' || s.startsWith('mich')) return 'Michelská';
  return undefined;
}

