"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { contactsService } from '@/lib/contactsService';
import { calculateAge, CanonicalRole } from '@/lib/roleSchema';
import {
  Heart,
  Users,
  Building2,
  Gift,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  User,
  Check,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';

type QuestionnaireRole = 'zajemce' | 'prijimajici_osoba' | 'organizace' | 'darce' | 'pratele_letokruhu';

interface RoleOption {
  id: QuestionnaireRole;
  title: string;
  badge: string;
  description: string;
  icon: any;
  color: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: 'zajemce',
    title: 'Chci se stát dobrovolníkem',
    badge: 'Zájemce o dobrovolnictví',
    description: 'Chcete věnovat svůj volný čas seniorům, dětem nebo komunitě.',
    icon: Heart,
    color: 'emerald'
  },
  {
    id: 'prijimajici_osoba',
    title: 'Hledám dobrovolníka pro sebe / seniora',
    badge: 'Osoba přijímající',
    description: 'Poptávám společníka na procházky, popovídání či doprovod k lékaři.',
    icon: Users,
    color: 'teal'
  },
  {
    id: 'organizace',
    title: 'Jsme organizace / domov pro seniory',
    badge: 'Organizace',
    description: 'Domov pro seniory, škola, spolek či zařízení hledající dobrovolníky.',
    icon: Building2,
    color: 'blue'
  },
  {
    id: 'darce',
    title: 'Chci podpořit Letokruh / partnerství',
    badge: 'Dárce / Partner',
    description: 'Finanční, materiální či firemní podpora našich dobrovolnických aktivit.',
    icon: Gift,
    color: 'rose'
  },
  {
    id: 'pratele_letokruhu',
    title: 'Mám zájem o akce a Dobroklub',
    badge: 'Přátelé Letokruhu',
    description: 'Účast na kulturních a společenských setkáních, přednáškách a Dobroklubu.',
    icon: Sparkles,
    color: 'orange'
  }
];

