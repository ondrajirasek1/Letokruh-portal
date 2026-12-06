"use client";

import React from 'react';
import { Contact, ContactRole } from '@/lib/types';
import { calculateAge, isFieldEnabledForRoles } from '@/lib/roleSchema';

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
  profession: string;
  interests: string;
  motivationVolunteering: string;
  reasonNeedsVolunteer: string;
  genderPreference: string;
  heardAboutUs: string;
  volunteeredBefore: string;
  limitations: string;
  recommendations: string;
  interestArea: string;
  regularity: string;
  availabilityTime: string;
  availabilitySchedule: string;
  dobroklubMemberInterest: boolean;
  notes: string;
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
    profession: '',
    interests: '',
    motivationVolunteering: '',
    reasonNeedsVolunteer: '',
    genderPreference: '',
    heardAboutUs: '',
    volunteeredBefore: 'ještě ne',
    limitations: '',
    recommendations: '',
    interestArea: '',
    regularity: '',
    availabilityTime: '',
    availabilitySchedule: '',
    dobroklubMemberInterest: false,
    notes: '',
  };
}

export function contactToProfileValues(contact: Contact): ProfileFormValues {
  return {
    mb: contact.mb || '',
    titleBefore: contact.titleBefore || '',
    firstName: contact.firstName || '',
    lastName: contact.lastName || '',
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
    education: contact.education || '',
    profession: contact.profession || '',
    interests: contact.interests || '',
    motivationVolunteering: contact.motivationVolunteering || '',
    reasonNeedsVolunteer: contact.reasonNeedsVolunteer || '',
    genderPreference: contact.genderPreference || '',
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
    regularity: contact.regularity || '',
    availabilityTime: contact.availabilityTime || '',
    availabilitySchedule: contact.availabilitySchedule || '',
    dobroklubMemberInterest: Boolean(contact.dobroklubMemberInterest),
    notes: contact.notes || '',
  };
}

/**
 * Vrátí jen ta pole kontaktu, která skutečně patří zvoleným rolím (podle matrice).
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
  if (show('education')) payload.education = values.education.trim() || undefined;
  if (show('profession')) payload.profession = values.profession.trim() || undefined;
  if (show('interests')) payload.interests = values.interests.trim() || undefined;
  if (show('motivationVolunteering')) payload.motivationVolunteering = values.motivationVolunteering.trim() || undefined;
  if (show('reasonNeedsVolunteer')) payload.reasonNeedsVolunteer = values.reasonNeedsVolunteer.trim() || undefined;
  if (show('genderPreference')) payload.genderPreference = values.genderPreference.trim() || undefined;
  if (show('heardAboutUs')) payload.heardAboutUs = values.heardAboutUs.trim() || undefined;
  if (show('volunteeredBefore')) payload.volunteeredBefore = values.volunteeredBefore.trim() || undefined;
  if (show('limitations')) payload.limitations = values.limitations.trim() || undefined;
  if (show('recommendations')) payload.recommendations = values.recommendations.trim() || undefined;
  if (show('interestArea')) payload.interestArea = values.interestArea.trim() || undefined;
  if (show('regularity')) payload.regularity = values.regularity.trim() || undefined;
  if (show('availabilityTime')) payload.availabilityTime = values.availabilityTime.trim() || undefined;
  if (show('availabilitySchedule')) payload.availabilitySchedule = values.availabilitySchedule.trim() || undefined;
  if (show('dobroklubMemberInterest')) payload.dobroklubMemberInterest = values.dobroklubMemberInterest;
  if (show('notes')) payload.notes = values.notes.trim();

  return payload;
}

const EDUCATION_OPTIONS = [
  'Základní',
  'Střední odborné (vyučen/a)',
  'Střední s maturitou',
  'Vyšší odborné (VOŠ)',
  'Vysokoškolské',
];

const INTEREST_AREA_OPTIONS = [
  'Senioři – individuální návštěvy doma',
  'Senioři – domovy pro seniory / nemocnice',
  'Děti a mládež',
  'Doprovody na procházky a k lékaři',
  'Kulturní a komunitní akce',
  'Administrativa / organizační pomoc',
  'Finanční / materiální podpora a partnerství',
  'Média a propagace',
  'Jiné / dle domluvy',
];

const AVAILABILITY_SCHEDULE_OPTIONS = [
  'Dopoledne (všední dny)',
  'Odpoledne (všední dny)',
  'Podvečer / večer',
  'Víkendy',
  'Flexibilně dle domluvy',
];

const GENDER_PREFERENCE_OPTIONS = [
  'Je mi to jedno',
  'Žena',
  'Muž',
];

const REGULARITY_OPTIONS = [
  'Pravidelně',
  'Jednorázově',
  'Podle domluvy',
];

const VOLUNTEERED_BEFORE_OPTIONS = [
  'ještě ne',
  'ano, již jsem dobrovolničil/a',
];

function SelectWithFallback({
  value,
  onChange,
  options,
  placeholder,
  className,
}: {
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder: string;
  className: string;
}) {
  const hasCustom = Boolean(value && !options.includes(value));
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className={className}
    >
      <option value="">{placeholder}</option>
      {hasCustom && <option value={value}>{value}</option>}
      {options.map(opt => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}

interface RoleProfileFieldsProps {
  roles: ContactRole[];
  values: ProfileFormValues;
  onChange: <K extends keyof ProfileFormValues>(key: K, value: ProfileFormValues[K]) => void;
  mode: 'questionnaire' | 'profile';
}

/**
 * Jednotná komponenta pro dotazník (/dotaznik) i osobní profil (/profil/[id]).
 * Vykresluje PŘESNĚ ta žlutá políčka (a pobočku/věk), která má daná role povolená v matrici UNIFIED_FIELDS.
 */
