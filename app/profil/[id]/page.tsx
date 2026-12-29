"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { contactsService } from '@/lib/contactsService';
import { Contact, ContactRole, ContactStatus, ROLE_LABELS, STATUS_LABELS } from '@/lib/types';
import { calculateAge, getSortedHoursBySector, getTrainingBadgeMeta, isFieldEnabledForRoles, sumHoursBySector } from '@/lib/roleSchema';
import SectorHoursEditor, { SectorHourRow, mapToSectorRows, sectorRowsToMap } from '@/components/SectorHoursEditor';
import RoleProfileFields, {
  ProfileFormValues,
  buildProfilePayloadForRoles,
  contactToProfileValues,
  createEmptyProfileValues,
} from '@/components/RoleProfileFields';
import {
  User,
  Heart,
  ArrowLeft,
  CheckCircle2,
  Save,
  ShieldCheck,
  Lock,
  LogOut,
  AlertCircle,
  ClipboardCheck,
  Building2,
  Clock,
  FileText,
  PhoneCall,
} from 'lucide-react';

interface AdminFormValues {
  sequenceNumber: string;
  ageCategory: string;
  connectionName: string;
  volunteerDistrict: string;
  targetGroup: string;
  otherActivities: string;
  connectionHistory: string;
  contractDate: string;
  startDate: string;
  endDate: string;
  introTrainingStatus: string;
  verificationCall: string;
  supervision: string;
  healthCertificateStatus: string;
  criminalRecordStatus: string;
  childCertificateStatus: string;
  volunteerHours: string;
  actionsEvents: string;
  donorThankYouStatus: string;
  communicationStatus: string;
  status: ContactStatus;
  coordinatorName: string;
  grantNotes: string;
  coordinatorNote: string;
}

function createEmptyAdminValues(): AdminFormValues {
  return {
    sequenceNumber: '',
    ageCategory: '',
    connectionName: '',
    volunteerDistrict: '',
    targetGroup: '',
    otherActivities: '',
    connectionHistory: '',
    contractDate: '',
    startDate: '',
    endDate: '',
    introTrainingStatus: '',
    verificationCall: '',
    supervision: '',
    healthCertificateStatus: '',
    criminalRecordStatus: '',
    childCertificateStatus: '',
    volunteerHours: '',
    actionsEvents: '',
    donorThankYouStatus: '',
    communicationStatus: '',
    status: 'aktivni',
    coordinatorName: '',
    grantNotes: '',
    coordinatorNote: '',
  };
}

function contactToAdminValues(c: Contact): AdminFormValues {
  return {
    sequenceNumber: c.sequenceNumber || '',
    ageCategory: c.ageCategory || '',
    connectionName: c.connectionName || '',
    volunteerDistrict: c.volunteerDistrict || '',
    targetGroup: c.targetGroup || '',
    otherActivities: c.otherActivities || '',
    connectionHistory: c.connectionHistory || '',
    contractDate: c.contractDate || '',
    startDate: c.startDate || '',
    endDate: c.endDate || '',
    introTrainingStatus: c.introTrainingStatus || (c.training?.completed ? 'ano' : ''),
    verificationCall: c.verificationCall || '',
    supervision: c.supervision || '',
    healthCertificateStatus: c.healthCertificateStatus || '',
    criminalRecordStatus: c.criminalRecordStatus || '',
    childCertificateStatus: c.childCertificateStatus || '',
    volunteerHours: c.volunteerHours !== undefined ? String(c.volunteerHours) : '',
    actionsEvents: c.actionsEvents || '',
    donorThankYouStatus: c.donorThankYouStatus || '',
    communicationStatus: c.communicationStatus || '',
    status: c.status || 'aktivni',
    coordinatorName: c.coordinatorName || '',
    grantNotes: c.grantNotes || '',
    coordinatorNote: c.coordinatorNote || '',
  };
}

