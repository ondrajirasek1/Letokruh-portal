"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { contactsService } from '@/lib/contactsService';
import { calculateAge, CanonicalRole, isFieldEnabledForRoles } from '@/lib/roleSchema';
import RoleProfileFields, {
  ProfileFormValues,
  buildProfilePayloadForRoles,
  createEmptyProfileValues,
} from '@/components/RoleProfileFields';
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
  EyeOff,
  Newspaper,
  Handshake,
  MoreHorizontal,
  Globe,
  Landmark,
} from 'lucide-react';

type QuestionnaireRole =
  | 'zajemce'
  | 'prijimajici_osoba'
  | 'organizace'
  | 'darce'
  | 'partner'
  | 'media'
  | 'statni_sprava'
  | 'neziskovky'
  | 'ostatni';

interface RoleOption {
  id: QuestionnaireRole;
  title: string;
  badge: string;
  description: string;
  icon: any;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: 'zajemce',
    title: 'Chci se stát dobrovolníkem',
    badge: 'Zájemce o dobrovolnictví',
    description: 'Chci věnovat svůj volný čas seniorům, dětem nebo komunitě.',
    icon: Heart,
  },
  {
    id: 'prijimajici_osoba',
    title: 'Hledám dobrovolníka pro sebe / seniora',
    badge: 'Osoba přijímající',
    description: 'Poptávám společníka na procházky, popovídání či doprovod.',
    icon: Users,
  },
  {
    id: 'organizace',
    title: 'Jsme přijímající organizace / domov pro seniory',
    badge: 'Přijímající organizace',
    description: 'Domov pro seniory, škola, spolek či zařízení hledající dobrovolníky.',
    icon: Building2,
  },
  {
    id: 'neziskovky',
    title: 'Jsme neziskovka / spolek',
    badge: 'Neziskovky',
    description: 'Spolupracující neziskové organizace, spolky, nadace a komunitní projekty.',
    icon: Globe,
  },
  {
    id: 'darce',
    title: 'Chci podpořit Letokruh (dárce)',
    badge: 'Dárci',
    description: 'Finanční či materiální podpora našich dobrovolnických aktivit.',
    icon: Gift,
  },
  {
    id: 'partner',
    title: 'Spolupracující organizace',
    badge: 'Spolupracující organizace',
    description: 'Spolupracující subjekt, komunitní centrum či partner.',
    icon: Handshake,
  },
  {
    id: 'media',
    title: 'Média a novináři',
    badge: 'Média',
    description: 'Redakce, novináři, PR a mediální spolupráce s Letokruhem.',
    icon: Newspaper,
  },
  {
    id: 'statni_sprava',
    title: 'Státní správa / úřad',
    badge: 'Státní správa',
    description: 'Městské části, magistrát, úřady a veřejné instituce.',
    icon: Landmark,
  },
  {
    id: 'ostatni',
    title: 'Ostatní kontakty',
    badge: 'Ostatní',
    description: 'FR+marketing, Erasmus, dodavatelé či jiná forma kontaktu.',
    icon: MoreHorizontal,
  },
];

