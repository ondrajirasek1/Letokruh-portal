"use client";

import React, { useState, useEffect } from 'react';
import { Contact, ContactRole, ContactStatus, Organization } from '@/lib/types';
import { CANONICAL_ROLES, ROLE_GROUPS, sumHoursBySector } from '@/lib/roleSchema';
import SectorHoursEditor, { SectorHourRow, mapToSectorRows, sectorRowsToMap } from '@/components/SectorHoursEditor';
import RoleProfileFields, {
  ProfileFormValues,
  buildProfilePayloadForRoles,
  contactToProfileValues,
  createEmptyProfileValues,
} from '@/components/RoleProfileFields';
import {
  X,
  Trash2,
  Check,
  User,
  Info,
} from 'lucide-react';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  contact: Contact | null;
  organizations: Organization[];
  onSave: (contact: Partial<Contact> & { firstName: string; lastName: string }) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export default function ContactModal({
  isOpen,
  onClose,
  contact,
  onSave,
  onDelete,
}: ContactModalProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'admin'>('profile');

  // Jednotná pole profilu (100% shodná s dotazníkem a osobním profilem)
  const [profileValues, setProfileValues] = useState<ProfileFormValues>(createEmptyProfileValues);

  // Role a stav
  const [roles, setRoles] = useState<ContactRole[]>(['zajemce']);
  const [status, setStatus] = useState<ContactStatus>('novy_zajemce');
  const [organizationId, setOrganizationId] = useState('');
  const [organizationPosition, setOrganizationPosition] = useState('');
  const [tags, setTags] = useState('');

  // Koordinátorská a interní evidence
  const [sequenceNumber, setSequenceNumber] = useState('');
  const [ageCategory, setAgeCategory] = useState('');
  const [coordinatorName, setCoordinatorName] = useState('');
  const [coordinatorNote, setCoordinatorNote] = useState('');
  const [communicationStatus, setCommunicationStatus] = useState('Nová poptávka');
  const [healthCertificateStatus, setHealthCertificateStatus] = useState('ještě ne');
  const [criminalRecordStatus, setCriminalRecordStatus] = useState('ještě ne');
  const [childCertificateStatus, setChildCertificateStatus] = useState('ještě ne');
  const [introTrainingStatus, setIntroTrainingStatus] = useState('čeká');
  const [verificationCall, setVerificationCall] = useState('');
  const [supervision, setSupervision] = useState('');
  const [contractDate, setContractDate] = useState('');
  const [volunteerDistrict, setVolunteerDistrict] = useState('');
  const [connectionName, setConnectionName] = useState('');
  const [connectionHistory, setConnectionHistory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [targetGroup, setTargetGroup] = useState('');
  const [predefinedArea, setPredefinedArea] = useState('');
  const [mainVolunteerActivity, setMainVolunteerActivity] = useState('');
  const [otherActivities, setOtherActivities] = useState('');
  const [volunteerHours, setVolunteerHours] = useState<number | ''>('');
  const [sectorHourRows, setSectorHourRows] = useState<SectorHourRow[]>([]);
  const [grantNotes, setGrantNotes] = useState('');
  const [clientInterviewStatus, setClientInterviewStatus] = useState('');
  const [actionsEvents, setActionsEvents] = useState('');
  const [donorThankYouStatus, setDonorThankYouStatus] = useState('');
  const [ecomailTemplate, setEcomailTemplate] = useState('');

  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleProfileChange = <K extends keyof ProfileFormValues>(key: K, value: ProfileFormValues[K]) => {
    setProfileValues(prev => ({ ...prev, [key]: value }));
  };

  const handleSectorHoursChange = (nextRows: SectorHourRow[]) => {
    setSectorHourRows(nextRows);
    const map = sectorRowsToMap(nextRows);
    if (Object.keys(map).length > 0) {
      setVolunteerHours(sumHoursBySector(map));
    }
  };

  useEffect(() => {
    if (contact) {
      setProfileValues(contactToProfileValues(contact));
      setRoles(contact.roles && contact.roles.length > 0 ? contact.roles : ['zajemce']);
      setStatus(contact.status || 'novy_zajemce');
      setOrganizationId(contact.organizationId || '');
      setOrganizationPosition(contact.organizationPosition || '');
      setTags((contact.tags || []).join(', '));

      setSequenceNumber(contact.sequenceNumber || '');
      setAgeCategory(contact.ageCategory || '');
      setCoordinatorName(contact.coordinatorName || '');
      setCoordinatorNote(contact.coordinatorNote || '');
      setCommunicationStatus(contact.communicationStatus || 'V řešení');
      setHealthCertificateStatus(contact.healthCertificateStatus || 'ještě ne');
      setCriminalRecordStatus(contact.criminalRecordStatus || 'ještě ne');
      setChildCertificateStatus(contact.childCertificateStatus || 'ještě ne');
      setIntroTrainingStatus(contact.introTrainingStatus || (contact.training?.completed ? 'ano' : 'čeká'));
      setVerificationCall(contact.verificationCall || '');
      setSupervision(contact.supervision || '');
      setContractDate(contact.contractDate || '');
      setVolunteerDistrict(contact.volunteerDistrict || '');
      setConnectionName(contact.connectionName || '');
      setConnectionHistory(contact.connectionHistory || '');
      setStartDate(contact.startDate || '');
      setEndDate(contact.endDate || '');
      setTargetGroup(contact.targetGroup || '');
      setPredefinedArea(contact.predefinedArea || '');
      setMainVolunteerActivity(contact.mainVolunteerActivity || '');
      setOtherActivities(contact.otherActivities || '');
      setVolunteerHours(contact.volunteerHours !== undefined ? contact.volunteerHours : '');
      setSectorHourRows(mapToSectorRows(contact.volunteerHoursBySector));
      setGrantNotes(contact.grantNotes || '');
      setClientInterviewStatus(contact.clientInterviewStatus || '');
      setActionsEvents(contact.actionsEvents || '');
      setDonorThankYouStatus(contact.donorThankYouStatus || '');
      setEcomailTemplate(contact.ecomailTemplate || '');
    } else {
      setProfileValues(createEmptyProfileValues());
      setRoles(['zajemce']);
      setStatus('novy_zajemce');
      setOrganizationId('');
      setOrganizationPosition('');
      setTags('');

      setSequenceNumber('');
      setAgeCategory('');
      setCoordinatorName('');
      setCoordinatorNote('');
      setCommunicationStatus('Nový zájemce');
      setHealthCertificateStatus('ještě ne');
      setCriminalRecordStatus('ještě ne');
      setChildCertificateStatus('ještě ne');
      setIntroTrainingStatus('čeká');
      setVerificationCall('');
      setSupervision('');
      setContractDate('');
      setVolunteerDistrict('Praha 6');
      setConnectionName('');
      setConnectionHistory('');
      setStartDate('');
      setEndDate('');
      setTargetGroup('');
      setPredefinedArea('');
      setMainVolunteerActivity('');
      setOtherActivities('');
      setVolunteerHours('');
      setSectorHourRows([]);
      setGrantNotes('');
      setClientInterviewStatus('');
      setActionsEvents('');
      setDonorThankYouStatus('');
      setEcomailTemplate('');
    }
    setActiveTab('profile');
    setConfirmDelete(false);
  }, [contact, isOpen]);

  if (!isOpen) return null;

  const handleRoleToggle = (role: ContactRole) => {
    if (roles.includes(role)) {
      if (roles.length === 1) return;
      setRoles(roles.filter(r => r !== role));
    } else {
      setRoles([...roles, role]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileValues.firstName.trim() && !profileValues.orgName.trim()) {
      alert('Vyplňte prosím alespoň jméno nebo název organizace');
      return;
    }

    setLoading(true);
    try {
      const profilePayload = buildProfilePayloadForRoles(roles, profileValues);
      const nextHoursBySector = sectorRowsToMap(sectorHourRows);
      const hasSectorBreakdown = Object.keys(nextHoursBySector).length > 0;
      const finalVolunteerHours = hasSectorBreakdown
        ? sumHoursBySector(nextHoursBySector)
        : volunteerHours !== ''
        ? Number(volunteerHours)
        : undefined;

      await onSave({
        ...contact,
        id: contact?.id,
        ...profilePayload,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        roles,
        status,
        organizationId: organizationId || undefined,
        organizationPosition: organizationPosition.trim() || undefined,
        sequenceNumber: sequenceNumber.trim() || undefined,
        ageCategory: ageCategory.trim() || undefined,
        coordinatorName: coordinatorName.trim() || undefined,
        coordinatorNote: coordinatorNote.trim() || undefined,
        communicationStatus: communicationStatus.trim() || undefined,
        healthCertificateStatus: healthCertificateStatus.trim() || undefined,
        criminalRecordStatus: criminalRecordStatus.trim() || undefined,
        childCertificateStatus: childCertificateStatus.trim() || undefined,
        introTrainingStatus: introTrainingStatus.trim() || undefined,
        verificationCall: verificationCall.trim() || undefined,
        supervision: supervision.trim() || undefined,
        contractDate: contractDate || undefined,
        volunteerDistrict: volunteerDistrict.trim() || undefined,
        connectionName: connectionName.trim() || undefined,
        connectionHistory: connectionHistory.trim() || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        targetGroup: targetGroup.trim() || undefined,
        predefinedArea: predefinedArea.trim() || undefined,
        mainVolunteerActivity: mainVolunteerActivity.trim() || undefined,
        otherActivities: otherActivities.trim() || undefined,
        volunteerHours: finalVolunteerHours,
        volunteerHoursBySector: hasSectorBreakdown ? nextHoursBySector : undefined,
        grantNotes: grantNotes.trim() || undefined,
        clientInterviewStatus:
          profilePayload.clientInterviewStatus || clientInterviewStatus.trim() || undefined,
        actionsEvents: actionsEvents.trim() || undefined,
        donorThankYouStatus: donorThankYouStatus.trim() || undefined,
        ecomailTemplate: ecomailTemplate.trim() || undefined,
        mb: profileValues.mb.trim() || undefined,
      });
      onClose();
    } catch (err: any) {
      alert('Chyba při ukládání: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = async () => {
    if (!contact?.id || !onDelete) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setLoading(true);
    try {
      await onDelete(contact.id);
      onClose();
    } catch (err: any) {
      alert('Chyba při mazání: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none bg-white text-gray-900 font-medium';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#eaddd3] w-full max-w-4xl overflow-hidden max-h-[94vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#faf6f2] border-b border-[#eaddd3] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#cb2f1d]/10 text-[#cb2f1d] flex items-center justify-center font-bold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#43382d]">
                {contact
                  ? `${contact.titleBefore || ''} ${contact.firstName} ${contact.lastName}`.trim()
                  : 'Nový kontakt'}
              </h2>
              <p className="text-xs text-gray-500">
                Sjednocený formulář databáze Letokruhu (registrační karta + evidence koordinátora)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-white rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Přepínač sekcí formuláře */}
        <div className="flex items-center border-b border-[#eaddd3] bg-gray-50/70 px-6 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'profile'
                ? 'border-[#cb2f1d] text-[#cb2f1d] bg-white rounded-t-lg'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
            <span>Registrační karta / Osobní profil</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'admin'
                ? 'border-[#cb2f1d] text-[#cb2f1d] bg-white rounded-t-lg'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
            <span>Interní záznam koordinátora (evidence &amp; smlouvy)</span>
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Výběr rolí rozdělený do 4 hlavních skupin */}
          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-[#43382d] uppercase tracking-wider">
              Role v systému (lze vybrat více – formulář níže se okamžitě přizpůsobí):
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ROLE_GROUPS.map(group => {
                const groupRoles = CANONICAL_ROLES.filter(r => r.group === group.id);
                return (
                  <div
                    key={group.id}
                    className="p-2.5 rounded-xl bg-[#faf6f2]/70 border border-[#eaddd3] space-y-1.5"
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      {group.label}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {groupRoles.map(role => {
                        const isSelected = roles.includes(role.id);
                        return (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => handleRoleToggle(role.id)}
                            className={`px-2.5 py-1 rounded-lg font-bold text-xs transition border flex items-center gap-1 ${
                              isSelected
                                ? `${role.badgeClass} ring-2 ring-offset-1 ring-gray-400 shadow-xs`
                                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3" />}
                            <span>{role.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TAB 1: REGISTRAČNÍ KARTA / OSOBNÍ PROFIL (100% shodné s online dotazníkem a profilem) */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div className="bg-amber-50/70 border border-amber-200 p-3 rounded-xl flex items-center gap-2 text-amber-900 text-xs">
                <Info className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Shodné s online dotazníkem:</strong> Zde vidíte přesně stejná pole, zaškrtávací možnosti a časovou tabulku, které vyplňuje člen v dotazníku a ve svém profilu.
                </span>
              </div>

              <RoleProfileFields
                roles={roles}
                values={profileValues}
                onChange={handleProfileChange}
                mode="coordinator"
              />
            </div>
          )}

          {/* TAB 2: KOORDINÁTORSKÁ EVIDENCE & SMLOUVY (INTERNÍ) */}
          {activeTab === 'admin' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-700 mb-1">Pobočka (B/M)</label>
                  <select
                    value={profileValues.mb}
                    onChange={e => handleProfileChange('mb', e.target.value)}
                    className={inputCls}
                  >
                    <option value="">— Neurčeno —</option>
                    <option value="Bořislavka">Bořislavka (B)</option>
                    <option value="Michelská">Michelská (M)</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Pořadové číslo</label>
                  <input
                    type="text"
                    value={sequenceNumber}
                    onChange={e => setSequenceNumber(e.target.value)}
                    placeholder="např. 142"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Zpracoval/a (koordinátor)</label>
                  <input
                    type="text"
                    value={coordinatorName}
                    onChange={e => setCoordinatorName(e.target.value)}
                    placeholder="Tereza / Jana / Radka"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Stav komunikace</label>
                  <input
                    type="text"
                    value={communicationStatus}
                    onChange={e => setCommunicationStatus(e.target.value)}
                    placeholder="Čeká na schůzku / V řešení"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Stav v systému</label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value as ContactStatus)}
                    className={inputCls}
                  >
                    <option value="novy_zajemce">Nový zájemce</option>
                    <option value="aktivni">Aktivní</option>
                    <option value="neaktivni">Neaktivní</option>
                    <option value="pozastaveno">Pozastaveno</option>
                    <option value="archivovano">Archivováno</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Zdravotní posudek</label>
                  <input
                    type="text"
                    value={healthCertificateStatus}
                    onChange={e => setHealthCertificateStatus(e.target.value)}
                    placeholder="Dal / Čekáme / Nemá"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Trestní rejstřík</label>
                  <input
                    type="text"
                    value={criminalRecordStatus}
                    onChange={e => setCriminalRecordStatus(e.target.value)}
                    placeholder="Dodán / Čekáme"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Dětský certifikát</label>
                  <input
                    type="text"
                    value={childCertificateStatus}
                    onChange={e => setChildCertificateStatus(e.target.value)}
                    placeholder="Dodán / Neřeší se"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Vstupní školení</label>
                  <input
                    type="text"
                    value={introTrainingStatus}
                    onChange={e => setIntroTrainingStatus(e.target.value)}
                    placeholder="Ano / Čeká"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Podpis smlouvy (datum)</label>
                  <input
                    type="text"
                    value={contractDate}
                    onChange={e => setContractDate(e.target.value)}
                    placeholder="14.6.2022"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Lokalita dobrovolničení (MČ Praha)
                  </label>
                  <input
                    type="text"
                    value={volunteerDistrict}
                    onChange={e => setVolunteerDistrict(e.target.value)}
                    placeholder="Praha 6, Praha 7..."
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Věková kategorie (SEDO/JUDO)
                  </label>
                  <select
                    value={ageCategory}
                    onChange={e => setAgeCategory(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">— Neurčeno —</option>
                    <option value="SEDO">SEDO</option>
                    <option value="JUDO">JUDO</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Cílová skupina
                  </label>
                  <select
                    value={targetGroup}
                    onChange={e => setTargetGroup(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">— Vyberte —</option>
                    <option value="senioři">senioři</option>
                    <option value="děti">děti</option>
                    <option value="společník seniora">společník seniora</option>
                    <option value="interní pro Letokruh">interní pro Letokruh</option>
                    <option value="ostatní">ostatní</option>
                    {targetGroup &&
                      !['senioři', 'děti', 'společník seniora', 'interní pro Letokruh', 'ostatní'].includes(
                        targetGroup
                      ) && <option value={targetGroup}>{targetGroup}</option>}
                  </select>
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Místo dobrovolničení (přijímající org. / klient)
                  </label>
                  <input
                    type="text"
                    value={connectionName}
                    onChange={e => setConnectionName(e.target.value)}
                    placeholder="Domov Elišky Purkyňové / paní Nováková"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none bg-white font-bold text-emerald-800"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Začátek propojení</label>
                  <input
                    type="text"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    placeholder="1.9.2022"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Konec propojení</label>
                  <input
                    type="text"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    placeholder="30.6.2023"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Jiné činnosti – možnosti (sloučené z tabulek)
                  </label>
                  <input
                    type="text"
                    value={otherActivities}
                    onChange={e => setOtherActivities(e.target.value)}
                    placeholder="Oblast, hlavní činnost, jiné možnosti..."
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Historie předešlých propojení
                  </label>
                  <textarea
                    rows={2}
                    value={connectionHistory}
                    onChange={e => setConnectionHistory(e.target.value)}
                    placeholder="Archiv předchozích míst dobrovolničení..."
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Dobrovolnické hodiny</label>
                  <input
                    type="number"
                    step="0.5"
                    value={volunteerHours}
                    onChange={e => setVolunteerHours(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="42"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Supervize</label>
                  <input
                    type="text"
                    value={supervision}
                    onChange={e => setSupervision(e.target.value)}
                    placeholder="Datum / účast"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Akce</label>
                  <input
                    type="text"
                    value={actionsEvents}
                    onChange={e => setActionsEvents(e.target.value)}
                    placeholder="Vánoční setkání, školení..."
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-12">
                  <SectorHoursEditor
                    rows={sectorHourRows}
                    onChange={handleSectorHoursChange}
                    datalistId="modal-sector-suggestions"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Ověřovací telefonát</label>
                  <input
                    type="text"
                    value={verificationCall}
                    onChange={e => setVerificationCall(e.target.value)}
                    placeholder="Proběhl / Datum / Poznámka"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Poděkování / Potvrzení o daru</label>
                  <input
                    type="text"
                    value={donorThankYouStatus}
                    onChange={e => setDonorThankYouStatus(e.target.value)}
                    placeholder="Odesláno / Čeká (pro dárce)"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Šablona ECOMAIL</label>
                  <input
                    type="text"
                    value={ecomailTemplate}
                    onChange={e => setEcomailTemplate(e.target.value)}
                    placeholder="Název šablony v Ecomailu"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Vstupní rozhovor s klientem (souhrn)
                  </label>
                  <input
                    type="text"
                    value={clientInterviewStatus}
                    onChange={e => setClientInterviewStatus(e.target.value)}
                    placeholder="Vyplňuje se strukturovaně na kartě Registrační karta"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-600 mb-1">Dotace / štítky</label>
                  <input
                    type="text"
                    value={grantNotes}
                    onChange={e => setGrantNotes(e.target.value)}
                    placeholder="Poznámky k dotacím..."
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-12">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Poznámky a doporučení koordinátora dobrovolníků
                  </label>
                  <textarea
                    rows={3}
                    value={coordinatorNote}
                    onChange={e => setCoordinatorNote(e.target.value)}
                    placeholder="Záznam schůzky, doporučení koordinátora, historie..."
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
            {contact?.id && onDelete ? (
              <button
                type="button"
                onClick={handleDeleteClick}
                className="px-3 py-2 text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{confirmDelete ? 'Opravdu smazat?' : 'Smazat kontakt'}</span>
              </button>
            ) : (
              <div></div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                Zrušit
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 text-xs font-bold bg-[#cb2f1d] text-white hover:bg-[#a92011] rounded-lg transition shadow-xs disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? 'Ukládám...' : 'Uložit do databáze'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