export default function RoleProfileFields({
  roles,
  values,
  onChange,
  mode,
}: RoleProfileFieldsProps) {
  const show = (key: string) => isFieldEnabledForRoles(key, roles);
  const computedAge = calculateAge(values.birthDate);
  const isOrgLike = show('orgName');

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

  return (
    <div className="space-y-6 text-xs">
      {/* 1. Základní a kontaktní údaje */}
      <div className="space-y-4">
        <h3 className="font-bold text-xs text-[#43382d]">Základní a kontaktní údaje</h3>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {show('orgName') && (
            <div className="sm:col-span-12 flex flex-col justify-end">
              <label className="block font-semibold text-gray-700 mb-1">
                Název (organizace / firmy / média) {mode === 'questionnaire' && <span className="text-red-500">*</span>}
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
              {isOrgLike ? 'Kontaktní osoba – příjmení' : 'Příjmení'} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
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
              <label className="block font-semibold text-gray-700 mb-1">Ulice a č.p.</label>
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
                Další kontaktní osoba
              </label>
              <input
                type="text"
                value={values.secondaryContact}
                onChange={e => onChange('secondaryContact', e.target.value)}
                placeholder="Jméno, vztah / funkce a telefon (např. rodina, zástupce, pečovatel)"
                className={inputClasses}
              />
            </div>
          )}
        </div>
      </div>

      {/* 2. Podrobnější dotazníková pole (přesně podle matrice role) */}
      {hasDetailSection && (
        <div className="space-y-4 pt-4 border-t border-gray-100">
          <h3 className="font-bold text-xs text-[#43382d]">Podrobnější údaje pro koordinátory</h3>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            {show('education') && (
              <div className="sm:col-span-6 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Vzdělání (nejvyšší ukončené)
                </label>
                <SelectWithFallback
                  value={values.education}
                  onChange={v => onChange('education', v)}
                  options={EDUCATION_OPTIONS}
                  placeholder="— Vyberte vzdělání —"
                  className={inputClasses}
                />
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
              <div className="sm:col-span-12 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">Zájmy</label>
                <input
                  type="text"
                  value={values.interests}
                  onChange={e => onChange('interests', e.target.value)}
                  placeholder="Četba, procházky, hudba, deskové hry, cestování..."
                  className={inputClasses}
                />
              </div>
            )}

            {show('motivationVolunteering') && (
              <div className="sm:col-span-12 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Motivace – proč chcete dobrovolničit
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

            {show('reasonNeedsVolunteer') && (
              <div className="sm:col-span-12 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Důvod – proč chcete dobrovolníka / spolupráci
                </label>
                <textarea
                  rows={2}
                  value={values.reasonNeedsVolunteer}
                  onChange={e => onChange('reasonNeedsVolunteer', e.target.value)}
                  placeholder="Doprovod na procházky, popovídání, aktivizace, forma spolupráce..."
                  className={inputClasses}
                />
              </div>
            )}

            {show('genderPreference') && (
              <div className="sm:col-span-6 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Preference pohlaví (žena / muž)
                </label>
                <SelectWithFallback
                  value={values.genderPreference}
                  onChange={v => onChange('genderPreference', v)}
                  options={GENDER_PREFERENCE_OPTIONS}
                  placeholder="— Vyberte preferenci —"
                  className={inputClasses}
                />
              </div>
            )}

            {show('heardAboutUs') && (
              <div className="sm:col-span-6 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Jak jste se o nás dozvěděl/a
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
                  Dobrovolničil/a jste již dříve?
                </label>
                <SelectWithFallback
                  value={values.volunteeredBefore}
                  onChange={v => onChange('volunteeredBefore', v)}
                  options={VOLUNTEERED_BEFORE_OPTIONS}
                  placeholder="— Vyberte —"
                  className={inputClasses}
                />
              </div>
            )}

            {show('limitations') && (
              <div className="sm:col-span-6 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Omezení – jaké
                </label>
                <input
                  type="text"
                  value={values.limitations}
                  onChange={e => onChange('limitations', e.target.value)}
                  placeholder="Zdravotní, pohybová, alergie na zvířata, žádná..."
                  className={inputClasses}
                />
              </div>
            )}

            {show('recommendations') && (
              <div className="sm:col-span-12 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Doporučení (ano – jaké / ne)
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

            {show('interestArea') && (
              <div className="sm:col-span-6 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Oblast zájmu
                </label>
                <SelectWithFallback
                  value={values.interestArea}
                  onChange={v => onChange('interestArea', v)}
                  options={INTEREST_AREA_OPTIONS}
                  placeholder="— Vyberte oblast zájmu —"
                  className={inputClasses}
                />
              </div>
            )}

            {show('regularity') && (
              <div className="sm:col-span-6 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Pravidelnost (jednorázově / pravidelně)
                </label>
                <SelectWithFallback
                  value={values.regularity}
                  onChange={v => onChange('regularity', v)}
                  options={REGULARITY_OPTIONS}
                  placeholder="— Vyberte pravidelnost —"
                  className={inputClasses}
                />
              </div>
            )}

            {show('availabilityTime') && (
              <div className="sm:col-span-6 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Kdy (den a denní doba)
                </label>
                <input
                  type="text"
                  value={values.availabilityTime}
                  onChange={e => onChange('availabilityTime', e.target.value)}
                  placeholder="Např. úterý a čtvrtek odpoledne"
                  className={inputClasses}
                />
              </div>
            )}

            {show('availabilitySchedule') && (
              <div className="sm:col-span-6 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Časové možnosti
                </label>
                <SelectWithFallback
                  value={values.availabilitySchedule}
                  onChange={v => onChange('availabilitySchedule', v)}
                  options={AVAILABILITY_SCHEDULE_OPTIONS}
                  placeholder="— Vyberte časové možnosti —"
                  className={inputClasses}
                />
              </div>
            )}

            {show('notes') && (
              <div className="sm:col-span-12 flex flex-col justify-end">
                <label className="block font-semibold text-gray-700 mb-1">
                  Poznámka – upřesnění atd.
                </label>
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

      {/* 3. Souhlasy a zaškrtávátka podle role */}
      {(show('newsletter') || show('dobroklubMemberInterest')) && (
        <div className="flex flex-col sm:flex-row gap-4 pt-2 border-t border-gray-100">
          {show('newsletter') && (
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-gray-700">
              <input
                type="checkbox"
                checked={values.newsletter}
                onChange={e => onChange('newsletter', e.target.checked)}
                className="w-4 h-4 text-[#cb2f1d] rounded"
              />
              <span>Mám zájem o zasílání newsletteru Letokruhu (ano / ne)</span>
            </label>
          )}

          {show('dobroklubMemberInterest') && (
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-gray-700">
              <input
                type="checkbox"
                checked={values.dobroklubMemberInterest}
                onChange={e => onChange('dobroklubMemberInterest', e.target.checked)}
                className="w-4 h-4 text-[#cb2f1d] rounded"
              />
              <span>Zájem o členství v Dobroklubu (ano / ne)</span>
            </label>
          )}
        </div>
      )}
    </div>
  );
}