export default function DotaznikPage() {
  const [selectedRole, setSelectedRole] = useState<QuestionnaireRole>('zajemce');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdContactId, setCreatedContactId] = useState<string | null>(null);

  // Jednotná pole profilu řízená matricí rolí
  const [formValues, setFormValues] = useState<ProfileFormValues>(createEmptyProfileValues);

  // Přihlašovací heslo pro profil člena
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleFieldChange = <K extends keyof ProfileFormValues>(key: K, value: ProfileFormValues[K]) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
  };

  const computedAge = isFieldEnabledForRoles('age', [selectedRole])
    ? calculateAge(formValues.birthDate)
    : undefined;

  const inputClasses =
    'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none text-gray-900 bg-white placeholder:text-gray-400 font-medium transition shadow-2xs';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    if (!formValues.firstName.trim() && !formValues.orgName.trim()) {
      alert('Vyplňte prosím své jméno nebo název organizace.');
      return;
    }
    if (!formValues.email.trim()) {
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
      const rolePayload = buildProfilePayloadForRoles([selectedRole], formValues);

      const saved = await contactsService.saveContact({
        ...rolePayload,
        password: password.trim(),
        roles: [selectedRole as CanonicalRole],
        status: selectedRole === 'zajemce' ? 'novy_zajemce' : 'aktivni',
        communicationStatus: 'Nová online registrace',
        coordinatorNote: `Vyplněno online přes dotazník dne ${new Date().toLocaleDateString('cs-CZ')}.`,
      });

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
    setFormValues(createEmptyProfileValues());
    setPassword('');
    setConfirmPassword('');
    setPasswordError('');
  };

  const activeRoleOption = ROLE_OPTIONS.find(r => r.id === selectedRole);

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
          <div className="bg-white rounded-3xl border border-[#eaddd3] p-8 sm:p-12 text-center shadow-lg animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-5 shadow-xs">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#43382d] mb-3">
              Děkujeme za vyplnění dotazníku!
            </h1>
            <p className="text-gray-600 text-sm sm:text-base max-w-xl mx-auto mb-6 leading-relaxed">
              Vaše údaje byly uloženy do databáze spolku Letokruh. Váš osobní profil byl vytvořen a obsahuje přesně ta pole, která patří k vaší roli.
            </p>

            <div className="bg-[#faf6f2] p-4 rounded-2xl border border-[#eaddd3] text-left max-w-md mx-auto mb-8 text-xs space-y-1.5 text-gray-700">
              <div className="font-bold text-[#43382d] text-sm mb-2 border-b border-gray-200 pb-1 flex items-center justify-between">
                <span>Shrnutí záznamu:</span>
                <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">Zabezpečeno heslem</span>
              </div>
              <p>
                <strong>Jméno / Subjekt:</strong> {formValues.firstName} {formValues.lastName}{' '}
                {isFieldEnabledForRoles('orgName', [selectedRole]) && formValues.orgName ? `(${formValues.orgName})` : ''}
              </p>
              {formValues.email && (
                <p>
                  <strong>Přihlašovací e-mail:</strong> {formValues.email}
                </p>
              )}
              {formValues.phone && (
                <p>
                  <strong>Telefon:</strong> {formValues.phone}
                </p>
              )}
              {computedAge !== undefined && (
                <p>
                  <strong>Věk:</strong> {computedAge} let
                </p>
              )}
              {isFieldEnabledForRoles('mb', [selectedRole]) && formValues.mb && (
                <p>
                  <strong>Pobočka:</strong> {formValues.mb}
                </p>
              )}
              <p>
                <strong>Role:</strong> {activeRoleOption?.badge}
              </p>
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
                Vyberte níže svou roli — formulář se automaticky přizpůsobí přesně políčkům pro vybranou roli. Stejná pole pak uvidíte i ve svém osobním profilu.
              </p>
            </div>

            {/* KROK 1: Výběr role */}
            <div className="bg-white rounded-2xl border border-[#eaddd3] p-5 sm:p-6 shadow-xs space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#43382d]">
                1. Krok: Vyberte svou roli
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
                      className={`p-3.5 rounded-xl border text-left transition flex items-start gap-3 ${isSelected
                          ? 'border-[#cb2f1d] bg-[#faebe8]/40 ring-2 ring-[#cb2f1d]/20 shadow-xs'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? 'bg-[#cb2f1d] text-white' : 'bg-gray-100 text-gray-500'
                          }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-xs text-[#43382d]">{opt.title}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#cb2f1d] shrink-0" />}
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{opt.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* KROK 2: Formulář s poli přesně podle matrice zvolené role */}
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-[#eaddd3] p-6 sm:p-8 shadow-xs space-y-6"
            >
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-gray-100 pb-3">
                <label className="text-xs font-bold uppercase tracking-wider text-[#43382d] flex items-center gap-2">
                  <User className="w-4 h-4 text-[#cb2f1d]" />
                  2. Krok: Dotazník pro roli {activeRoleOption?.badge}
                </label>
                <span className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-semibold">
                  Přizpůsobeno roli
                </span>
              </div>

              {/* Dynamická pole ze společné komponenty (100% shoda s osobním profilem) */}
              <RoleProfileFields
                roles={[selectedRole]}
                values={formValues}
                onChange={handleFieldChange}
                mode="questionnaire"
              />

              {/* Sekce: Zabezpečení a přihlašovací heslo */}
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-[#cb2f1d]/10 text-[#cb2f1d] flex items-center justify-center">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="font-bold text-xs text-[#43382d]">
                    Heslo pro přístup do osobního profilu
                  </h3>
                </div>
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  S tímto heslem a vaším e-mailem se budete moci kdykoliv přihlásit a aktualizovat své údaje.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                  <div className="sm:col-span-6 flex flex-col justify-end">
                    <label className="block font-semibold text-gray-700 mb-1">
                      Přístupové heslo <span className="text-red-500">*</span>{' '}
                      <span className="text-gray-400 font-normal">(min. 4 znaky)</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={4}
                        value={password}
                        onChange={e => {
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
                        title={showPassword ? 'Skrýt heslo' : 'Zobrazit heslo'}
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
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={4}
                      value={confirmPassword}
                      onChange={e => {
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
