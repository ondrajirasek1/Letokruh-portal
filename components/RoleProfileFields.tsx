"use client";

import React from 'react';
import { ClientInterviewData, Contact, ContactRole } from '@/lib/types';
import {
  calculateAge,
  isFieldEnabledForRoles,
  normalizeCanonicalRole,
  splitCombinedPersonName,
} from '@/lib/roleSchema';
import { Check, CalendarClock, ClipboardList } from 'lucide-react';

// --- Konstanty přesně podle oficiálních PDF registračních karet Letokruhu ---

export const EDUCATION_LEVELS = ['ZŠ', 'SŠ', 'VŠ'] as const;

export const VOLUNTEER_INTEREST_AREAS = [
  'senioři',
  'děti',
  'zvířata',
  'zdravotnická zařízení',
  'handicapované osoby',
  'knihovny',
  'sport',
  'kultura',
  'zahradničení',
  'administrativní činnost',
  'manuální činnost',
  'jiné',
] as const;

export const CLIENT_ACTIVITY_OPTIONS = [
  'procházky',
  'povídání u kávy / čaje',
  'předčítání / četba',
  'deskové / karetní hry',
  'doprovod k lékaři / na nákup',
  'kultura (divadlo, výstavy, koncerty)',
  'práce s počítačem / mobilem',
  'jiné',
] as const;

export const ORG_INTEREST_OPTIONS = [
  'senioři',
  'děti',
  'handicapované osoby',
  'zdravotnická zařízení',
  'kultura a akce',
  'finanční / materiální podpora',
  'média a propagace',
  'jiné',
] as const;

export const REGULARITY_CHECKBOX_OPTIONS = [
  {
    id: 'jednorázová činnost',
    label: 'jednorázová činnost',
    hint: '(pomoc při pořádání akcí apod.)',
  },
  {
    id: 'dlouhodobá pravidelná činnost',
    label: 'dlouhodobá pravidelná činnost',
    hint: '',
  },
] as const;

export const SCHEDULE_DAYS = [
  'pondělí',
  'úterý',
  'středa',
  'čtvrtek',
  'pátek',
  'sobota',
  'neděle',
  'kdykoli',
] as const;

export const SCHEDULE_TIMES = ['ráno', 'odpoledne', 'večer', 'kdykoli'] as const;

export const DURATION_OPTIONS = [
  'do 1 hodiny',
  '1-2 hodiny',
  '3-5 hodin',
  'různě, dle dohody',
] as const;

export const INTERVIEW_Q1_OPTIONS = [
  'Velmi nespokojen/a',
  'Spíše nespokojen/a',
  'Spíše spokojen/a',
  'Velmi spokojen/a',
] as const;

export const INTERVIEW_Q2_OPTIONS = [
  'Nikdy',
  'Málokdy',
  'Někdy',
  'Často',
  'Téměř stále',
] as const;

export const INTERVIEW_Q3_OPTIONS = [
  'Vůbec',
  'Spíše málo',
  'Částečně',
  'Do značné míry',
  'Zcela',
] as const;

export const INTERVIEW_Q3B_OPTIONS = ['Nikdy', 'Málokdy', 'Někdy', 'Často'] as const;

export const INTERVIEW_Q4_GOALS = [
  {
    id: 'Pravidelně se připravit na návštěvu a mít se na co těšit.',
    example: 'Například si nachystat téma k povídání nebo fotografie k prohlížení.',
  },
  {
    id: 'Dozvědět se něco nového z venčí, něco nového se naučit atp.',
    example: 'Například novinky ze společenského dění, získat nové dovednosti…',
  },
  {
    id: 'Vyrazit s dobrovolníkem mezi lidi.',
    example: 'Například krátká procházka, návštěva kavárny, knihovny nebo na společné setkání.',
  },
] as const;

export interface ProfileFormValues {
  mb: string;
  titleBefore: string;
  firstName: string;
  lastName: string;
  orgName: string;
  birthDate: string;
  rc: string;
  street: string;
  city: string;
  district: string;
  zip: string;
  phone: string;
  email: string;
  newsletter: boolean;
  website: string;
  secondaryContact: string;
  education: string;
  educationField: string;
  profession: string;
  interests: string;
  motivationVolunteering: string;
  reasonNeedsVolunteer: string;
  genderPreference: string;
  preferredVolunteerAge: string;
  heardAboutUs: string;
  volunteeredBefore: string;
  limitations: string;
  recommendations: string;
  interestArea: string;
  interestAreaDetails: Record<string, string>;
  regularity: string;
  regularityTypes: string[];
  availabilityTime: string;
  availabilityMatrix: Record<string, boolean>;
  availabilitySchedule: string;
  availabilityDuration: string[];
  dobroklubMemberInterest: boolean;
  dobroklubComment: string;
  notes: string;
  clientInterview: ClientInterviewData;
}

export function createEmptyProfileValues(): ProfileFormValues {
  return {
    mb: 'Bořislavka',
    titleBefore: '',
    firstName: '',
    lastName: '',
    orgName: '',
    birthDate: '',
    rc: '',
    street: '',
    city: '',
    district: '',
    zip: '',
    phone: '',
    email: '',
    newsletter: true,
    website: '',
    secondaryContact: '',
    education: '',
    educationField: '',
    profession: '',
    interests: '',
    motivationVolunteering: '',
    reasonNeedsVolunteer: '',
    genderPreference: '',
    preferredVolunteerAge: '',
    heardAboutUs: '',
    volunteeredBefore: '',
    limitations: '',
    recommendations: '',
    interestArea: '',
    interestAreaDetails: {},
    regularity: '',
    regularityTypes: [],
    availabilityTime: '',
    availabilityMatrix: {},
    availabilitySchedule: '',
    availabilityDuration: [],
    dobroklubMemberInterest: false,
    dobroklubComment: '',
    notes: '',
    clientInterview: {
      desiredGoals: [],
    },
  };
}