export default function DotaznikPage() {
  const [selectedRole, setSelectedRole] = useState<QuestionnaireRole>('zajemce');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdContactId, setCreatedContactId] = useState<string | null>(null);

  // Společná identifikační pole
  const [titleBefore, setTitleBefore] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [rc, setRc] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('Praha 6');
  const [district, setDistrict] = useState('');
  const [zip, setZip] = useState('');
  const [website, setWebsite] = useState('');
  const [secondaryContact, setSecondaryContact] = useState('');
  const [newsletter, setNewsletter] = useState(true);
  const [mb, setMb] = useState('Bořislavka');

  // Přihlašovací údaje pro profil člena
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Specifická pole dotazníku (žlutá políčka)
  const [education, setEducation] = useState('');
  const [profession, setProfession] = useState('');
  const [interests, setInterests] = useState('');
  const [motivationVolunteering, setMotivationVolunteering] = useState('');
  const [reasonNeedsVolunteer, setReasonNeedsVolunteer] = useState('');
  const [genderPreference, setGenderPreference] = useState('');
  const [heardAboutUs, setHeardAboutUs] = useState('');
  const [volunteeredBefore, setVolunteeredBefore] = useState('ještě ne');
  const [limitations, setLimitations] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [interestArea, setInterestArea] = useState('');
  const [regularity, setRegularity] = useState('pravidelně');
  const [availabilityTime, setAvailabilityTime] = useState('');
  const [availabilitySchedule, setAvailabilitySchedule] = useState('');
  const [dobroklubMemberInterest, setDobroklubMemberInterest] = useState(false);
  const [notes, setNotes] = useState('');

  // Automatický výpočet věku
  const computedAge = calculateAge(birthDate);

  const inputClasses = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none text-gray-900 bg-white placeholder:text-gray-400 font-medium transition shadow-2xs";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    if (!firstName.trim() && !orgName.trim()) {
      alert('Vyplňte prosím své jméno nebo název organizace.');
      return;
    }
    if (!phone.trim() && !email.trim()) {
      alert('Vyplňte prosím alespoň jeden kontaktní údaj (telefon nebo e-mail).');
      return;
    }
    if (!email.trim()) {
      alert('Zadejte prosím svůj e-mail, který slouží zároveň jako přihlašovací jméno do vašeho osobního profilu.');
      return;
    }
    if (password.length < 4) {
      setPasswordError('Heslo pro přístup do osobního profilu musí mít alespoň 4 znaky.');
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError('Zadaná hesla se neshodují. Zkontrolujte prosím obě pole.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await contactsService.saveContact({
        firstName: firstName.trim() || orgName.trim(),
        lastName: lastName.trim(),
        titleBefore: titleBefore.trim() || undefined,
        orgName: orgName.trim() || undefined,
        organizationName: orgName.trim() || undefined,
        email: email.trim(),
        password: password.trim(),
        phone: phone.trim(),
        birthDate: birthDate || undefined,
        age: computedAge,
        rc: rc.trim() || undefined,
        street: street.trim(),
        city: city.trim(),
        district: district.trim(),
        zip: zip.trim(),
        mb: mb || undefined,
        website: website.trim() || undefined,
        secondaryContact: secondaryContact.trim() || undefined,
        newsletter,
        education: education.trim() || undefined,
        profession: profession.trim() || undefined,
        interests: interests.trim() || undefined,
        motivationVolunteering: motivationVolunteering.trim() || undefined,
        reasonNeedsVolunteer: reasonNeedsVolunteer.trim() || undefined,
        genderPreference: genderPreference.trim() || undefined,
        heardAboutUs: heardAboutUs.trim() || undefined,
        volunteeredBefore,
        limitations: limitations.trim() || undefined,
        recommendations: recommendations.trim() || undefined,
        interestArea: interestArea.trim() || undefined,
        regularity: regularity.trim() || undefined,
        availabilityTime: availabilityTime.trim() || undefined,
        availabilitySchedule: availabilitySchedule.trim() || undefined,
        dobroklubMemberInterest,
        notes: notes.trim(),
        roles: [selectedRole as CanonicalRole],
        status: 'novy_zajemce',
        communicationStatus: 'Nová online registrace',
        coordinatorNote: `Vyplněno online přes dotazník dne ${new Date().toLocaleDateString('cs-CZ')}.`,
      });

      // Automaticky přihlásíme nově registrovaného člena do jeho zabezpečené relace
      contactsService.setLoggedInMember(saved.id);

      setCreatedContactId(saved.id);
      setSubmitted(true);
    } catch (err: any) {
      alert('Omlouváme se, došlo k chybě: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setCreatedContactId(null);
    setFirstName('');
    setLastName('');
    setOrgName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setPasswordError('');
    setPhone('');
    setBirthDate('');
    setNotes('');
  };

  return (
    <div className="min-h-screen bg-[#faf6f2] flex flex-col justify-between font-sans">
      {/* Horní hlavička */}
      <header className="border-b border-[#eaddd3] bg-white sticky top-0 z-30 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#cb2f1d] flex items-center justify-center text-white font-black text-xl shadow-xs">
              L
            </div>
            <div>
              <span className="font-bold text-lg text-[#43382d] tracking-tight">LETOKRUH</span>
              <span className="text-xs text-gray-500 block leading-tight">Online dotazník &amp; registrace</span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/profil"
              className="text-xs font-semibold text-gray-600 hover:text-[#cb2f1d] transition"
            >
              Přihlášení do profilu &rarr;
            </Link>
          </div>
        </div>
      </header>

      {/* Hlavní obsah formuláře */}
      <main className="max-w-3xl mx-auto px-4 py-8 sm:py-12 w-full flex-1">
        {submitted ? (
          // Potvrzovací obrazovka po úspěšném odeslání
          <div className="bg-white rounded-3xl border border-[#eaddd3] p-8 sm:p-12 text-center shadow-lg animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-5 shadow-xs">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#43382d] mb-3">
              Děkujeme za vyplnění dotazníku!
            </h1>
            <p className="text-gray-600 text-sm sm:text-base max-w-xl mx-auto mb-6 leading-relaxed">
              Vaše údaje byly bezpečně uloženy do databáze spolku Letokruh. Váš osobní profil byl vytvořen a zabezpečen zadaným heslem.
            </p>

            <div className="bg-[#faf6f2] p-4 rounded-2xl border border-[#eaddd3] text-left max-w-md mx-auto mb-8 text-xs space-y-1.5 text-gray-700">
              <div className="font-bold text-[#43382d] text-sm mb-2 border-b border-gray-200 pb-1 flex items-center justify-between">
                <span>Shrnutí záznamu:</span>
                <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">Zabezpečeno heslem</span>
              </div>
              <p><strong>Jméno / Subjekt:</strong> {firstName} {lastName} {orgName}</p>
              {email && <p><strong>Přihlašovací e-mail:</strong> {email}</p>}
              {phone && <p><strong>Telefon:</strong> {phone}</p>}
              {computedAge && <p><strong>Věk:</strong> {computedAge} let</p>}
              <p><strong>Pobočka:</strong> {mb}</p>
              <p><strong>Role:</strong> {ROLE_OPTIONS.find(r => r.id === selectedRole)?.badge}</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              {createdContactId && (
                <Link
                  href={`/profil/${createdContactId}`}
                  className="px-6 py-3 bg-[#cb2f1d] text-white rounded-xl text-sm font-bold hover:bg-[#a92011] transition shadow-xs flex items-center gap-2"
                >
                  <span>Přejít do mého osobního profilu</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-3 bg-gray-100 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-200 transition"
              >
                Vyplnit další registraci
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Úvodní titulek */}
            <div className="text-center space-y-2 mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Vstupní formulář Letokruhu
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#43382d] tracking-tight">
                Registrační dotazník a vytvoření profilu
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 max-w-xl mx-auto">
                Vyberte níže svou roli, vyplňte údaje a zvolte si heslo. Informace se automaticky uloží do systému a nikdo jiný kromě vás a koordinátorů k nim nebude mít přístup.
              </p>
            </div>

            {/* KROK 1: Výběr role */}
            <div className="bg-white rounded-2xl border border-[#eaddd3] p-5 sm:p-6 shadow-xs space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#43382d]">
                1. Krok: Vyberte, o co máte zájem
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ROLE_OPTIONS.map(opt => {
                  const Icon = opt.icon;
                  const isSelected = selectedRole === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedRole(opt.id)}
                      className={`p-3.5 rounded-xl border text-left transition flex items-start gap-3 ${
                        isSelected
                          ? 'border-[#cb2f1d] bg-[#faebe8]/40 ring-2 ring-[#cb2f1d]/20 shadow-xs'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-[#cb2f1d] text-white' : 'bg-gray-100 text-gray-500'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-[#43382d]">{opt.title}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#cb2f1d]" />}
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{opt.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* KROK 2: Formulář s přizpůsobenými poli a zabezpečením */}
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#eaddd3] p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <label className="text-xs font-bold uppercase tracking-wider text-[#43382d] flex items-center gap-2">
                  <User className="w-4 h-4 text-[#cb2f1d]" />
                  2. Krok: Informace k profilu (pro {ROLE_OPTIONS.find(r => r.id === selectedRole)?.badge})
                </label>
                <span className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-semibold">
                  🟡 Vyplňovaná políčka profilu
                </span>
              </div>

              {/* Jméno a kontaktní údaje */}
              <div className="space-y-4">
                <h3 className="font-bold text-xs text-[#43382d]">Základní identifikační údaje</h3>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                  {selectedRole === 'organizace' ? (
                    <div className="sm:col-span-12">
                      <label className="block font-semibold text-gray-700 mb-1">
                        Název organizace / zařízení <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        placeholder="Domov pro seniory Elišky Purkyňové"
                        className={inputClasses}
                      />
                    </div>
                  ) : null}

                  <div className="sm:col-span-2 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">Titul</label>
                    <input
                      type="text"
                      value={titleBefore}
                      onChange={(e) => setTitleBefore(e.target.value)}
                      placeholder="Mgr."
                      className={inputClasses}
                    />
                  </div>
                  <div className="sm:col-span-5 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">
                      {selectedRole === 'organizace' ? 'Kontaktní osoba – jméno' : 'Jméno'} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Alena"
                      className={inputClasses}
                    />
                  </div>
                  <div className="sm:col-span-5 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">
                      {selectedRole === 'organizace' ? 'Kontaktní osoba – příjmení' : 'Příjmení'} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Kovářová"
                      className={inputClasses}
                    />
                  </div>

                  {selectedRole !== 'organizace' && selectedRole !== 'darce' && (
                    <>
                      <div className="sm:col-span-4 flex flex-col justify-end">
                        <label className="block font-semibold text-gray-700 mb-1">Datum narození</label>
                        <input
                          type="text"
                          value={birthDate}
                          onChange={(e) => setBirthDate(e.target.value)}
                          placeholder="14.5.1998 nebo 1998-05-14"
                          className={inputClasses}
                        />
                      </div>
                      <div className="sm:col-span-4 flex flex-col justify-end">
                        <label className="block font-semibold text-gray-700 mb-1">
                          Věk <span className="text-[10px] text-emerald-600 font-bold">(spočítáno)</span>
                        </label>
                        <input
                          type="text"
                          disabled
                          value={computedAge ? `${computedAge} let` : 'Zadejte datum narození'}
                          className="w-full px-3 py-2 bg-gray-50 font-bold text-gray-700 border border-gray-200 rounded-lg"
                        />
                      </div>
                      <div className="sm:col-span-4 flex flex-col justify-end">
                        <label className="block font-semibold text-gray-700 mb-1">Rodné číslo (pro smlouvu)</label>
                        <input
                          type="text"
                          value={rc}
                          onChange={(e) => setRc(e.target.value)}
                          placeholder="985514/1234"
                          className={inputClasses}
                        />
                      </div>
                    </>
                  )}

                  <div className="sm:col-span-6 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">Telefon</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+420 777 123 456"
                      className={inputClasses}
                    />
                  </div>
                  <div className="sm:col-span-6 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">
                      E-mail (bude sloužit jako přihlašovací jméno) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alena@seznam.cz"
                      className={inputClasses}
                    />
                  </div>

                  <div className="sm:col-span-6 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">Ulice a č.p.</label>
                    <input
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Bělohorská 120"
                      className={inputClasses}
                    />
                  </div>
                  <div className="sm:col-span-3 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">Město</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Praha 6"
                      className={inputClasses}
                    />
                  </div>
                  <div className="sm:col-span-3 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">Městská část</label>
                    <input
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="Břevnov / Dejvice..."
                      className={inputClasses}
                    />
                  </div>

                  <div className="sm:col-span-6 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">Pobočka Letokruhu (B/M)</label>
                    <select
                      value={mb}
                      onChange={(e) => setMb(e.target.value)}
                      className={inputClasses}
                    >
                      <option value="Bořislavka">🏢 Bořislavka (B)</option>
                      <option value="Michelská">🏢 Michelská (M)</option>
                    </select>
                  </div>

                  {(selectedRole === 'organizace' || selectedRole === 'darce') && (
                    <div className="sm:col-span-12">
                      <label className="block font-semibold text-gray-700 mb-1">Webová stránka (www)</label>
                      <input
                        type="text"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://..."
                        className={inputClasses}
                      />
                    </div>
                  )}

                  {selectedRole === 'prijimajici_osoba' && (
                    <div className="sm:col-span-12">
                      <label className="block font-semibold text-gray-700 mb-1">
                        Další kontaktní osoba (rodina / pečovatel / opatrovník)
                      </label>
                      <input
                        type="text"
                        value={secondaryContact}
                        onChange={(e) => setSecondaryContact(e.target.value)}
                        placeholder="dcera Jana Nováková, tel. +420 602 111 222"
                        className={inputClasses}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Sekce: Zabezpečení a přihlašovací heslo */}
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-[#cb2f1d]/10 text-[#cb2f1d] flex items-center justify-center">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="font-bold text-xs text-[#43382d]">
                    Zabezpečení účtu a heslo pro přístup do osobního profilu
                  </h3>
                </div>
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  Zvolte si heslo, kterým bude váš osobní profil zabezpečen před cizími osobami. S tímto heslem a vaším e-mailem se budete moci kdykoliv přihlásit a upravovat své údaje.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                  <div className="sm:col-span-6 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">
                      Přístupové heslo <span className="text-red-500">*</span> <span className="text-gray-400 font-normal">(min. 4 znaky)</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={4}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setPasswordError('');
                        }}
                        placeholder="Zadejte heslo"
                        className={inputClasses}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600"
                        title={showPassword ? "Skrýt heslo" : "Zobrazit heslo"}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-6 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">
                      Potvrzení hesla <span className="text-red-500">*</span>
                    </label>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={4}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setPasswordError('');
                      }}
                      placeholder="Zadejte heslo znovu pro kontrolu"
                      className={inputClasses}
                    />
                  </div>

                  {passwordError && (
                    <div className="sm:col-span-12 text-xs font-semibold text-red-700 bg-red-50 p-2.5 rounded-lg border border-red-200">
                      {passwordError}
                    </div>
                  )}
                </div>
              </div>

              {/* Dotazníkové otázky podle role */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h3 className="font-bold text-xs text-[#43382d]">Podrobnější informace pro koordinátory</h3>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                  {selectedRole === 'zajemce' && (
                    <>
                      <div className="sm:col-span-6">
                        <label className="block font-semibold text-gray-700 mb-1">Vzdělání a profese</label>
                        <input
                          type="text"
                          value={profession}
                          onChange={(e) => setProfession(e.target.value)}
                          placeholder="VŠ / Učitelka v důchodu / Student..."
                          className={inputClasses}
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className="block font-semibold text-gray-700 mb-1">Zájmy a koníčky</label>
                        <input
                          type="text"
                          value={interests}
                          onChange={(e) => setInterests(e.target.value)}
                          placeholder="Četba, procházky, deskové hry, hudba..."
                          className={inputClasses}
                        />
                      </div>
                      <div className="sm:col-span-12">
                        <label className="block font-semibold text-gray-700 mb-1">
                          Motivace – proč chcete dobrovolničit?
                        </label>
                        <textarea
                          rows={2}
                          value={motivationVolunteering}
                          onChange={(e) => setMotivationVolunteering(e.target.value)}
                          placeholder="Ráda bych věnovala svůj čas osamělému seniorovi a sdílela s ním příběhy..."
                          className={inputClasses}
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className="block font-semibold text-gray-700 mb-1">Časové možnosti (kdy můžete)</label>
                        <input
                          type="text"
                          value={availabilitySchedule}
                          onChange={(e) => setAvailabilitySchedule(e.target.value)}
                          placeholder="Úterý odpoledne, čtvrtek dopoledne, víkendy..."
                          className={inputClasses}
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className="block font-semibold text-gray-700 mb-1">Preference pohlaví klienta</label>
                        <input
                          type="text"
                          value={genderPreference}
                          onChange={(e) => setGenderPreference(e.target.value)}
                          placeholder="Žena / Muž / Je mi to jedno"
                          className={inputClasses}
                        />
                      </div>
                    </>
                  )}

                  {selectedRole === 'prijimajici_osoba' && (
                    <>
                      <div className="sm:col-span-12">
                        <label className="block font-semibold text-gray-700 mb-1">
                          Důvod – proč si přejete dobrovolníka?
                        </label>
                        <textarea
                          rows={2}
                          value={reasonNeedsVolunteer}
                          onChange={(e) => setReasonNeedsVolunteer(e.target.value)}
                          placeholder="Doprovod na procházky do parku, popovídání si u kávy, předčítání z knih..."
                          className={inputClasses}
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className="block font-semibold text-gray-700 mb-1">Časové možnosti a denní doba</label>
                        <input
                          type="text"
                          value={availabilitySchedule}
                          onChange={(e) => setAvailabilitySchedule(e.target.value)}
                          placeholder="Pondělí a středa odpoledne"
                          className={inputClasses}
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className="block font-semibold text-gray-700 mb-1">Případná zdravotní či pohybová omezení</label>
                        <input
                          type="text"
                          value={limitations}
                          onChange={(e) => setLimitations(e.target.value)}
                          placeholder="Hůře slyší / Pohybuje se o holi..."
                          className={inputClasses}
                        />
                      </div>
                    </>
                  )}

                  {selectedRole === 'organizace' && (
                    <div className="sm:col-span-12">
                      <label className="block font-semibold text-gray-700 mb-1">
                        Požadovaná činnost / forma spolupráce
                      </label>
                      <textarea
                        rows={2}
                        value={reasonNeedsVolunteer}
                        onChange={(e) => setReasonNeedsVolunteer(e.target.value)}
                        placeholder="Poptáváme dobrovolníky na skupinové aktivizace, doprovody na kulturní akce..."
                        className={inputClasses}
                      />
                    </div>
                  )}

                  <div className="sm:col-span-12">
                    <label className="block font-semibold text-gray-700 mb-1">Poznámka / doplňující upřesnění</label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Cokoliv dalšího, co by koordinátor měl vědět..."
                      className={inputClasses}
                    />
                  </div>

                  <div className="sm:col-span-12 flex flex-col sm:flex-row gap-4 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer font-semibold text-gray-700">
                      <input
                        type="checkbox"
                        checked={newsletter}
                        onChange={(e) => setNewsletter(e.target.checked)}
                        className="w-4 h-4 text-[#cb2f1d] rounded"
                      />
                      <span>Mám zájem o zasílání newsletteru Letokruhu (e-mailem)</span>
                    </label>

                    {(selectedRole === 'zajemce' || selectedRole === 'pratele_letokruhu') && (
                      <label className="flex items-center gap-2 cursor-pointer font-semibold text-gray-700">
                        <input
                          type="checkbox"
                          checked={dobroklubMemberInterest}
                          onChange={(e) => setDobroklubMemberInterest(e.target.checked)}
                          className="w-4 h-4 text-[#cb2f1d] rounded"
                        />
                        <span>Mám zájem o členství v Dobroklubu Letokruhu</span>
                      </label>
                    )}
                  </div>
                </div>
              </div>

              {/* Tlačítko pro odeslání */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <Link
                  href="/"
                  className="text-xs font-semibold text-gray-500 hover:text-gray-800 transition flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Zpět na úvod</span>
                </Link>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-[#cb2f1d] text-white rounded-xl text-sm font-bold hover:bg-[#a92011] transition shadow-xs disabled:opacity-50 flex items-center gap-2"
                >
                  {submitting ? 'Odesílám dotazník...' : 'Odeslat dotazník & vytvořit profil'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* Patička */}
      <footer className="border-t border-[#eaddd3] bg-white py-6 text-center text-xs text-gray-500">
        <p>© {new Date().getFullYear()} Spolek Letokruh – Pomáháme seniorům i dobrovolníkům najít společnou cestu.</p>
      </footer>
    </div>
  );
}
