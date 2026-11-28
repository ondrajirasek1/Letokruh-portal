"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { contactsService } from '@/lib/contactsService';
import { Contact, ROLE_LABELS, STATUS_LABELS } from '@/lib/types';
import { calculateAge } from '@/lib/roleSchema';
import {
  User,
  ArrowRight,
  Sparkles,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  ShieldCheck,
  AlertCircle,
  Calendar,
  MapPin,
  CheckCircle2
} from 'lucide-react';

export default function ProfilPage() {
  const router = useRouter();
  const [loggedInMember, setLoggedInMember] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(true);

  // Přihlašovací formulář
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    // Zkontrolujeme existující přihlášení
    const member = contactsService.getLoggedInMember();
    setLoggedInMember(member);
    setLoading(false);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!email.trim()) {
      setLoginError('Zadejte prosím svůj e-mail.');
      return;
    }
    if (!password.trim()) {
      setLoginError('Zadejte prosím své přístupové heslo.');
      return;
    }

    setLoggingIn(true);
    try {
      const res = await contactsService.loginMember(email, password);
      if (res.success && res.contact) {
        setLoggedInMember(res.contact);
        router.push(`/profil/${res.contact.id}`);
      } else {
        setLoginError(res.error || 'Přihlášení se nezdařilo.');
      }
    } catch (err: any) {
      setLoginError('Chyba při přihlašování: ' + (err.message || 'Zkuste to prosím znovu.'));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    contactsService.logoutMember();
    setLoggedInMember(null);
    setEmail('');
    setPassword('');
  };

  const inputClasses = "w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#cb2f1d] outline-none text-gray-900 bg-white placeholder:text-gray-400 font-medium transition shadow-2xs";

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf6f2] flex items-center justify-center p-4">
        <div className="w-8 h-8 border-4 border-[#cb2f1d] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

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
              <span className="text-xs text-gray-500 block leading-tight">Členský portál</span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/dotaznik"
              className="px-3.5 py-1.5 bg-[#cb2f1d] text-white rounded-lg text-xs font-bold hover:bg-[#a92011] transition shadow-xs"
            >
              Nový dotazník &rarr;
            </Link>
          </div>
        </div>
      </header>

      {/* Hlavní obsah */}
      <main className="max-w-md mx-auto px-4 py-10 sm:py-16 w-full flex-1 flex flex-col justify-center">
        {loggedInMember ? (
          // Pokud je člen přihlášený, zobrazíme jeho kartu a tlačítko pro vstup
          <div className="bg-white rounded-3xl border border-[#eaddd3] p-7 sm:p-8 shadow-lg text-center space-y-6 animate-fade-in">
            <div className="w-20 h-20 rounded-2xl bg-[#cb2f1d]/10 text-[#cb2f1d] flex items-center justify-center mx-auto text-2xl font-black border border-[#cb2f1d]/20">
              {loggedInMember.firstName?.[0] || '?'}{loggedInMember.lastName?.[0] || ''}
            </div>

            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Jste bezpečně přihlášen(a)
              </span>
              <h1 className="text-2xl font-black text-[#43382d]">
                {loggedInMember.titleBefore} {loggedInMember.firstName} {loggedInMember.lastName}
              </h1>
              <p className="text-xs text-gray-500">{loggedInMember.email || loggedInMember.phone}</p>
            </div>

            <div className="bg-[#faf6f2] rounded-2xl p-4 text-left border border-[#eaddd3] space-y-2 text-xs text-gray-700">
              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="font-semibold text-gray-500">Hlavní role:</span>
                <span className="font-bold text-[#cb2f1d]">
                  {ROLE_LABELS[loggedInMember.roles?.[0] || 'zajemce']?.label || 'Člen'}
                </span>
              </div>
              {loggedInMember.city && (
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-500">Město:</span>
                  <span className="font-medium text-gray-800">{loggedInMember.city}</span>
                </div>
              )}
              {loggedInMember.volunteerHours !== undefined && (
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-500">Odpracované hodiny:</span>
                  <span className="font-bold text-emerald-700">{loggedInMember.volunteerHours} hod.</span>
                </div>
              )}
            </div>

            <div className="space-y-3 pt-2">
              <Link
                href={`/profil/${loggedInMember.id}`}
                className="w-full py-3.5 bg-[#cb2f1d] text-white rounded-xl text-sm font-bold hover:bg-[#a92011] transition shadow-xs flex items-center justify-center gap-2"
              >
                <span>Přejít do mého osobního profilu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2.5 bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold hover:bg-gray-200 transition flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Odhlásit se z profilu</span>
              </button>
            </div>
          </div>
        ) : (
          // Přihlašovací formulář pro člena
          <div className="bg-white rounded-3xl border border-[#eaddd3] p-7 sm:p-8 shadow-lg space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-[#cb2f1d]/10 text-[#cb2f1d] flex items-center justify-center mx-auto mb-2">
                <Lock className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-black text-[#43382d] tracking-tight">
                Přihlášení do osobního profilu
              </h1>
              <p className="text-xs text-gray-600">
                Každý člen má zabezpečený přístup výhradně ke svému vlastnímu profilu.
              </p>
            </div>

            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span className="font-medium leading-relaxed">{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1.5">
                  Váš e-mail <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setLoginError('');
                    }}
                    placeholder="vas.email@seznam.cz"
                    className={`${inputClasses} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1.5">
                  Přístupové heslo <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setLoginError('');
                    }}
                    placeholder="Zadejte heslo"
                    className={`${inputClasses} pl-10 pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600"
                    title={showPassword ? "Skrýt heslo" : "Zobrazit heslo"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 text-[11px] text-amber-900 leading-relaxed">
                💡 <strong>Přihlašujete se poprvé po importu?</strong> Zadejte svůj e-mail a zvolte si libovolné heslo (min. 4 znaky). Tímto heslem se váš profil automaticky uzamkne a nikdo jiný se do něj nedostane.
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3 bg-[#cb2f1d] text-white rounded-xl text-sm font-bold hover:bg-[#a92011] transition shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loggingIn ? 'Přihlašuji...' : 'Přihlásit se do mého profilu'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="border-t border-gray-100 pt-4 text-center space-y-2 text-xs">
              <p className="text-gray-500">
                Nemáte ještě vytvořený profil v Letokruhu?
              </p>
              <Link
                href="/dotaznik"
                className="font-bold text-[#cb2f1d] hover:underline inline-flex items-center gap-1"
              >
                <span>Vyplnit registrační dotazník</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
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