function summarizeAvailabilityMatrix(matrix: Record<string, boolean>, fallbackText: string): string {
  const byDay: string[] = [];
  for (const day of SCHEDULE_DAYS) {
    const times = SCHEDULE_TIMES.filter(t => matrix[`${day}|${t}`]);
    if (times.length > 0) {
      byDay.push(`${day} (${times.join(', ')})`);
    }
  }
  if (byDay.length > 0) return byDay.join('; ');
  return fallbackText.trim();
}

function summarizeInterestAreas(details: Record<string, string>, fallbackText: string): string {
  const keys = Object.keys(details);
  if (keys.length === 0) return fallbackText.trim();
  return keys
    .map(k => (details[k]?.trim() ? `${k} (${details[k].trim()})` : k))
    .join(', ');
}

function summarizeClientInterview(interview: ClientInterviewData): string | undefined {
  const parts: string[] = [];
  if (interview.contactSatisfaction) parts.push(`Kontakt: ${interview.contactSatisfaction}`);
  if (interview.lonelinessFrequency) parts.push(`Osamělost: ${interview.lonelinessFrequency}`);
  if (interview.partOfEvents) parts.push(`Součást dění: ${interview.partOfEvents}`);
  if (interview.someoneCaresFrequency) parts.push(`Zájem okolí: ${interview.someoneCaresFrequency}`);
  if (interview.desiredGoals && interview.desiredGoals.length > 0) {
    parts.push(`Cíl: ${interview.desiredGoals.join('; ')}`);
  }
  if (interview.customGoal?.trim()) {
    parts.push(`Vlastní cíl: ${interview.customGoal.trim()}`);
  }
  if (parts.length === 0) return undefined;
  const datePrefix = interview.interviewDate ? `(${interview.interviewDate}) ` : '';
  return `${datePrefix}${parts.join(' | ')}`;
}

export function contactToProfileValues(contact: Contact): ProfileFormValues {
  // Rozbalení vzdělání pokud bylo uloženo jako "VŠ – obor: ..."
  let education = contact.education || '';
  let educationField = contact.educationField || '';
  if (!educationField && education.includes('– obor:')) {
    const [lvl, fld] = education.split('– obor:');
    education = lvl.trim();
    educationField = fld.trim();
  }

  // Rekonstrukce zaškrtnuté pravidelnosti ze staršího textu
  let regularityTypes = contact.regularityTypes ? [...contact.regularityTypes] : [];
  let regularity = contact.regularity || '';
  if (regularityTypes.length === 0 && regularity) {
    const low = regularity.toLowerCase();
    if (low.includes('jednoráz') || low.includes('jednoraz')) {
      regularityTypes.push('jednorázová činnost');
    }
    if (low.includes('pravidel') || low.includes('dlouhodob')) {
      regularityTypes.push('dlouhodobá pravidelná činnost');
    }
  }

  // Rekonstrukce časového rozsahu ze staršího textu
  let availabilityDuration = contact.availabilityDuration ? [...contact.availabilityDuration] : [];
  if (availabilityDuration.length === 0 && contact.availabilitySchedule) {
    for (const opt of DURATION_OPTIONS) {
      if (contact.availabilitySchedule.toLowerCase().includes(opt.toLowerCase())) {
        availabilityDuration.push(opt);
      }
    }
  }

  // Rekonstrukce vybraných oblastí zájmu ze staršího pole volunteerAreas
  const interestAreaDetails: Record<string, string> = { ...(contact.interestAreaDetails || {}) };
  if (Object.keys(interestAreaDetails).length === 0 && contact.volunteerAreas && contact.volunteerAreas.length > 0) {
    for (const area of contact.volunteerAreas) {
      interestAreaDetails[area] = '';
    }
  }

  const splitName = splitCombinedPersonName(contact.firstName, contact.lastName);

  return {
    mb: contact.mb || '',
    titleBefore: contact.titleBefore || '',
    firstName: splitName.firstName,
    lastName: splitName.lastName,
    orgName: contact.orgName || contact.organizationName || '',
    birthDate: contact.birthDate || '',
    rc: contact.rc || '',
    street: contact.street || '',
    city: contact.city || '',
    district: contact.district || '',
    zip: contact.zip || '',
    phone: contact.phone || '',
    email: contact.email || '',
    newsletter: contact.newsletter !== undefined ? contact.newsletter : true,
    website: contact.website || '',
    secondaryContact: contact.secondaryContact || '',
    education,
    educationField,
    profession: contact.profession || '',
    interests: contact.interests || '',
    motivationVolunteering: contact.motivationVolunteering || '',
    reasonNeedsVolunteer: contact.reasonNeedsVolunteer || '',
    genderPreference: contact.genderPreference || '',
    preferredVolunteerAge: contact.preferredVolunteerAge || '',
    heardAboutUs: contact.heardAboutUs || '',
    volunteeredBefore:
      typeof contact.volunteeredBefore === 'boolean'
        ? contact.volunteeredBefore
          ? 'ano'
          : 'ještě ne'
        : contact.volunteeredBefore || '',
    limitations: contact.limitations || '',
    recommendations: contact.recommendations || '',
    interestArea: contact.interestArea || '',
    interestAreaDetails,
    regularity,
    regularityTypes,
    availabilityTime: contact.availabilityTime || '',
    availabilityMatrix: { ...(contact.availabilityMatrix || {}) },
    availabilitySchedule: contact.availabilitySchedule || '',
    availabilityDuration,
    dobroklubMemberInterest: Boolean(contact.dobroklubMemberInterest),
    dobroklubComment: contact.dobroklubComment || '',
    notes: contact.notes || '',
    clientInterview: {
      desiredGoals: [],
      ...(contact.clientInterview || {}),
    },
  };
}

/**
 * Vrátí jen ta pole kontaktu, která skutečně patří zvoleným rolím (podle matrice + PDF karet).
 */
