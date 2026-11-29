"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { contactsService } from '@/lib/contactsService';
import { Contact, ContactRole, ROLE_LABELS, STATUS_LABELS } from '@/lib/types';
import { calculateAge } from '@/lib/roleSchema';
import {
  User,
  Heart,
  Phone,
  Mail,
  ArrowLeft,
  CheckCircle2,
  Save,
  ShieldCheck,
  Lock,
  LogOut,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';

export default function ProfilDetailComponent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const contactId = params?.id as string;
  const isCoordinatorQuery = searchParams.get('coordinator') === '1';

  const [contact, setContact] = useState<Contact | null>(null);
  const [loggedInMember, setLoggedInMember] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Přihlašovací stav pro zamčený profil
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authorizing, setAuthorizing] = useState(false);

  // Editovatelná pole (žlutá políčka z matrice)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [titleBefore, setTitleBefore] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [rc, setRc] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [zip, setZip] = useState('');
  const [website, setWebsite] = useState('');
  const [secondaryContact, setSecondaryContact] = useState('');
  const [mb, setMb] = useState('');
  const [profession, setProfession] = useState('');
  const [education, setEducation] = useState('');
  const [interests, setInterests] = useState('');
  const [motivationVolunteering, setMotivationVolunteering] = useState('');
  const [reasonNeedsVolunteer, setReasonNeedsVolunteer] = useState('');
  const [availabilitySchedule, setAvailabilitySchedule] = useState('');
  const [genderPreference, setGenderPreference] = useState('');
  const [limitations, setLimitations] = useState('');
  const [dobroklubMemberInterest, setDobroklubMemberInterest] = useState(false);
  const [newsletter, setNewsletter] = useState(true);

  // Změna hesla v profilu
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);

  const inputClasses = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none text-gray-900 bg-white placeholder:text-gray-400 font-medium transition shadow-2xs";

  // Načtení kontaktu a kontrola přihlášení
  useEffect(() => {
    const loadData = async () => {
      if (!contactId) return;
      try {
        const logged = contactsService.getLoggedInMember();
        setLoggedInMember(logged);

        const contacts = await contactsService.getContacts();
        const found = contacts.find(c => c.id === contactId);
        if (found) {
          setContact(found);
          setFirstName(found.firstName || '');
          setLastName(found.lastName || '');
          setTitleBefore(found.titleBefore || '');
          setBirthDate(found.birthDate || '');
          setRc(found.rc || '');
          setPhone(found.phone || '');
          setEmail(found.email || '');
          setStreet(found.street || '');
          setCity(found.city || '');
          setDistrict(found.district || '');
          setZip(found.zip || '');
          setWebsite(found.website || '');
          setSecondaryContact(found.secondaryContact || '');
          setMb(found.mb || '');
          setProfession(found.profession || '');
          setEducation(found.education || '');
          setInterests(found.interests || '');
          setMotivationVolunteering(found.motivationVolunteering || '');
          setReasonNeedsVolunteer(found.reasonNeedsVolunteer || '');
          setAvailabilitySchedule(found.availabilitySchedule || found.availabilityTime || '');
          setGenderPreference(found.genderPreference || '');
          setLimitations(found.limitations || '');
          setDobroklubMemberInterest(found.dobroklubMemberInterest || false);
          setNewsletter(found.newsletter !== undefined ? found.newsletter : true);
        }
      } catch (err) {
        console.error('Failed to load contact:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [contactId]);

  // Automatický výpočet věku
  const computedAge = calculateAge(birthDate) || contact?.age;

  // Ověření oprávnění k zobrazení
  const isAuthorized = isCoordinatorQuery || (loggedInMember && loggedInMember.id === contactId);

  const handleInlineLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthorizing(true);

    try {
      const res = await contactsService.loginMember(authEmail, authPassword);
      if (res.success && res.contact) {
        setLoggedInMember(res.contact);
        if (res.contact.id !== contactId) {
          // Přihlásil se jako jiný člen -> přesměrujeme ho do jeho vlastního profilu
          router.push(`/profil/${res.contact.id}`);
        }
      } else {
        setAuthError(res.error || 'Nesprávné přihlašovací údaje.');
      }
    } catch (err: any) {
      setAuthError('Chyba přihlášení: ' + err.message);
    } finally {
      setAuthorizing(false);
    }
  };

  const handleLogout = () => {
    contactsService.logoutMember();
    setLoggedInMember(null);
    router.push('/profil');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact) return;

    if (newPassword) {
      if (newPassword.length < 4) {
        alert('Nové heslo musí mít alespoň 4 znaky.');
        return;
      }
      if (newPassword !== confirmNewPassword) {
        alert('Zadaná nová hesla se neshodují.');
        return;
      }
    }

    setSaving(true);
    setSaveSuccess(false);
    setPasswordChangeSuccess(false);

    try {
      const updateData: Partial<Contact> = {
        ...contact,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        titleBefore: titleBefore.trim() || undefined,
        birthDate: birthDate || undefined,
        age: computedAge,
        rc: rc.trim() || undefined,
        phone: phone.trim(),
        email: email.trim(),
        street: street.trim(),
        city: city.trim(),
        district: district.trim(),
        zip: zip.trim(),
        website: website.trim() || undefined,
        secondaryContact: secondaryContact.trim() || undefined,
        mb: mb.trim() || undefined,
        profession: profession.trim() || undefined,
        education: education.trim() || undefined,
        interests: interests.trim() || undefined,
        motivationVolunteering: motivationVolunteering.trim() || undefined,
        reasonNeedsVolunteer: reasonNeedsVolunteer.trim() || undefined,
        availabilitySchedule: availabilitySchedule.trim() || undefined,
        genderPreference: genderPreference.trim() || undefined,
        limitations: limitations.trim() || undefined,
        dobroklubMemberInterest,
        newsletter,
      };

      if (newPassword) {
        updateData.password = newPassword.trim();
      }

      const updated = await contactsService.saveContact(updateData as any);

      setContact(updated);
      setSaveSuccess(true);
      if (newPassword) {
        setPasswordChangeSuccess(true);
        setNewPassword('');
        setConfirmNewPassword('');
      }
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: any) {
      alert('Chyba při ukládání: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf6f2] flex items-center justify-center p-4">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-[#cb2f1d] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold text-gray-600">Načítám osobní profil...</p>
        </div>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="min-h-screen bg-[#faf6f2] flex items-center justify-center p-4 font-sans">
        <div className="bg-white p-8 rounded-2xl border border-[#eaddd3] text-center max-w-md shadow-xs space-y-4">
          <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto">
            <User className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-[#43382d]">Profil nebyl nalezen</h1>
          <p className="text-xs text-gray-500">
            Zadaný odkaz je neplatný nebo byl kontakt z databáze odstraněn.
          </p>
          <Link
            href="/profil"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#cb2f1d] text-white rounded-xl text-xs font-bold hover:bg-[#a92011] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Zpět na přihlášení</span>
          </Link>
        </div>
      </div>
    );
  }

  // Zabezpečení profilu: pokud návštěvník není přihlášen jako tento člen a není v režimu koordinátora
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#faf6f2] flex flex-col justify-between font-sans">
        <header className="border-b border-[#eaddd3] bg-white sticky top-0 z-30 shadow-xs">
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#cb2f1d] flex items-center justify-center text-white font-black text-xl shadow-xs">
                L
              </div>
              <div>
                <span className="font-bold text-lg text-[#43382d] tracking-tight">LETOKRUH</span>
                <span className="text-xs text-gray-500 block leading-tight">Zabezpečený profil</span>
              </div>
            </Link>
          </div>
        </header>

        <main className="max-w-md mx-auto px-4 py-12 w-full flex-1 flex flex-col justify-center">
          <div className="bg-white rounded-3xl border border-[#eaddd3] p-7 sm:p-8 shadow-lg space-y-6 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-black text-[#43382d]">
                Tento osobní profil je chráněn
              </h1>
              <p className="text-xs text-gray-600 leading-relaxed">
                Každý člen má přístup pouze ke svým vlastním údajům. Pro zobrazení a úpravu profilu se prosím přihlaste svým e-mailem a heslem.
              </p>
            </div>

            {authError && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs text-left flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleInlineLogin} className="space-y-3.5 text-left text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Váš e-mail</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="vas.email@seznam.cz"
                  className={inputClasses}
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Přístupové heslo</label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Zadejte heslo"
                  className={inputClasses}
                />
              </div>

              <button
                type="submit"
                disabled={authorizing}
                className="w-full py-3 bg-[#cb2f1d] text-white rounded-xl text-sm font-bold hover:bg-[#a92011] transition shadow-xs disabled:opacity-50 mt-2"
              >
                {authorizing ? 'Ověřuji...' : 'Přihlásit se do mého profilu'}
              </button>
            </form>

            <div className="border-t border-gray-100 pt-4 text-xs text-gray-500">
              <Link href="/profil" className="text-[#cb2f1d] font-bold hover:underline">
                Zpět na přehled profilů &rarr;
              </Link>
            </div>
          </div>
        </main>

        <footer className="border-t border-[#eaddd3] bg-white py-6 text-center text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Spolek Letokruh</p>
        </footer>
      </div>
    );
  }

  const primaryRole = (contact.roles?.[0] || 'zajemce') as ContactRole;
  const roleMeta = ROLE_LABELS[primaryRole] || ROLE_LABELS.zajemce;
  const statusMeta = STATUS_LABELS[contact.status] || STATUS_LABELS.aktivni;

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
              <span className="text-xs text-gray-500 block leading-tight">
                {isCoordinatorQuery ? 'Režim koordinátora' : 'Osobní profil člena'}
              </span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            {isCoordinatorQuery ? (
              <Link
                href="/dashboard"
                className="text-xs font-semibold text-gray-600 hover:text-[#cb2f1d] transition flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Zpět do CRM</span>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600 hidden sm:inline">
                  Přihlášen(a): <strong className="text-[#43382d]">{firstName} {lastName}</strong>
                </span>
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Odhlásit</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hlavní obsah */}
      <main className="max-w-4xl mx-auto px-4 py-8 w-full flex-1 space-y-6">
        {/* Karta hlavičky profilu */}
        <div className="bg-white rounded-2xl border border-[#eaddd3] p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#cb2f1d]/10 text-[#cb2f1d] font-black text-2xl flex items-center justify-center border border-[#cb2f1d]/20">
              {firstName?.[0] || '?'}{lastName?.[0] || ''}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-[#43382d]">
                  {titleBefore} {firstName} {lastName}
                </h1>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${roleMeta.color}`}>
                  {roleMeta.label}
                </span>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${statusMeta.color}`}>
                  {statusMeta.label}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-3 flex-wrap">
                {computedAge ? <span>Věk: <strong>{computedAge} let</strong></span> : null}
                {city ? <span>Lokalita: <strong>{district ? `${district}, ${city}` : city}</strong></span> : null}
                {contact.sequenceNumber ? <span>Pořadové číslo: <strong>#{contact.sequenceNumber}</strong></span> : null}
              </p>
            </div>
          </div>

          {saveSuccess && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Změny byly úspěšně uloženy!</span>
            </div>
          )}
        </div>

        {/* Dvou-sloupcový layout: Vlevo editace osobních údajů (žlutá pole), vpravo interní přehled */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEVÝ SLOUPEC: Formulář online profilu (vyplňuje člen) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#eaddd3] p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-400"></span>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#43382d]">
                  Osobní údaje k profilu (žlutá políčka z matrice)
                </h2>
              </div>
              <span className="text-[11px] text-gray-500">
                Můžete kdykoliv aktualizovat
              </span>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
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
                  <label className="block font-semibold text-gray-700 mb-1">Jméno</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={inputClasses}
                  />
                </div>
                <div className="sm:col-span-5 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-700 mb-1">Příjmení</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={inputClasses}
                  />
                </div>

                <div className="sm:col-span-4 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-700 mb-1">Datum narození</label>
                  <input
                    type="text"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    placeholder="14.5.1998"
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
                    value={computedAge ? `${computedAge} let` : '—'}
                    className="w-full px-3 py-2 bg-gray-50 font-bold text-gray-800 border border-gray-200 rounded-lg"
                  />
                </div>

                <div className="sm:col-span-4 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-700 mb-1">Rodné číslo</label>
                  <input
                    type="text"
                    value={rc}
                    onChange={(e) => setRc(e.target.value)}
                    placeholder="985514/1234"
                    className={inputClasses}
                  />
                </div>

                <div className="sm:col-span-6 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-700 mb-1">Telefon</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClasses}
                  />
                </div>

                <div className="sm:col-span-6 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-700 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClasses}
                  />
                </div>

                <div className="sm:col-span-6 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-700 mb-1">Ulice a č.p.</label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className={inputClasses}
                  />
                </div>
                <div className="sm:col-span-3 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-700 mb-1">Město</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={inputClasses}
                  />
                </div>
                <div className="sm:col-span-3 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-700 mb-1">Městská část</label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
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
                    <option value="">— Neurčeno —</option>
                    <option value="Bořislavka">🏢 Bořislavka (B)</option>
                    <option value="Michelská">🏢 Michelská (M)</option>
                  </select>
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-700 mb-1">Profese / Vzdělání</label>
                  <input
                    type="text"
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    placeholder="Učitelka / Student / V důchodu..."
                    className={inputClasses}
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-700 mb-1">Zájmy a koníčky</label>
                  <input
                    type="text"
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="Četba, procházky, deskové hry..."
                    className={inputClasses}
                  />
                </div>

                <div className="sm:col-span-12">
                  <label className="block font-semibold text-gray-700 mb-1">Motivace pro dobrovolnictví</label>
                  <textarea
                    rows={2}
                    value={motivationVolunteering}
                    onChange={(e) => setMotivationVolunteering(e.target.value)}
                    className={inputClasses}
                  />
                </div>

                <div className="sm:col-span-12">
                  <label className="block font-semibold text-gray-700 mb-1">Důvod poptávky po dobrovolníkovi / Poznámka</label>
                  <textarea
                    rows={2}
                    value={reasonNeedsVolunteer}
                    onChange={(e) => setReasonNeedsVolunteer(e.target.value)}
                    className={inputClasses}
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-700 mb-1">Časové možnosti a dostupnost</label>
                  <input
                    type="text"
                    value={availabilitySchedule}
                    onChange={(e) => setAvailabilitySchedule(e.target.value)}
                    placeholder="Úterý a čtvrtek odpoledne"
                    className={inputClasses}
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-700 mb-1">Další kontaktní osoba (rodina / opatrovník)</label>
                  <input
                    type="text"
                    value={secondaryContact}
                    onChange={(e) => setSecondaryContact(e.target.value)}
                    placeholder="Jméno a telefon na rodinu"
                    className={inputClasses}
                  />
                </div>

                <div className="sm:col-span-6 flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="profNewsletterCb"
                    checked={newsletter}
                    onChange={(e) => setNewsletter(e.target.checked)}
                    className="w-4 h-4 text-[#cb2f1d] rounded"
                  />
                  <label htmlFor="profNewsletterCb" className="font-semibold text-gray-700 cursor-pointer">
                    Zasílat e-mailový newsletter Letokruhu
                  </label>
                </div>

                <div className="sm:col-span-6 flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="profDobroklubCb"
                    checked={dobroklubMemberInterest}
                    onChange={(e) => setDobroklubMemberInterest(e.target.checked)}
                    className="w-4 h-4 text-[#cb2f1d] rounded"
                  />
                  <label htmlFor="profDobroklubCb" className="font-semibold text-gray-700 cursor-pointer">
                    Členství v Dobroklubu Letokruhu
                  </label>
                </div>
              </div>

              {/* Sekce: Změna přístupového hesla */}
              <div className="pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowPasswordChange(!showPasswordChange)}
                  className="font-bold text-[#cb2f1d] hover:underline flex items-center gap-1.5 text-xs"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{showPasswordChange ? 'Skrýt změnu hesla' : 'Změnit přístupové heslo k profilu'}</span>
                </button>

                {showPasswordChange && (
                  <div className="mt-3 p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                    <p className="text-[11px] text-gray-500">
                      Pokud chcete změnit své heslo pro přihlášení do tohoto profilu, zadejte nové heslo níže:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-gray-700 mb-1">Nové heslo (min. 4 znaky)</label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Zadejte nové heslo"
                          className={inputClasses}
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-gray-700 mb-1">Potvrzení nového hesla</label>
                        <input
                          type="password"
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          placeholder="Zopakujte nové heslo"
                          className={inputClasses}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {passwordChangeSuccess && (
                  <p className="text-xs text-emerald-700 font-bold mt-2">
                    ✓ Heslo bylo úspěšně změněno!
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-[#cb2f1d] text-white rounded-xl font-bold hover:bg-[#a92011] transition shadow-xs disabled:opacity-50 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Ukládám změny...' : 'Uložit aktualizace profilu'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* PRAVÝ SLOUPEC: Koordinátorský a programový přehled */}
          <div className="lg:col-span-4 space-y-4 text-xs">
            {/* Karta propojení */}
            <div className="bg-white rounded-2xl border border-[#eaddd3] p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-emerald-600" />
                <h3 className="font-bold text-[#43382d] uppercase tracking-wider text-xs">
                  Propojení &amp; Dobrovolnictví
                </h3>
              </div>

              {contact.connectionName ? (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <span className="text-[11px] text-emerald-800 font-semibold block">Spárovaná osoba:</span>
                  <span className="text-sm font-bold text-emerald-900">{contact.connectionName}</span>
                </div>
              ) : (
                <div className="p-3 bg-gray-50 rounded-xl text-gray-500">
                  Zatím nespárováno (v řešení koordinátora).
                </div>
              )}

              <div className="space-y-1.5 pt-1 text-gray-600 border-t border-gray-100">
                <div className="flex justify-between">
                  <span>Pobočka (B/M):</span>
                  <strong className="text-gray-800">{contact.mb || '—'}</strong>
                </div>
                <div className="flex justify-between">
                  <span>MČ působení:</span>
                  <strong className="text-gray-800">{contact.volunteerDistrict || contact.district || 'Praha'}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Smlouva podepsána:</span>
                  <strong className="text-gray-800">{contact.contractDate || 'Čeká se'}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Vstupní školení:</span>
                  <strong className="text-gray-800">
                    {contact.introTrainingStatus || (contact.training?.completed ? 'Absolvováno' : 'Čeká')}
                  </strong>
                </div>
                {contact.volunteerHours !== undefined && (
                  <div className="flex justify-between items-center pt-1 border-t border-gray-100">
                    <span>Odpracované hodiny:</span>
                    <span className="font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-xs">
                      {contact.volunteerHours} h
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Karta koordinátora */}
            <div className="bg-[#faf6f2] rounded-2xl border border-[#eaddd3] p-5 shadow-xs space-y-2">
              <div className="flex items-center gap-2 text-[#43382d] font-bold">
                <ShieldCheck className="w-4 h-4 text-[#cb2f1d]" />
                <span>Váš koordinátor Letokruhu</span>
              </div>
              <p className="text-gray-600">
                Garantem tohoto kontaktu je koordinátor:{' '}
                <strong className="text-[#43382d]">{contact.coordinatorName || 'Tým Letokruh'}</strong>.
              </p>
              <p className="text-[11px] text-gray-500">
                Máte dotaz nebo potřebujete změnit spárování? Napište nám na <a href="mailto:koordinator@letokruh.eu" className="text-[#cb2f1d] underline">koordinator@letokruh.eu</a>.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Patička */}
      <footer className="border-t border-[#eaddd3] bg-white py-6 text-center text-xs text-gray-500">
        <p>© {new Date().getFullYear()} Spolek Letokruh – Pomáháme seniorům i dobrovolníkům najít společnou cestu.</p>
      </footer>
    </div>
  );
}