function getInitials(firstName: string, lastName: string, orgName: string): string {
  const cleanFirst = firstName.trim();
  const cleanLast = lastName.trim();
  if (cleanFirst && cleanLast) {
    return `${cleanFirst[0]}${cleanLast[0]}`.toUpperCase();
  }
  const source = cleanFirst || cleanLast || orgName.trim();
  if (!source) return '?';
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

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

  // Levý sloupec: osobní údaje člena (shodné s dotazníkem pro danou roli)
  const [formValues, setFormValues] = useState<ProfileFormValues>(createEmptyProfileValues);

  // Pravý sloupec: informace a evidence pro Letokruh (editovatelné v režimu koordinátora)
  const [adminValues, setAdminValues] = useState<AdminFormValues>(createEmptyAdminValues);
  const [sectorHourRows, setSectorHourRows] = useState<SectorHourRow[]>([]);

  // Změna hesla v profilu
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);

  const inputClasses =
    'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none text-gray-900 bg-white placeholder:text-gray-400 font-medium transition shadow-2xs';

  const handleFieldChange = <K extends keyof ProfileFormValues>(key: K, value: ProfileFormValues[K]) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
  };

  const handleAdminChange = <K extends keyof AdminFormValues>(key: K, value: AdminFormValues[K]) => {
    setAdminValues(prev => ({ ...prev, [key]: value }));
  };

  const handleSectorHoursChange = (nextRows: SectorHourRow[]) => {
    setSectorHourRows(nextRows);
    const map = sectorRowsToMap(nextRows);
    if (Object.keys(map).length > 0) {
      setAdminValues(prev => ({ ...prev, volunteerHours: String(sumHoursBySector(map)) }));
    }
  };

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
          setFormValues(contactToProfileValues(found));
          setAdminValues(contactToAdminValues(found));
          setSectorHourRows(mapToSectorRows(found.volunteerHoursBySector));
        }
      } catch (err) {
        console.error('Failed to load contact:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [contactId]);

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

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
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
      const rolePayload = buildProfilePayloadForRoles(contact.roles, formValues);
      const nextHoursBySector = sectorRowsToMap(sectorHourRows);
      const hasSectorBreakdown = Object.keys(nextHoursBySector).length > 0;
      const parsedHours = hasSectorBreakdown
        ? sumHoursBySector(nextHoursBySector)
        : adminValues.volunteerHours.trim() === ''
        ? undefined
        : parseFloat(adminValues.volunteerHours.replace(',', '.'));

      const updateData: Partial<Contact> & { firstName: string; lastName: string } = {
        ...contact,
        ...rolePayload,
        ...(isCoordinatorQuery
          ? {
              mb: formValues.mb.trim() || undefined,
              sequenceNumber: adminValues.sequenceNumber.trim() || undefined,
              ageCategory: adminValues.ageCategory.trim() || undefined,
              connectionName: adminValues.connectionName.trim() || undefined,
              volunteerDistrict: adminValues.volunteerDistrict.trim() || undefined,
              targetGroup: adminValues.targetGroup.trim() || undefined,
              otherActivities: adminValues.otherActivities.trim() || undefined,
              connectionHistory: adminValues.connectionHistory.trim() || undefined,
              contractDate: adminValues.contractDate.trim() || undefined,
              startDate: adminValues.startDate.trim() || undefined,
              endDate: adminValues.endDate.trim() || undefined,
              introTrainingStatus: adminValues.introTrainingStatus.trim() || undefined,
              verificationCall: adminValues.verificationCall.trim() || undefined,
              supervision: adminValues.supervision.trim() || undefined,
              healthCertificateStatus: adminValues.healthCertificateStatus.trim() || undefined,
              criminalRecordStatus: adminValues.criminalRecordStatus.trim() || undefined,
              childCertificateStatus: adminValues.childCertificateStatus.trim() || undefined,
              volunteerHours: parsedHours !== undefined && !isNaN(parsedHours) ? parsedHours : undefined,
              volunteerHoursBySector: hasSectorBreakdown ? nextHoursBySector : undefined,
              actionsEvents: adminValues.actionsEvents.trim() || undefined,
              donorThankYouStatus: adminValues.donorThankYouStatus.trim() || undefined,
              communicationStatus: adminValues.communicationStatus.trim() || undefined,
              status: adminValues.status,
              coordinatorName: adminValues.coordinatorName.trim() || undefined,
              grantNotes: adminValues.grantNotes.trim() || undefined,
              coordinatorNote: adminValues.coordinatorNote.trim() || undefined,
            }
          : {}),
      };

      if (newPassword) {
        updateData.password = newPassword.trim();
      }

      const updated = await contactsService.saveContact(updateData);

      setContact(updated);
      setFormValues(contactToProfileValues(updated));
      setAdminValues(contactToAdminValues(updated));
      setSectorHourRows(mapToSectorRows(updated.volunteerHoursBySector));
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

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#faf6f2] flex flex-col justify-between font-sans">
        <header className="border-b border-[#eaddd3] bg-white sticky top-0 z-30 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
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
              <h1 className="text-2xl font-black text-[#43382d]">Tento osobní profil je chráněn</h1>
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
                  onChange={e => setAuthEmail(e.target.value)}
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
                  onChange={e => setAuthPassword(e.target.value)}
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
                Zpět na přihlášení &rarr;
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

  const contactRoles = (contact.roles && contact.roles.length > 0 ? contact.roles : ['zajemce']) as ContactRole[];
  const primaryRole = contactRoles[0];
  const roleMeta = ROLE_LABELS[primaryRole] || ROLE_LABELS.zajemce;
  const activeStatus = isCoordinatorQuery ? adminValues.status : contact.status;
  const statusMeta = STATUS_LABELS[activeStatus] || STATUS_LABELS.aktivni;

  const showRoleField = (key: string) => isFieldEnabledForRoles(key, contactRoles);
  const computedAge = showRoleField('age') ? calculateAge(formValues.birthDate) || contact.age : undefined;

  const isContractSigned = Boolean((isCoordinatorQuery ? adminValues.contractDate : contact.contractDate)?.trim());
  const trainingMeta = getTrainingBadgeMeta(
    isCoordinatorQuery ? adminValues.introTrainingStatus : contact.introTrainingStatus,
    contact.training?.completed
  );
  const displayInitials = getInitials(formValues.firstName, formValues.lastName, formValues.orgName);
  const displayName =
    [formValues.titleBefore, formValues.firstName, formValues.lastName].filter(Boolean).join(' ') ||
    formValues.orgName ||
    'Kontakt';

  const isVolunteerLike = contactRoles.some(
    r => r === 'aktivni_dobrovolnik' || r === 'neaktivni_dobrovolnik' || r === 'zajemce' || r === 'dobrovolnik'
  );
  const isDonorOrPartner = contactRoles.some(r => r === 'darce' || r === 'partner');

  return (
    <div className="min-h-screen bg-[#faf6f2] flex flex-col justify-between font-sans">
      {/* Horní hlavička */}
      <header className="border-b border-[#eaddd3] bg-white sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#cb2f1d] flex items-center justify-center text-white font-black text-xl shadow-xs">
              L
            </div>
            <div>
              <span className="font-bold text-lg text-[#43382d] tracking-tight">LETOKRUH</span>
              <span className="text-xs text-gray-500 block leading-tight">
                {isCoordinatorQuery ? 'Detail kontaktu – režim koordinátora' : 'Osobní profil člena'}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {saveSuccess && (
              <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Uloženo!</span>
              </div>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave()}
              className="px-4 py-2 bg-[#cb2f1d] text-white rounded-xl text-xs font-bold hover:bg-[#a92011] transition shadow-xs disabled:opacity-50 flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Ukládám...' : 'Uložit změny'}</span>
            </button>

            {isCoordinatorQuery ? (
              <Link
                href="/dashboard"
                className="text-xs font-semibold text-gray-600 hover:text-[#cb2f1d] transition flex items-center gap-1 whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Zpět do CRM</span>
              </Link>
            ) : (
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Odhlásit</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hlavní obsah – široký layout pro 2 stejně velké sloupce */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full flex-1 space-y-5">
        {/* Karta hlavičky profilu */}
        <div className="bg-white rounded-2xl border border-[#eaddd3] p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#cb2f1d]/10 text-[#cb2f1d] font-black text-xl flex items-center justify-center border border-[#cb2f1d]/20 shrink-0">
              {displayInitials}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-[#43382d]">{displayName}</h1>
                {contactRoles.map(r => {
                  const rMeta = ROLE_LABELS[r] || roleMeta;
                  return (
                    <span
                      key={r}
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${rMeta.color}`}
                    >
                      {rMeta.label}
                    </span>
                  );
                })}
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${statusMeta.color}`}>
                  {statusMeta.label}
                </span>
                {(isCoordinatorQuery ? adminValues.ageCategory : contact.ageCategory) && (
                  <span className="text-xs px-2 py-0.5 rounded-md font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
                    {(isCoordinatorQuery ? adminValues.ageCategory : contact.ageCategory)?.toUpperCase()}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-3 flex-wrap">
                {computedAge !== undefined && (
                  <span>
                    Věk: <strong className="text-gray-800">{computedAge} let</strong>
                  </span>
                )}
                {(isCoordinatorQuery ? adminValues.sequenceNumber : contact.sequenceNumber) && (
                  <span>
                    Poř. č.: <strong className="text-gray-800">#{isCoordinatorQuery ? adminValues.sequenceNumber : contact.sequenceNumber}</strong>
                  </span>
                )}
                {(isCoordinatorQuery ? adminValues.connectionName : contact.connectionName) && (
                  <span>
                    Místo / propojení:{' '}
                    <strong className="text-emerald-800">
                      {isCoordinatorQuery ? adminValues.connectionName : contact.connectionName}
                    </strong>
                  </span>
                )}
                {formValues.city && (
                  <span>
                    Město: <strong className="text-gray-800">{formValues.city}</strong>
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Rychlé stavové indikátory vpravo v hlavičce */}
          <div className="flex items-center gap-2 flex-wrap text-xs font-bold">
            <span
              className={`px-3 py-1.5 rounded-xl border ${
                isContractSigned
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              Smlouva: {isContractSigned ? `Podepsáno (${isCoordinatorQuery ? adminValues.contractDate : contact.contractDate})` : 'Nepodepsáno'}
            </span>
            {isVolunteerLike && (
              <span className={`px-3 py-1.5 rounded-xl border ${trainingMeta.badgeClass}`}>
                Školení: {trainingMeta.state === 'done' ? `✓ ${trainingMeta.label}` : trainingMeta.label}
              </span>
            )}
          </div>
        </div>

        {/* 2 STEJNĚ VELKÉ SLOUPCE: Vlevo osobní údaje | Vpravo informace pro Letokruh */}
        <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start text-xs">
          {/* LEVÝ SLOUPEC (50%): OSOBNÍ INFORMACE O ČLENOVI */}
          <div className="bg-white rounded-2xl border border-[#eaddd3] p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-400"></span>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#43382d]">
                  Osobní informace o členovi ({roleMeta.label})
                </h2>
              </div>
              <span className="text-[11px] text-gray-500">Jméno, kontakt, bydliště, dotazník</span>
            </div>

            <RoleProfileFields
              roles={contactRoles}
              values={formValues}
              onChange={handleFieldChange}
              mode={isCoordinatorQuery ? 'coordinator' : 'profile'}
            />

            {/* Sekce: Změna přístupového hesla (pro přihlášeného člena) */}
            {!isCoordinatorQuery && (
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
                          onChange={e => setNewPassword(e.target.value)}
                          placeholder="Zadejte nové heslo"
                          className={inputClasses}
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-gray-700 mb-1">Potvrzení nového hesla</label>
                        <input
                          type="password"
                          value={confirmNewPassword}
                          onChange={e => setConfirmNewPassword(e.target.value)}
                          placeholder="Zopakujte nové heslo"
                          className={inputClasses}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {passwordChangeSuccess && (
                  <p className="text-xs text-emerald-700 font-bold mt-2">✓ Heslo bylo úspěšně změněno!</p>
                )}
              </div>
            )}

            <div className="pt-3 border-t border-gray-100 flex items-center justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 bg-[#cb2f1d] text-white rounded-xl font-bold hover:bg-[#a92011] transition shadow-xs disabled:opacity-50 flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Ukládám změny...' : 'Uložit osobní údaje'}</span>
              </button>
            </div>
          </div>

          {/* PRAVÝ SLOUPEC (50%): INFORMACE PRO LETOKRUH */}
          <div className="bg-white rounded-2xl border border-[#eaddd3] p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#43382d]">
                  Informace pro Letokruh (evidence &amp; spolupráce)
                </h2>
              </div>
              <span className="text-[11px] text-gray-500">
                {isCoordinatorQuery ? 'Editovatelné koordinátorem' : 'Přehled spolupráce'}
              </span>
            </div>

            {isCoordinatorQuery ? (
              <div className="space-y-5">
                {/* 1. Působení a činnost */}
                <div className="space-y-3 bg-[#faf6f2]/70 p-4 rounded-xl border border-[#eaddd3]">
                  <h3 className="font-bold text-xs text-[#43382d] flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-[#cb2f1d]" />
                    Kde působí &amp; jakou činnost vykonává
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-6 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">
                        Místo dobrovolničení (org. / klient)
                      </label>
                      <input
                        type="text"
                        value={adminValues.connectionName}
                        onChange={e => handleAdminChange('connectionName', e.target.value)}
                        placeholder="Domov / jméno klienta"
                        className={inputClasses}
                      />
                    </div>
                    <div className="sm:col-span-6 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">
                        Lokalita dobrovolničení (MČ Praha)
                      </label>
                      <input
                        type="text"
                        value={adminValues.volunteerDistrict}
                        onChange={e => handleAdminChange('volunteerDistrict', e.target.value)}
                        placeholder="Praha 6, Praha 4..."
                        className={inputClasses}
                      />
                    </div>

                    <div className="sm:col-span-5 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Cílová skupina</label>
                      <select
                        value={adminValues.targetGroup}
                        onChange={e => handleAdminChange('targetGroup', e.target.value)}
                        className={inputClasses}
                      >
                        <option value="">— Vyberte —</option>
                        <option value="senioři">senioři</option>
                        <option value="děti">děti</option>
                        <option value="společník seniora">společník seniora</option>
                        <option value="interní pro Letokruh">interní pro Letokruh</option>
                        <option value="ostatní">ostatní</option>
                        {adminValues.targetGroup &&
                          !['senioři', 'děti', 'společník seniora', 'interní pro Letokruh', 'ostatní'].includes(
                            adminValues.targetGroup
                          ) && <option value={adminValues.targetGroup}>{adminValues.targetGroup}</option>}
                      </select>
                    </div>

                    <div className="sm:col-span-3 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">SEDO/JUDO</label>
                      <select
                        value={adminValues.ageCategory}
                        onChange={e => handleAdminChange('ageCategory', e.target.value)}
                        className={inputClasses}
                      >
                        <option value="">—</option>
                        <option value="SEDO">SEDO</option>
                        <option value="JUDO">JUDO</option>
                      </select>
                    </div>

                    <div className="sm:col-span-4 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Pořadové číslo</label>
                      <input
                        type="text"
                        value={adminValues.sequenceNumber}
                        onChange={e => handleAdminChange('sequenceNumber', e.target.value)}
                        placeholder="např. 142"
                        className={inputClasses}
                      />
                    </div>

                    <div className="sm:col-span-12 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">
                        Jiné činnosti – možnosti / oblast
                      </label>
                      <input
                        type="text"
                        value={adminValues.otherActivities}
                        onChange={e => handleAdminChange('otherActivities', e.target.value)}
                        placeholder="Doprovody, předčítání, administrativa..."
                        className={inputClasses}
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Smlouva, termíny & kontrolní telefonát */}
                <div className="space-y-3 bg-[#faf6f2]/70 p-4 rounded-xl border border-[#eaddd3]">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="font-bold text-xs text-[#43382d] flex items-center gap-1.5">
                      <PhoneCall className="w-4 h-4 text-[#cb2f1d]" />
                      Smlouva, začátek / konec &amp; kontrola
                    </h3>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                        isContractSigned
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}
                    >
                      {isContractSigned ? '✓ Smlouva podepsána' : 'Smlouva nepodepsána'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-4 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Podpis smlouvy (datum)</label>
                      <input
                        type="text"
                        value={adminValues.contractDate}
                        onChange={e => handleAdminChange('contractDate', e.target.value)}
                        placeholder="např. 14.6.2025"
                        className={inputClasses}
                      />
                    </div>
                    <div className="sm:col-span-4 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Začátek propojení</label>
                      <input
                        type="text"
                        value={adminValues.startDate}
                        onChange={e => handleAdminChange('startDate', e.target.value)}
                        placeholder="např. 1.9.2025"
                        className={inputClasses}
                      />
                    </div>
                    <div className="sm:col-span-4 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Konec propojení</label>
                      <input
                        type="text"
                        value={adminValues.endDate}
                        onChange={e => handleAdminChange('endDate', e.target.value)}
                        placeholder="zatím trvá"
                        className={inputClasses}
                      />
                    </div>

                    <div className="sm:col-span-6 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">
                        Kontrolní / ověřovací telefonát
                      </label>
                      <input
                        type="text"
                        value={adminValues.verificationCall}
                        onChange={e => handleAdminChange('verificationCall', e.target.value)}
                        placeholder="Kdy je potřeba / proběhl dne..."
                        className={inputClasses}
                      />
                    </div>
                    <div className="sm:col-span-6 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Supervize</label>
                      <input
                        type="text"
                        value={adminValues.supervision}
                        onChange={e => handleAdminChange('supervision', e.target.value)}
                        placeholder="Datum / termín supervize"
                        className={inputClasses}
                      />
                    </div>

                    <div className="sm:col-span-6 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Vstupní školení</label>
                      <input
                        type="text"
                        value={adminValues.introTrainingStatus}
                        onChange={e => handleAdminChange('introTrainingStatus', e.target.value)}
                        placeholder="Ano / Čeká / datum"
                        className={inputClasses}
                      />
                    </div>
                    <div className="sm:col-span-6 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Pobočka (M/B)</label>
                      <select
                        value={formValues.mb}
                        onChange={e => handleFieldChange('mb', e.target.value)}
                        className={inputClasses}
                      >
                        <option value="">— Neurčeno —</option>
                        <option value="Bořislavka">Bořislavka (B)</option>
                        <option value="Michelská">Michelská (M)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 3. Dokumenty (pro dobrovolníky) */}
                {isVolunteerLike && (
                  <div className="space-y-3 bg-[#faf6f2]/70 p-4 rounded-xl border border-[#eaddd3]">
                    <h3 className="font-bold text-xs text-[#43382d] flex items-center gap-1.5">
                      <ClipboardCheck className="w-4 h-4 text-[#cb2f1d]" />
                      Dokumenty dobrovolníka
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="flex flex-col justify-end">
                        <label className="block font-semibold text-gray-700 mb-1">Zdravotní posudek</label>
                        <input
                          type="text"
                          value={adminValues.healthCertificateStatus}
                          onChange={e => handleAdminChange('healthCertificateStatus', e.target.value)}
                          placeholder="Dal / ještě ne"
                          className={inputClasses}
                        />
                      </div>
                      <div className="flex flex-col justify-end">
                        <label className="block font-semibold text-gray-700 mb-1">Trestní rejstřík</label>
                        <input
                          type="text"
                          value={adminValues.criminalRecordStatus}
                          onChange={e => handleAdminChange('criminalRecordStatus', e.target.value)}
                          placeholder="Dal / ještě ne"
                          className={inputClasses}
                        />
                      </div>
                      <div className="flex flex-col justify-end">
                        <label className="block font-semibold text-gray-700 mb-1">Dětský certifikát</label>
                        <input
                          type="text"
                          value={adminValues.childCertificateStatus}
                          onChange={e => handleAdminChange('childCertificateStatus', e.target.value)}
                          placeholder="Dal / neřeší se"
                          className={inputClasses}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. Hodiny, stav a koordinátor */}
                <div className="space-y-3 bg-[#faf6f2]/70 p-4 rounded-xl border border-[#eaddd3]">
                  <h3 className="font-bold text-xs text-[#43382d] flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#cb2f1d]" />
                    Hodiny, akce &amp; stav komunikace
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-4 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Dobrovolnické hodiny</label>
                      <input
                        type="text"
                        value={adminValues.volunteerHours}
                        onChange={e => handleAdminChange('volunteerHours', e.target.value)}
                        placeholder="0"
                        className={inputClasses}
                      />
                    </div>
                    <div className="sm:col-span-4 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Stav v systému</label>
                      <select
                        value={adminValues.status}
                        onChange={e => handleAdminChange('status', e.target.value as ContactStatus)}
                        className={inputClasses}
                      >
                        <option value="novy_zajemce">Nový zájemce</option>
                        <option value="aktivni">Aktivní</option>
                        <option value="neaktivni">Neaktivní</option>
                        <option value="pozastaveno">Pozastaveno</option>
                        <option value="archivovano">Archivováno</option>
                      </select>
                    </div>
                    <div className="sm:col-span-4 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Zpracoval/a (koordinátor)</label>
                      <input
                        type="text"
                        value={adminValues.coordinatorName}
                        onChange={e => handleAdminChange('coordinatorName', e.target.value)}
                        placeholder="Jméno koordinátora"
                        className={inputClasses}
                      />
                    </div>

                    <div className="sm:col-span-6 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Stav komunikace</label>
                      <input
                        type="text"
                        value={adminValues.communicationStatus}
                        onChange={e => handleAdminChange('communicationStatus', e.target.value)}
                        placeholder="Aktuální stav + datum"
                        className={inputClasses}
                      />
                    </div>
                    <div className="sm:col-span-6 flex flex-col justify-end">
                      <label className="block font-semibold text-gray-700 mb-1">Akce</label>
                      <input
                        type="text"
                        value={adminValues.actionsEvents}
                        onChange={e => handleAdminChange('actionsEvents', e.target.value)}
                        placeholder="Účast na akcích..."
                        className={inputClasses}
                      />
                    </div>

                    <div className="sm:col-span-12">
                      <SectorHoursEditor
                        rows={sectorHourRows}
                        onChange={handleSectorHoursChange}
                        datalistId="profil-sector-suggestions"
                      />
                    </div>

                    {isDonorOrPartner && (
                      <div className="sm:col-span-12 flex flex-col justify-end">
                        <label className="block font-semibold text-gray-700 mb-1">
                          Odeslání poděkování a Potvrzení o daru
                        </label>
                        <input
                          type="text"
                          value={adminValues.donorThankYouStatus}
                          onChange={e => handleAdminChange('donorThankYouStatus', e.target.value)}
                          placeholder="Odesláno / Čeká"
                          className={inputClasses}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* 5. Historie propojení a interní poznámky */}
                <div className="space-y-3 bg-[#faf6f2]/70 p-4 rounded-xl border border-[#eaddd3]">
                  <h3 className="font-bold text-xs text-[#43382d] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#cb2f1d]" />
                    Historie předešlých propojení &amp; poznámky
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">
                        Historie předešlých propojení
                      </label>
                      <textarea
                        rows={2}
                        value={adminValues.connectionHistory}
                        onChange={e => handleAdminChange('connectionHistory', e.target.value)}
                        placeholder="Archiv předchozích míst dobrovolničení..."
                        className={inputClasses}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">
                        Poznámka koordinátora
                      </label>
                      <textarea
                        rows={3}
                        value={adminValues.coordinatorNote}
                        onChange={e => handleAdminChange('coordinatorNote', e.target.value)}
                        placeholder="Interní poznámky, doporučení, historie komunikace..."
                        className={inputClasses}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Dotace / štítky</label>
                      <input
                        type="text"
                        value={adminValues.grantNotes}
                        onChange={e => handleAdminChange('grantNotes', e.target.value)}
                        placeholder="Dotační poznámky..."
                        className={inputClasses}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
                  {saveSuccess && (
                    <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Změny uloženy!
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition shadow-xs disabled:opacity-50 flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Ukládám...' : 'Uložit všechny údaje'}</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Člen (ne-koordinátor) vidí přehledný stav spolupráce v režimu čtení */
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] text-emerald-800 font-semibold block">
                      Místo dobrovolničení / propojení:
                    </span>
                    <span className="text-sm font-bold text-emerald-950">
                      {contact.connectionName || 'Zatím nespárováno (v řešení koordinátora)'}
                    </span>
                  </div>
                  <Heart className="w-5 h-5 text-emerald-600 shrink-0" />
                </div>

                <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                  <div className="flex justify-between px-4 py-2.5 bg-white">
                    <span className="text-gray-600">Smlouva:</span>
                    <strong className={isContractSigned ? 'text-emerald-700' : 'text-amber-700'}>
                      {isContractSigned ? `Podepsáno (${contact.contractDate})` : 'Čeká na podpis'}
                    </strong>
                  </div>
                  {showRoleField('mb') && (
                    <div className="flex justify-between px-4 py-2.5 bg-gray-50/50">
                      <span className="text-gray-600">Pobočka (M/B):</span>
                      <strong className="text-gray-800">{contact.mb || '—'}</strong>
                    </div>
                  )}
                  {showRoleField('volunteerDistrict') && (
                    <div className="flex justify-between px-4 py-2.5 bg-white">
                      <span className="text-gray-600">Lokalita dobrovolničení:</span>
                      <strong className="text-gray-800">{contact.volunteerDistrict || contact.district || '—'}</strong>
                    </div>
                  )}
                  {showRoleField('targetGroup') && (
                    <div className="flex justify-between px-4 py-2.5 bg-gray-50/50">
                      <span className="text-gray-600">Cílová skupina:</span>
                      <strong className="text-gray-800">{contact.targetGroup || '—'}</strong>
                    </div>
                  )}
                  {showRoleField('ageCategory') && (
                    <div className="flex justify-between px-4 py-2.5 bg-white">
                      <span className="text-gray-600">Kategorie (SEDO/JUDO):</span>
                      <strong className="text-gray-800">{contact.ageCategory || '—'}</strong>
                    </div>
                  )}
                  <div className="flex justify-between px-4 py-2.5 bg-gray-50/50">
                    <span className="text-gray-600">Začátek propojení:</span>
                    <strong className="text-gray-800">{contact.startDate || '—'}</strong>
                  </div>
                  <div className="flex justify-between px-4 py-2.5 bg-white">
                    <span className="text-gray-600">Konec propojení:</span>
                    <strong className="text-gray-800">{contact.endDate || 'Trvá'}</strong>
                  </div>
                  {showRoleField('introTrainingStatus') && (
                    <div className="flex justify-between px-4 py-2.5 bg-gray-50/50">
                      <span className="text-gray-600">Vstupní školení:</span>
                      <strong className={trainingMeta.textClass}>
                        {trainingMeta.state === 'done' ? `✓ ${trainingMeta.label}` : trainingMeta.label}
                      </strong>
                    </div>
                  )}
                  {showRoleField('supervision') && (
                    <div className="flex justify-between px-4 py-2.5 bg-white">
                      <span className="text-gray-600">Supervize:</span>
                      <strong className="text-gray-800">{contact.supervision || '—'}</strong>
                    </div>
                  )}
                  {showRoleField('volunteerHours') && (
                    <div className="px-4 py-2.5 bg-emerald-50/50 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700 font-semibold">Dobrovolnické hodiny celkem:</span>
                        <span className="font-black text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-md text-xs">
                          {contact.volunteerHours !== undefined ? `${contact.volunteerHours} h` : '0 h'}
                        </span>
                      </div>
                      {getSortedHoursBySector(contact.volunteerHoursBySector).length > 0 && (
                        <div className="pt-1 border-t border-emerald-200/60 space-y-1">
                          <span className="text-[11px] font-semibold text-emerald-900 block">
                            Rozpis podle odvětví:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {getSortedHoursBySector(contact.volunteerHoursBySector).map(([sector, hrs]) => (
                              <span
                                key={sector}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-xs text-gray-800"
                              >
                                <span>{sector}:</span>
                                <strong className="text-emerald-700">{hrs} h</strong>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {showRoleField('actionsEvents') && (
                    <div className="flex justify-between px-4 py-2.5 bg-white">
                      <span className="text-gray-600">Akce:</span>
                      <strong className="text-gray-800">{contact.actionsEvents || '—'}</strong>
                    </div>
                  )}
                </div>

                {showRoleField('coordinatorName') && (
                  <div className="bg-[#faf6f2] rounded-xl border border-[#eaddd3] p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-[#43382d] font-bold">
                      <ShieldCheck className="w-4 h-4 text-[#cb2f1d]" />
                      <span>Váš koordinátor Letokruhu</span>
                    </div>
                    <p className="text-gray-600">
                      Garantem tohoto kontaktu je koordinátor:{' '}
                      <strong className="text-[#43382d]">{contact.coordinatorName || 'Tým Letokruh'}</strong>.
                    </p>
                    <p className="text-[11px] text-gray-500">
                      Máte dotaz nebo potřebujete cokoliv upravit? Napište nám na{' '}
                      <a href="mailto:koordinator@letokruh.eu" className="text-[#cb2f1d] underline">
                        koordinator@letokruh.eu
                      </a>
                      .
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </form>
      </main>

      {/* Patička */}
      <footer className="border-t border-[#eaddd3] bg-white py-6 text-center text-xs text-gray-500">
        <p>© {new Date().getFullYear()} Spolek Letokruh – Pomáháme seniorům i dobrovolníkům najít společnou cestu.</p>
      </footer>
    </div>
  );
}