export function buildProfilePayloadForRoles(
  roles: ContactRole[],
  values: ProfileFormValues
): Partial<Contact> & { firstName: string; lastName: string } {
  const show = (key: string) => isFieldEnabledForRoles(key, roles);
  const computedAge = show('birthDate') ? calculateAge(values.birthDate) : undefined;

  const payload: Partial<Contact> & { firstName: string; lastName: string } = {
    firstName: values.firstName.trim() || (show('orgName') ? values.orgName.trim() : ''),
    lastName: values.lastName.trim(),
    titleBefore: values.titleBefore.trim() || undefined,
    email: values.email.trim(),
    phone: values.phone.trim(),
    street: values.street.trim(),
    city: values.city.trim(),
    district: values.district.trim(),
    zip: values.zip.trim(),
    newsletter: values.newsletter,
  };

  if (show('mb')) payload.mb = values.mb.trim() || undefined;
  if (show('orgName')) {
    payload.orgName = values.orgName.trim() || undefined;
    payload.organizationName = values.orgName.trim() || undefined;
  }
  if (show('birthDate')) payload.birthDate = values.birthDate.trim() || undefined;
  if (show('age')) payload.age = computedAge;
  if (show('rc')) payload.rc = values.rc.trim() || undefined;
  if (show('website')) payload.website = values.website.trim() || undefined;
  if (show('secondaryContact')) payload.secondaryContact = values.secondaryContact.trim() || undefined;

  if (show('education')) {
    const eduBase = values.education.trim();
    const eduField = values.educationField.trim();
    payload.education = eduBase
      ? eduField
        ? `${eduBase} – obor: ${eduField}`
        : eduBase
      : eduField || undefined;
    payload.educationField = eduField || undefined;
  }

  if (show('profession')) payload.profession = values.profession.trim() || undefined;
  if (show('interests')) payload.interests = values.interests.trim() || undefined;
  if (show('motivationVolunteering')) payload.motivationVolunteering = values.motivationVolunteering.trim() || undefined;
  if (show('reasonNeedsVolunteer')) payload.reasonNeedsVolunteer = values.reasonNeedsVolunteer.trim() || undefined;

  if (show('genderPreference')) {
    payload.genderPreference = values.genderPreference.trim() || undefined;
    payload.preferredVolunteerAge = values.preferredVolunteerAge.trim() || undefined;
  }

  if (show('heardAboutUs')) payload.heardAboutUs = values.heardAboutUs.trim() || undefined;
  if (show('volunteeredBefore')) payload.volunteeredBefore = values.volunteeredBefore.trim() || undefined;
  if (show('limitations')) payload.limitations = values.limitations.trim() || undefined;
  if (show('recommendations')) payload.recommendations = values.recommendations.trim() || undefined;

  if (show('interestArea')) {
    const summary = summarizeInterestAreas(values.interestAreaDetails, values.interestArea);
    payload.interestArea = summary || undefined;
    payload.interestAreaDetails =
      Object.keys(values.interestAreaDetails).length > 0 ? values.interestAreaDetails : undefined;
    payload.volunteerAreas = Object.keys(values.interestAreaDetails);
  }

  if (show('regularity')) {
    const regParts = [...values.regularityTypes];
    if (values.regularity.trim() && !regParts.includes(values.regularity.trim())) {
      regParts.push(values.regularity.trim());
    }
    payload.regularityTypes = values.regularityTypes.length > 0 ? values.regularityTypes : undefined;
    payload.regularity = regParts.join(' – ') || undefined;
  }

  if (show('availabilityTime')) {
    const cleanMatrix: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(values.availabilityMatrix)) {
      if (v) cleanMatrix[k] = true;
    }
    payload.availabilityMatrix = Object.keys(cleanMatrix).length > 0 ? cleanMatrix : undefined;
    payload.availabilityTime = summarizeAvailabilityMatrix(cleanMatrix, values.availabilityTime) || undefined;
  }

  if (show('availabilitySchedule')) {
    payload.availabilityDuration = values.availabilityDuration.length > 0 ? values.availabilityDuration : undefined;
    payload.availabilitySchedule =
      values.availabilityDuration.length > 0
        ? values.availabilityDuration.join(', ')
        : values.availabilitySchedule.trim() || undefined;
  }

  if (show('dobroklubMemberInterest')) {
    payload.dobroklubMemberInterest = values.dobroklubMemberInterest;
    payload.dobroklubComment = values.dobroklubComment.trim() || undefined;
  }

  if (show('notes')) payload.notes = values.notes.trim();

  if (show('clientInterviewStatus')) {
    const interviewSummary = summarizeClientInterview(values.clientInterview);
    if (interviewSummary) {
      payload.clientInterview = values.clientInterview;
      payload.clientInterviewStatus = interviewSummary;
    }
  }

  return payload;
}

interface RoleProfileFieldsProps {
  roles: ContactRole[];
  values: ProfileFormValues;
  onChange: <K extends keyof ProfileFormValues>(key: K, value: ProfileFormValues[K]) => void;
  mode: 'questionnaire' | 'profile' | 'coordinator';
}

/**
 * Jednotná komponenta pro dotazník (/dotaznik), osobní profil (/profil/[id]) i kartu v databázi (ContactModal).
 * Přesně odpovídá oficiálním PDF registračním kartám Letokruhu vč. zaškrtávacích tabulek a Vstupního rozhovoru.
 */
export default function RoleProfileFields({
  roles,
  values,
  onChange,
  mode,
}: RoleProfileFieldsProps) {
  const show = (key: string) => isFieldEnabledForRoles(key, roles);
  const canonicalRoles = roles.length > 0 ? roles.map(normalizeCanonicalRole) : ['zajemce'];
  const isVolunteer = canonicalRoles.some(
    r => r === 'zajemce' || r === 'aktivni_dobrovolnik' || r === 'neaktivni_dobrovolnik'
  );
  const isClient = canonicalRoles.includes('prijimajici_osoba');
  const isOrgLike = show('orgName');
  const computedAge = calculateAge(values.birthDate);

  const inputClasses =
    'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none text-gray-900 bg-white placeholder:text-gray-400 font-medium transition shadow-2xs';

  const hasDetailSection =
    show('education') ||
    show('profession') ||
    show('interests') ||
    show('motivationVolunteering') ||
    show('reasonNeedsVolunteer') ||
    show('genderPreference') ||
    show('heardAboutUs') ||
    show('volunteeredBefore') ||
    show('limitations') ||
    show('recommendations') ||
    show('interestArea') ||
    show('regularity') ||
    show('availabilityTime') ||
    show('availabilitySchedule') ||
    show('notes');

  const toggleInterestArea = (area: string) => {
    const next = { ...values.interestAreaDetails };
    if (area in next) {
      delete next[area];
    } else {
      next[area] = '';
    }
    onChange('interestAreaDetails', next);
  };

  const updateInterestAreaDetail = (area: string, detail: string) => {
    onChange('interestAreaDetails', {
      ...values.interestAreaDetails,
      [area]: detail,
    });
  };

  const toggleRegularity = (item: string) => {
    const exists = values.regularityTypes.includes(item);
    const next = exists
      ? values.regularityTypes.filter(x => x !== item)
      : [...values.regularityTypes, item];
    onChange('regularityTypes', next);
  };

  const toggleScheduleCell = (day: string, time: string) => {
    const key = `${day}|${time}`;
    const next = { ...values.availabilityMatrix };
    if (next[key]) {
      delete next[key];
    } else {
      next[key] = true;
    }
    onChange('availabilityMatrix', next);
  };

  const toggleDuration = (dur: string) => {
    const exists = values.availabilityDuration.includes(dur);
    const next = exists
      ? values.availabilityDuration.filter(x => x !== dur)
      : [...values.availabilityDuration, dur];
    onChange('availabilityDuration', next);
  };

  const updateInterview = <K extends keyof ClientInterviewData>(field: K, val: ClientInterviewData[K]) => {
    onChange('clientInterview', {
      ...values.clientInterview,
      [field]: val,
    });
  };

  const toggleInterviewRadio = (
    field: 'contactSatisfaction' | 'lonelinessFrequency' | 'partOfEvents' | 'someoneCaresFrequency',
    option: string
  ) => {
    // PDF: "Označte jednu odpověď. Otázku lze přeskočit." (opětovným kliknutím lze zrušit)
    const current = values.clientInterview[field];
    updateInterview(field, current === option ? undefined : option);
  };

  const toggleInterviewGoal = (goal: string) => {
    const current = values.clientInterview.desiredGoals || [];
    const next = current.includes(goal) ? current.filter(g => g !== goal) : [...current, goal];
    updateInterview('desiredGoals', next);
  };

  const interestCategories = isVolunteer
    ? VOLUNTEER_INTEREST_AREAS
    : isClient
    ? CLIENT_ACTIVITY_OPTIONS
    : ORG_INTEREST_OPTIONS;

  return (
    <div className="space-y-6 text-xs">
      {/* 1. Základní a kontaktní údaje */}
      <div className="space-y-4">
        <h3 className="font-bold text-xs text-[#43382d]">Základní a kontaktní údaje</h3>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {show('orgName') && (
            <div className="sm:col-span-12 flex flex-col justify-end">
              <label className="block font-semibold text-gray-700 mb-1">
                Název (organizace / firmy / média){' '}
                {mode === 'questionnaire' && <span className="text-red-500">*</span>}
              </label>
              <input
                type="text"
                required={mode === 'questionnaire'}
                value={values.orgName}
                onChange={e => onChange('orgName', e.target.value)}
                placeholder="Např. Domov pro seniory / Název redakce / Firma"
                className={inputClasses}
              />
            </div>
          )}

          <div className="sm:col-span-2 flex flex-col justify-end">
            <label className="block font-semibold text-gray-700 mb-1">Titul</label>
            <input
              type="text"
              value={values.titleBefore}
              onChange={e => onChange('titleBefore', e.target.value)}
              placeholder="Mgr."
              className={inputClasses}
            />
          </div>

          <div className="sm:col-span-5 flex flex-col justify-end">
            <label className="block font-semibold text-gray-700 mb-1">
              {isOrgLike ? 'Kontaktní osoba – jméno' : 'Jméno'} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={values.firstName}
              onChange={e => onChange('firstName', e.target.value)}
              placeholder="Alena"
              className={inputClasses}
            />
          </div>

          <div className="sm:col-span-5 flex flex-col justify-end">
            <label className="block font-semibold text-gray-700 mb-1">
              {isOrgLike ? 'Kontaktní osoba – příjmení' : 'Příjmení'}{' '}
              {mode !== 'coordinator' && <span className="text-red-500">*</span>}
            </label>
            <input
              type="text"
              required={mode !== 'coordinator'}
              value={values.lastName}
              onChange={e => onChange('lastName', e.target.value)}
              placeholder="Kovářová"
              className={inputClasses}
            />
          </div>

          {/* Datum narození, Věk (auto), Rodné číslo */}
          {show('birthDate') && (
            <div className={`${show('age') ? 'sm:col-span-4' : 'sm:col-span-6'} flex flex-col justify-end`}>
              <label className="block font-semibold text-gray-700 mb-1">Datum narození</label>
              <input
                type="text"
                value={values.birthDate}
                onChange={e => onChange('birthDate', e.target.value)}
                placeholder="14.5.1998 nebo 1998-05-14"
                className={inputClasses}
              />
            </div>
          )}

          {show('age') && (
            <div className="sm:col-span-4 flex flex-col justify-end">
              <label className="block font-semibold text-gray-700 mb-1">
                Věk <span className="text-[10px] text-emerald-600 font-bold">(spočítá se automaticky)</span>
              </label>
              <input
                type="text"
                disabled
                value={computedAge !== undefined ? `${computedAge} let` : 'Zadejte datum narození'}
                className="w-full px-3 py-2 bg-gray-50 font-bold text-gray-700 border border-gray-200 rounded-lg"
              />
            </div>
          )}

          {show('rc') && (
            <div className={`${show('age') ? 'sm:col-span-4' : 'sm:col-span-6'} flex flex-col justify-end`}>
              <label className="block font-semibold text-gray-700 mb-1">Rodné číslo (RČ)</label>
              <input
                type="text"
                value={values.rc}
                onChange={e => onChange('rc', e.target.value)}
                placeholder="985514/1234"
                className={inputClasses}
              />
            </div>
          )}

          {/* Telefon & E-mail */}
          {show('phone') && (
            <div className="sm:col-span-6 flex flex-col justify-end">
              <label className="block font-semibold text-gray-700 mb-1">Telefon</label>
              <input
                type="text"
                value={values.phone}
                onChange={e => onChange('phone', e.target.value)}
                placeholder="+420 777 123 456"
                className={inputClasses}
              />
            </div>
          )}

          {show('email') && (
            <div className="sm:col-span-6 flex flex-col justify-end">
              <label className="block font-semibold text-gray-700 mb-1">
                {mode === 'questionnaire' ? 'E-mail (přihlašovací jméno do profilu)' : 'E-mail'}{' '}
                {mode === 'questionnaire' && <span className="text-red-500">*</span>}
              </label>
              <input
                type="email"
                required={mode === 'questionnaire'}
                value={values.email}
                onChange={e => onChange('email', e.target.value)}
                placeholder="alena@seznam.cz"
                className={inputClasses}
              />
            </div>
          )}

          {/* Adresa: Ulice, Město, PSČ */}
          {show('street') && (
            <div className="sm:col-span-6 flex flex-col justify-end">
              <label className="block font-semibold text-gray-700 mb-1">Ulice a č.p. (adresa)</label>
              <input
                type="text"
                value={values.street}
                onChange={e => onChange('street', e.target.value)}
                placeholder="Bělohorská 120"
                className={inputClasses}
              />
            </div>
          )}

          {show('city') && (
            <div className="sm:col-span-4 flex flex-col justify-end">
              <label className="block font-semibold text-gray-700 mb-1">Město</label>
              <input
                type="text"
                value={values.city}
                onChange={e => onChange('city', e.target.value)}
                placeholder="Praha 6"
                className={inputClasses}
              />
            </div>
          )}

          {show('zip') && (
            <div className="sm:col-span-2 flex flex-col justify-end">
              <label className="block font-semibold text-gray-700 mb-1">PSČ</label>
              <input
                type="text"
                value={values.zip}
                onChange={e => onChange('zip', e.target.value)}
                placeholder="160 00"
                className={inputClasses}
              />
            </div>
          )}

          {/* Pobočka M/B */}
          {show('mb') && (
            <div className="sm:col-span-6 flex flex-col justify-end">
              <label className="block font-semibold text-gray-700 mb-1">Pobočka Letokruhu (M/B)</label>
              <select
                value={values.mb}
                onChange={e => onChange('mb', e.target.value)}
                className={inputClasses}
              >
                <option value="">— Vyberte pobočku —</option>
                <option value="Bořislavka">Bořislavka (B)</option>
                <option value="Michelská">Michelská (M)</option>
              </select>
            </div>
          )}

          {/* Web (www) */}
          {show('website') && (
            <div className="sm:col-span-6 flex flex-col justify-end">
              <label className="block font-semibold text-gray-700 mb-1">Web (www)</label>
              <input
                type="text"
                value={values.website}
                onChange={e => onChange('website', e.target.value)}
                placeholder="https://..."
                className={inputClasses}
              />
            </div>
          )}

          {/* Další kontaktní osoba */}
          {show('secondaryContact') && (
            <div className="sm:col-span-12 flex flex-col justify-end">
              <label className="block font-semibold text-gray-700 mb-1">
                Příp. další kontaktní osoba (jméno, telefon, e-mail)
              </label>
              <input
                type="text"
                value={values.secondaryContact}
                onChange={e => onChange('secondaryContact', e.target.value)}
                placeholder="Např. dcera Jana Nováková, +420 602 111 222, jana@email.cz"
                className={inputClasses}
              />
            </div>
          )}
        </div>
      </div>

      {/* 2. Podrobnější dotazníková pole (přesně podle PDF registračních karet) */}
      {hasDetailSection && (
        <div className="space-y-5 pt-4 border-t border-gray-100">
          <h3 className="font-bold text-xs text-[#43382d]">Podrobnější údaje z registrační karty</h3>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            {/* Vzdělání: ZŠ - SŠ - VŠ + obor */}
            {show('education') && (
              <div className="sm:col-span-12 grid grid-cols-1 sm:grid-cols-12 gap-3 bg-[#faf6f2]/70 p-3.5 rounded-xl border border-[#eaddd3]">
                <div className="sm:col-span-5 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-700 mb-1.5">
                    Vzdělání (nejvyšší ukončené)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {EDUCATION_LEVELS.map(lvl => {
                      const active = values.education === lvl;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => onChange('education', active ? '' : lvl)}
                          className={`px-3.5 py-2 rounded-lg font-bold text-xs border transition flex items-center gap-1.5 ${
                            active
                              ? 'bg-[#cb2f1d] text-white border-[#cb2f1d] shadow-2xs'
                              : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                          <span>{lvl}</span>
                        </button>
                      );
                    })}
                    {values.education && !EDUCATION_LEVELS.includes(values.education as any) && (
                      <span className="px-2.5 py-2 rounded-lg bg-amber-100 text-amber-900 font-semibold text-xs border border-amber-300">
                        {values.education}
                      </span>
                    )}
                  </div>
                </div>
                <div className="sm:col-span-7 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-700 mb-1">Obor vzdělání</label>
                  <input
                    type="text"
                    value={values.educationField}
                    onChange={e => onChange('educationField', e.target.value)}
                    placeholder="Např. pedagogika, ekonomie, zdravotnictví..."
                    className={inputClasses}
                  />
                </div>
              </div>
            )}

            {show('profession') && (
              <div className="sm:col-span-6 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">Profese</label>
                <input
                  type="text"
                  value={values.profession}
                  onChange={e => onChange('profession', e.target.value)}
                  placeholder="Student / Účetní / Učitelka v důchodu..."
                  className={inputClasses}
                />
              </div>
            )}

            {show('interests') && (
              <div className="sm:col-span-6 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Zájmy <span className="text-gray-400 font-normal">(např. pečete rádi, historie, četba, hudba…)</span>
                </label>
                <input
                  type="text"
                  value={values.interests}
                  onChange={e => onChange('interests', e.target.value)}
                  placeholder="Četba, procházky, pečení, historie, deskové hry..."
                  className={inputClasses}
                />
              </div>
            )}

            {/* Motivace dobrovolníka */}
            {show('motivationVolunteering') && (
              <div className="sm:col-span-12 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Proč chcete vykonávat dobrovolnickou činnost?
                </label>
                <textarea
                  rows={2}
                  value={values.motivationVolunteering}
                  onChange={e => onChange('motivationVolunteering', e.target.value)}
                  placeholder="Co vás k dobrovolnictví vede a komu byste chtěl/a pomáhat..."
                  className={inputClasses}
                />
              </div>
            )}

            {/* Důvod osoby přijímající / organizace */}
            {show('reasonNeedsVolunteer') && (
              <div className="sm:col-span-12 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  {isClient ? 'Z jakého důvodu chci dobrovolníka?' : 'Důvod – proč chcete dobrovolníka / spolupráci'}
                </label>
                <textarea
                  rows={2}
                  value={values.reasonNeedsVolunteer}
                  onChange={e => onChange('reasonNeedsVolunteer', e.target.value)}
                  placeholder="Doprovod na procházky, popovídání, předčítání, aktivizace..."
                  className={inputClasses}
                />
              </div>
            )}

            {/* Preference pohlaví (+ Věk dobrovolníka u osoby přijímající) */}
            {show('genderPreference') && (
              <div className="sm:col-span-12 grid grid-cols-1 sm:grid-cols-12 gap-3 bg-[#faf6f2]/70 p-3.5 rounded-xl border border-[#eaddd3]">
                <div className={`${isClient ? 'sm:col-span-7' : 'sm:col-span-12'} flex flex-col justify-end`}>
                  <label className="block font-semibold text-gray-700 mb-1.5">
                    Preferuji (pohlaví)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['Žena', 'Muž', 'Je mi to jedno'].map(opt => {
                      const active = values.genderPreference.toLowerCase() === opt.toLowerCase();
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => onChange('genderPreference', active ? '' : opt)}
                          className={`px-3.5 py-2 rounded-lg font-bold text-xs border transition flex items-center gap-1.5 ${
                            active
                              ? 'bg-[#cb2f1d] text-white border-[#cb2f1d] shadow-2xs'
                              : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                {isClient && (
                  <div className="sm:col-span-5 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">
                      Preferovaný věk dobrovolníka
                    </label>
                    <input
                      type="text"
                      value={values.preferredVolunteerAge}
                      onChange={e => onChange('preferredVolunteerAge', e.target.value)}
                      placeholder="Např. 30–50 let / nezáleží"
                      className={inputClasses}
                    />
                  </div>
                )}
              </div>
            )}

            {show('heardAboutUs') && (
              <div className="sm:col-span-6 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Jak jste se o možnosti dobrovolnictví / o nás dozvěděl/a?
                </label>
                <input
                  type="text"
                  value={values.heardAboutUs}
                  onChange={e => onChange('heardAboutUs', e.target.value)}
                  placeholder="Web, sociální sítě, od známých, leták..."
                  className={inputClasses}
                />
              </div>
            )}

            {show('volunteeredBefore') && (
              <div className="sm:col-span-6 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Vykonával/a jste někdy dobrovolnickou činnost? (pokud ano, čím jste se zabýval/a)
                </label>
                <input
                  type="text"
                  value={values.volunteeredBefore}
                  onChange={e => onChange('volunteeredBefore', e.target.value)}
                  placeholder="Ne / Ano – např. doučování dětí, návštěvy seniorů..."
                  className={inputClasses}
                />
              </div>
            )}

            {show('limitations') && (
              <div className="sm:col-span-12 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  {isClient
                    ? 'Mám zdravotní nebo jiné omezení?'
                    : 'Máte nějaké omezení Vaší dobrovolnické činnosti (dopravou, umístěním pracoviště, zdravotními důvody…)?'}
                </label>
                <textarea
                  rows={2}
                  value={values.limitations}
                  onChange={e => onChange('limitations', e.target.value)}
                  placeholder="Žádné / hůře slyší / alergie na zvířata / dostupnost MHD..."
                  className={inputClasses}
                />
              </div>
            )}

            {show('recommendations') && (
              <div className="sm:col-span-12 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Máte doporučení pro dobrovolnickou činnost (jaké)?
                </label>
                <input
                  type="text"
                  value={values.recommendations}
                  onChange={e => onChange('recommendations', e.target.value)}
                  placeholder="Ne / Ano – od koho nebo jaké reference"
                  className={inputClasses}
                />
              </div>
            )}

            {/* OBLASTI ZÁJMU – zaškrtávací kategorie přesně podle PDF str. 2 */}
            {show('interestArea') && (
              <div className="sm:col-span-12 space-y-2.5 bg-[#faf6f2]/70 p-4 rounded-xl border border-[#eaddd3]">
                <div>
                  <label className="block font-bold text-[#43382d] text-xs">
                    {isVolunteer
                      ? 'Oblasti zájmu pro dobrovolnickou činnost (zaškrtněte a popř. detailně popište):'
                      : isClient
                      ? 'Jaké činnosti bych s dobrovolníkem uvítal/a?'
                      : 'Oblast zájmu / spolupráce:'}
                  </label>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Můžete zaškrtnout více možností. U každé vybrané oblasti můžete dopsat bližší upřesnění.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {interestCategories.map(area => {
                    const isChecked = area in values.interestAreaDetails;
                    return (
                      <div
                        key={area}
                        className={`rounded-lg border p-2.5 transition ${
                          isChecked
                            ? 'bg-white border-[#cb2f1d] shadow-2xs'
                            : 'bg-white/70 border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleInterestArea(area)}
                            className="w-4 h-4 text-[#cb2f1d] rounded accent-[#cb2f1d]"
                          />
                          <span className={`font-semibold ${isChecked ? 'text-[#cb2f1d]' : 'text-gray-800'}`}>
                            {area}
                          </span>
                        </label>
                        {isChecked && (
                          <input
                            type="text"
                            value={values.interestAreaDetails[area] || ''}
                            onChange={e => updateInterestAreaDetail(area, e.target.value)}
                            placeholder="Detailnější popis / upřesnění (volitelné)..."
                            className="mt-2 w-full px-2.5 py-1.5 text-[11px] border border-gray-200 rounded-md focus:ring-2 focus:ring-[#cb2f1d]/30 outline-none text-gray-900 bg-gray-50/70"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Pokud má existující kontakt starší volný text bez zaškrtátek, zachováme ho */}
                {Object.keys(values.interestAreaDetails).length === 0 && values.interestArea && (
                  <div className="pt-1">
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                      Původní poznámka k oblasti zájmu:
                    </label>
                    <input
                      type="text"
                      value={values.interestArea}
                      onChange={e => onChange('interestArea', e.target.value)}
                      className={inputClasses}
                    />
                  </div>
                )}
              </div>
            )}

            {/* PRAVIDELNOST – zaškrtávací možnosti podle PDF str. 2 */}
            {show('regularity') && (
              <div className="sm:col-span-12 space-y-2.5 bg-[#faf6f2]/70 p-4 rounded-xl border border-[#eaddd3]">
                <label className="block font-bold text-[#43382d] text-xs">
                  {isClient
                    ? 'Jakou máte časovou představu o návštěvách dobrovolníka? Pravidelně?'
                    : 'Kdy a jak často se můžete věnovat dobrovolnické činnosti (zaškrtněte, popř. specifikujte):'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {REGULARITY_CHECKBOX_OPTIONS.map(opt => {
                    const checked = values.regularityTypes.includes(opt.id);
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition select-none ${
                          checked
                            ? 'bg-white border-[#cb2f1d] shadow-2xs'
                            : 'bg-white/70 border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRegularity(opt.id)}
                          className="w-4 h-4 mt-0.5 text-[#cb2f1d] rounded accent-[#cb2f1d]"
                        />
                        <div>
                          <span className={`font-bold block ${checked ? 'text-[#cb2f1d]' : 'text-gray-800'}`}>
                            {opt.label}
                          </span>
                          {opt.hint && <span className="text-[11px] text-gray-500">{opt.hint}</span>}
                        </div>
                      </label>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={values.regularity}
                  onChange={e => onChange('regularity', e.target.value)}
                  placeholder="Případné upřesnění frekvence (např. 1× týdně, 1× za 14 dní)..."
                  className={inputClasses}
                />
              </div>
            )}

            {/* TABULKA KDY MÁTE ČAS (4×8 zaškrtávací mřížka z PDF!) */}
            {show('availabilityTime') && (
              <div className="sm:col-span-12 space-y-2.5 bg-[#faf6f2]/70 p-4 rounded-xl border border-[#eaddd3]">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <label className="font-bold text-[#43382d] text-xs flex items-center gap-1.5">
                    <CalendarClock className="w-4 h-4 text-[#cb2f1d]" />
                    {isClient ? 'Kdy se vám návštěvy hodí? (zaškrtněte)' : 'Kdy máte čas pro dobrovolnou činnost? (zaškrtněte)'}
                  </label>
                  <span className="text-[11px] text-gray-500">
                    Vybráno: <strong>{Object.values(values.availabilityMatrix).filter(Boolean).length}</strong> políček
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
                  <table className="w-full text-center border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-[#faf6f2] border-b border-gray-200 text-[#43382d]">
                        <th className="py-2 px-2.5 text-left font-bold border-r border-gray-200">Denní doba</th>
                        {SCHEDULE_DAYS.map(day => (
                          <th key={day} className="py-2 px-1.5 font-bold whitespace-nowrap">
                            {day}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {SCHEDULE_TIMES.map(time => (
                        <tr key={time} className="hover:bg-[#faf6f2]/40">
                          <td className="py-2 px-2.5 text-left font-bold text-gray-800 border-r border-gray-200 whitespace-nowrap">
                            {time}
                          </td>
                          {SCHEDULE_DAYS.map(day => {
                            const cellKey = `${day}|${time}`;
                            const checked = Boolean(values.availabilityMatrix[cellKey]);
                            return (
                              <td key={day} className="py-1.5 px-1">
                                <button
                                  type="button"
                                  onClick={() => toggleScheduleCell(day, time)}
                                  aria-label={`${day} ${time}`}
                                  aria-pressed={checked}
                                  className={`w-7 h-7 rounded-md border inline-flex items-center justify-center transition ${
                                    checked
                                      ? 'bg-[#cb2f1d] border-[#cb2f1d] text-white shadow-2xs'
                                      : 'bg-white border-gray-300 text-transparent hover:border-[#cb2f1d]/60'
                                  }`}
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {Object.keys(values.availabilityMatrix).length === 0 && values.availabilityTime && (
                  <p className="text-[11px] text-gray-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
                    <strong>Původně zapsáno:</strong> {values.availabilityTime}
                  </p>
                )}
              </div>
            )}

            {/* ČASOVÉ MOŽNOSTI / ČASOVÝ ROZSAH (4 přesné možnosti z PDF) */}
            {show('availabilitySchedule') && (
              <div className="sm:col-span-12 space-y-2 bg-[#faf6f2]/70 p-4 rounded-xl border border-[#eaddd3]">
                <label className="block font-bold text-[#43382d] text-xs">
                  {isClient ? 'Časový rozsah návštěvy:' : 'Časové možnosti (délka jedné návštěvy):'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DURATION_OPTIONS.map(dur => {
                    const checked = values.availabilityDuration.includes(dur);
                    return (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => toggleDuration(dur)}
                        className={`px-3 py-2.5 rounded-lg border font-bold text-xs transition flex items-center justify-center gap-1.5 ${
                          checked
                            ? 'bg-[#cb2f1d] text-white border-[#cb2f1d] shadow-2xs'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                        <span>{dur}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Poznámka */}
            {show('notes') && (
              <div className="sm:col-span-12 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">Poznámka – upřesnění atd.</label>
                <textarea
                  rows={2}
                  value={values.notes}
                  onChange={e => onChange('notes', e.target.value)}
                  placeholder="Cokoliv dalšího, co by koordinátor měl vědět..."
                  className={inputClasses}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. DobroKlub (s možností ano / ne + komentář přesně podle PDF str. 3) & Newsletter */}
      {(show('dobroklubMemberInterest') || show('newsletter')) && (
        <div className="space-y-4 pt-4 border-t border-gray-100">
          {show('dobroklubMemberInterest') && (
            <div className="bg-[#faf6f2]/70 p-4 rounded-xl border border-[#eaddd3] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-xs text-[#43382d]">
                    Měl/a byste zájem o členství v DobroKlubu?
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Pravidelně se potkávat i s dalšími dobrovolníky, účastnit se přednášek, besed či výletů.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onChange('dobroklubMemberInterest', true)}
                    className={`px-4 py-2 rounded-lg font-bold text-xs border transition ${
                      values.dobroklubMemberInterest
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    Ano
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange('dobroklubMemberInterest', false)}
                    className={`px-4 py-2 rounded-lg font-bold text-xs border transition ${
                      !values.dobroklubMemberInterest
                        ? 'bg-[#43382d] text-white border-[#43382d]'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    Ne
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={values.dobroklubComment}
                onChange={e => onChange('dobroklubComment', e.target.value)}
                placeholder="Příp. komentář k DobroKlubu..."
                className={inputClasses}
              />
            </div>
          )}

          {show('newsletter') && (
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-gray-700">
              <input
                type="checkbox"
                checked={values.newsletter}
                onChange={e => onChange('newsletter', e.target.checked)}
                className="w-4 h-4 text-[#cb2f1d] rounded accent-[#cb2f1d]"
              />
              <span>Mám zájem o zasílání newsletteru Letokruhu (ano / ne)</span>
            </label>
          )}
        </div>
      )}

      {/* 4. VSTUPNÍ ROZHOVOR – přesně podle str. 3 PDF Registrační karty osoby přijímající */}
      {show('clientInterviewStatus') && (
        <div className="space-y-4 pt-5 border-t-2 border-[#eaddd3]">
          <div className="flex items-start justify-between flex-wrap gap-2">
            <div>
              <h3 className="font-bold text-sm text-[#43382d] flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-[#cb2f1d]" />
                Vstupní rozhovor (Osoba přijímající)
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5">
                U otázek 1 až 3 myslíme poslední dva týdny. Označte jednu odpověď. Otázku lze přeskočit.
              </p>
            </div>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
              Volitelné / lze doplnit s koordinátorem
            </span>
          </div>

          <div className="space-y-4 bg-[#faf6f2]/70 p-4 rounded-xl border border-[#eaddd3]">
            {/* Otázka 1 */}
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-800">
                1. Jak jste spokojen/a s tím, kolik máte kontaktu s druhými lidmi?
              </label>
              <div className="flex flex-wrap gap-2">
                {INTERVIEW_Q1_OPTIONS.map(opt => {
                  const active = values.clientInterview.contactSatisfaction === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleInterviewRadio('contactSatisfaction', opt)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#cb2f1d] text-white border-[#cb2f1d]'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Otázka 2 */}
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-800">
                2. Jak často se cítíte osaměle?
              </label>
              <div className="flex flex-wrap gap-2">
                {INTERVIEW_Q2_OPTIONS.map(opt => {
                  const active = values.clientInterview.lonelinessFrequency === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleInterviewRadio('lonelinessFrequency', opt)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#cb2f1d] text-white border-[#cb2f1d]'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Otázka 3 */}
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-800">
                3. Nakolik se cítíte být součástí dění kolem sebe?
              </label>
              <div className="flex flex-wrap gap-2">
                {INTERVIEW_Q3_OPTIONS.map(opt => {
                  const active = values.clientInterview.partOfEvents === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleInterviewRadio('partOfEvents', opt)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#cb2f1d] text-white border-[#cb2f1d]'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Doplňující otázka 3b */}
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-800">
                Jak často máte pocit, že na vás někdo myslí a zajímá se o vás?
              </label>
              <div className="flex flex-wrap gap-2">
                {INTERVIEW_Q3B_OPTIONS.map(opt => {
                  const active = values.clientInterview.someoneCaresFrequency === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleInterviewRadio('someoneCaresFrequency', opt)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#cb2f1d] text-white border-[#cb2f1d]'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Otázka 4 */}
            <div className="space-y-2 pt-2 border-t border-[#eaddd3]">
              <div>
                <label className="block font-bold text-gray-800">
                  4. Co byste si díky setkávání s dobrovolníkem přál/a?
                </label>
                <p className="text-[11px] text-gray-500">
                  Společně vybereme jeden cíl, může jít i o úplně obyčejnou věc. Můžeme jej upravit podle vašich přání a možností.
                </p>
              </div>
              <div className="space-y-2">
                {INTERVIEW_Q4_GOALS.map(goal => {
                  const checked = (values.clientInterview.desiredGoals || []).includes(goal.id);
                  return (
                    <label
                      key={goal.id}
                      className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition select-none ${
                        checked
                          ? 'bg-white border-[#cb2f1d] shadow-2xs'
                          : 'bg-white/70 border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleInterviewGoal(goal.id)}
                        className="w-4 h-4 mt-0.5 text-[#cb2f1d] rounded accent-[#cb2f1d]"
                      />
                      <div>
                        <span className={`font-bold block ${checked ? 'text-[#cb2f1d]' : 'text-gray-800'}`}>
                          {goal.id}
                        </span>
                        <span className="text-[11px] text-gray-500">{goal.example}</span>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="pt-1">
                <label className="block font-semibold text-gray-700 mb-1">
                  Mám jiný konkrétní cíl (vlastními slovy)
                </label>
                <textarea
                  rows={2}
                  value={values.clientInterview.customGoal || ''}
                  onChange={e => updateInterview('customGoal', e.target.value)}
                  placeholder="Vlastní cíl či přání..."
                  className={inputClasses}
                />
              </div>

              {mode === 'coordinator' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Datum rozhovoru</label>
                    <input
                      type="text"
                      value={values.clientInterview.interviewDate || ''}
                      onChange={e => updateInterview('interviewDate', e.target.value)}
                      placeholder="Např. 9. 12. 2026"
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Vyplnil/a</label>
                    <input
                      type="text"
                      value={values.clientInterview.filledBy || ''}
                      onChange={e => updateInterview('filledBy', e.target.value)}
                      placeholder="Jméno koordinátora"
                      className={inputClasses}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
