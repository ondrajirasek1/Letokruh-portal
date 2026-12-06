"use client";

import React, { useState, useEffect } from 'react';
import { Contact, ContactRole, ContactStatus, Organization, ROLE_LABELS, STATUS_LABELS } from '@/lib/types';
import { CANONICAL_ROLES, CanonicalRole, calculateAge } from '@/lib/roleSchema';
import {
  X,
  Trash2,
  Check,
  User,
  Mail,
  Phone,
  MapPin,
  Building,
  GraduationCap,
  Calendar,
  FileText,
  Clock,
  Heart,
  ShieldCheck,
  Info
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
  organizations,
  onSave,
  onDelete,
}: ContactModalProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'admin'>('profile');

  // Základní osobní profil
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [titleBefore, setTitleBefore] = useState('');
  const [orgName, setOrgName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [rc, setRc] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [zip, setZip] = useState('');
  const [website, setWebsite] = useState('');
  const [secondaryContact, setSecondaryContact] = useState('');
  const [newsletter, setNewsletter] = useState(true);

  // Dotazníková pole profilu (vyplňuje člen)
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
  const [tags, setTags] = useState('');

  // Role a stav
  const [roles, setRoles] = useState<ContactRole[]>(['zajemce']);
  const [status, setStatus] = useState<ContactStatus>('novy_zajemce');
  const [organizationId, setOrganizationId] = useState('');
  const [organizationPosition, setOrganizationPosition] = useState('');

  // Koordinátorská a interní evidence
  const [sequenceNumber, setSequenceNumber] = useState('');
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
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [predefinedArea, setPredefinedArea] = useState('');
  const [mainVolunteerActivity, setMainVolunteerActivity] = useState('');
  const [otherActivities, setOtherActivities] = useState('');
  const [volunteerHours, setVolunteerHours] = useState<number | ''>('');
  const [grantNotes, setGrantNotes] = useState('');
  const [clientInterviewStatus, setClientInterviewStatus] = useState('');
  const [actionsEvents, setActionsEvents] = useState('');
  const [donorThankYouStatus, setDonorThankYouStatus] = useState('');
  const [ecomailTemplate, setEcomailTemplate] = useState('');
  const [mb, setMb] = useState('');

  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Automatický výpočet věku z data narození
  const computedAge = calculateAge(birthDate);

  useEffect(() => {
    if (contact) {
      setFirstName(contact.firstName || '');
      setLastName(contact.lastName || '');
      setTitleBefore(contact.titleBefore || '');
      setOrgName(contact.orgName || contact.organizationName || '');
      setEmail(contact.email || '');
      setPhone(contact.phone || '');
      setBirthDate(contact.birthDate || '');
      setRc(contact.rc || '');
      setStreet(contact.street || '');
      setCity(contact.city || '');
      setDistrict(contact.district || '');
      setZip(contact.zip || '');
      setWebsite(contact.website || '');
      setSecondaryContact(contact.secondaryContact || '');
      setNewsletter(contact.newsletter !== undefined ? contact.newsletter : true);

      setEducation(contact.education || '');
      setProfession(contact.profession || '');
      setInterests(contact.interests || '');
      setMotivationVolunteering(contact.motivationVolunteering || '');
      setReasonNeedsVolunteer(contact.reasonNeedsVolunteer || '');
      setGenderPreference(contact.genderPreference || '');
      setHeardAboutUs(contact.heardAboutUs || '');
      setVolunteeredBefore(typeof contact.volunteeredBefore === 'string' ? contact.volunteeredBefore : (contact.volunteeredBefore ? 'ano' : 'ještě ne'));
      setLimitations(contact.limitations || '');
      setRecommendations(contact.recommendations || '');
      setInterestArea(contact.interestArea || '');
      setRegularity(contact.regularity || 'pravidelně');
      setAvailabilityTime(contact.availabilityTime || '');
      setAvailabilitySchedule(contact.availabilitySchedule || '');
      setDobroklubMemberInterest(contact.dobroklubMemberInterest || false);
      setNotes(contact.notes || '');
      setTags((contact.tags || []).join(', '));

      setRoles(contact.roles && contact.roles.length > 0 ? contact.roles : ['zajemce']);
      setStatus(contact.status || 'novy_zajemce');
      setOrganizationId(contact.organizationId || '');
      setOrganizationPosition(contact.organizationPosition || '');

      setSequenceNumber(contact.sequenceNumber || '');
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
      setStartDate(contact.startDate || '');
      setEndDate(contact.endDate || '');
      setPredefinedArea(contact.predefinedArea || '');
      setMainVolunteerActivity(contact.mainVolunteerActivity || '');
      setOtherActivities(contact.otherActivities || '');
      setVolunteerHours(contact.volunteerHours !== undefined ? contact.volunteerHours : '');
      setGrantNotes(contact.grantNotes || '');
      setClientInterviewStatus(contact.clientInterviewStatus || '');
      setActionsEvents(contact.actionsEvents || '');
      setDonorThankYouStatus(contact.donorThankYouStatus || '');
      setEcomailTemplate(contact.ecomailTemplate || '');
      setMb(contact.mb || '');
    } else {
      // Nový kontakt
      setFirstName('');
      setLastName('');
      setTitleBefore('');
      setOrgName('');
      setEmail('');
      setPhone('');
      setBirthDate('');
      setRc('');
      setStreet('');
      setCity('Praha 6');
      setDistrict('Břevnov');
      setZip('');
      setWebsite('');
      setSecondaryContact('');
      setNewsletter(true);

      setEducation('');
      setProfession('');
      setInterests('');
      setMotivationVolunteering('');
      setReasonNeedsVolunteer('');
      setGenderPreference('');
      setHeardAboutUs('');
      setVolunteeredBefore('ještě ne');
      setLimitations('');
      setRecommendations('');
      setInterestArea('');
      setRegularity('pravidelně');
      setAvailabilityTime('');
      setAvailabilitySchedule('');
      setDobroklubMemberInterest(false);
      setNotes('');
      setTags('');

      setRoles(['zajemce']);
      setStatus('novy_zajemce');
      setOrganizationId('');
      setOrganizationPosition('');

      setSequenceNumber('');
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
      setStartDate('');
      setEndDate('');
      setPredefinedArea('');
      setMainVolunteerActivity('');
      setOtherActivities('');
      setVolunteerHours('');
      setGrantNotes('');
      setClientInterviewStatus('');
      setActionsEvents('');
      setDonorThankYouStatus('');
      setEcomailTemplate('');
      setMb('');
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
    if (!firstName.trim() && !orgName.trim()) {
      alert('Vyplňte prosím alespoň jméno nebo název organizace');
      return;
    }

    setLoading(true);
    try {
      await onSave({
        id: contact?.id,
        firstName: firstName.trim() || orgName.trim(),
        lastName: lastName.trim(),
        titleBefore: titleBefore.trim() || undefined,
        orgName: orgName.trim() || undefined,
        organizationName: orgName.trim() || undefined,
        email: email.trim(),
        phone: phone.trim(),
        birthDate: birthDate || undefined,
        age: computedAge,
        rc: rc.trim() || undefined,
        street: street.trim(),
        city: city.trim(),
        district: district.trim(),
        zip: zip.trim(),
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
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        roles,
        status,
        organizationId: organizationId || undefined,
        organizationPosition: organizationPosition.trim() || undefined,
        sequenceNumber: sequenceNumber.trim() || undefined,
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
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        predefinedArea: predefinedArea.trim() || undefined,
        mainVolunteerActivity: mainVolunteerActivity.trim() || undefined,
        otherActivities: otherActivities.trim() || undefined,
        volunteerHours: volunteerHours !== '' ? Number(volunteerHours) : undefined,
        grantNotes: grantNotes.trim() || undefined,
        clientInterviewStatus: clientInterviewStatus.trim() || undefined,
        actionsEvents: actionsEvents.trim() || undefined,
        donorThankYouStatus: donorThankYouStatus.trim() || undefined,
        ecomailTemplate: ecomailTemplate.trim() || undefined,
        mb: mb.trim() || undefined,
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
                {contact ? `${contact.titleBefore || ''} ${contact.firstName} ${contact.lastName}`.trim() : 'Nový kontakt'}
              </h2>
              <p className="text-xs text-gray-500">
                Sjednocený formulář databáze Letokruhu (role a profil)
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
            <span>Osobní profil (vyplňuje člen online / dotazník)</span>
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
            <span>Interní záznam koordinátora (evidence & smlouvy)</span>
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Výběr rolí */}
          <div>
            <label className="block text-xs font-bold text-[#43382d] mb-2 uppercase tracking-wider">
              Role v systému (lze vybrat více):
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CANONICAL_ROLES.map(role => {
                const isSelected = roles.includes(role.id);
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleRoleToggle(role.id)}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs transition border flex items-center gap-1.5 ${
                      isSelected
                        ? `${role.badgeClass} ring-2 ring-offset-1 ring-gray-400 shadow-xs`
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    <span>{role.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TAB 1: OSOBNÍ PROFIL (ŽLUTÁ POLÍČKA) */}
          {activeTab === 'profile' && (
            <div className="space-y-5">
              <div className="bg-amber-50/70 border border-amber-200 p-3 rounded-xl flex items-center gap-2 text-amber-900 text-xs">
                <Info className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Žlutá políčka:</strong> Tyto údaje může dobrovolník, klient či partner v budoucnu vyplnit a aktualizovat sám online ve svém profilu či registračním dotazníku.
                </span>
              </div>

              {/* Jméno a základní identita */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-gray-600 mb-1">Titul</label>
                  <input
                    type="text"
                    value={titleBefore}
                    onChange={(e) => setTitleBefore(e.target.value)}
                    placeholder="Mgr."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Jméno <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Alena"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Příjmení <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Kovářová"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-600 mb-1">Název organizace / firmy</label>
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="Domov Sue Ryder / Seznam.cz..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Datum narození</label>
                  <input
                    type="text"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    placeholder="14.5.1998 nebo 1998-05-14"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">
                    Věk <span className="text-[10px] text-emerald-600 font-bold">(Automaticky)</span>
                  </label>
                  <input
                    type="text"
                    disabled
                    value={computedAge ? `${computedAge} let` : 'Zadejte datum narození'}
                    className="w-full px-3 py-2 bg-gray-100 font-bold text-gray-700 border border-gray-200 rounded-lg"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Rodné číslo (RČ)</label>
                  <input
                    type="text"
                    value={rc}
                    onChange={(e) => setRc(e.target.value)}
                    placeholder="985514/1234"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Telefon</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+420 777 123 456"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alena@seznam.cz"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>
              </div>

              {/* Bydliště a adresa */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-gray-100">
                <div className="sm:col-span-5 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-600 mb-1">Ulice a č.p.</label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Bělohorská 120"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>
                <div className="sm:col-span-3 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-600 mb-1">Město</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Praha 6"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-600 mb-1">Městská část</label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Břevnov"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-col justify-end">
                  <label className="block font-semibold text-gray-600 mb-1">PSČ</label>
                  <input
                    type="text"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    placeholder="169 00"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>
              </div>

              {/* Dotazníkové informace člena */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-gray-100">
                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-600 mb-1">Webová stránka (www)</label>
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-600 mb-1">Další kontaktní osoba</label>
                  <input
                    type="text"
                    value={secondaryContact}
                    onChange={(e) => setSecondaryContact(e.target.value)}
                    placeholder="Jméno a telefon na rodinu / zástupce"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Vzdělání (nejvyšší ukončené)</label>
                  <input
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="VŠ / SŠ / Odborné"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Profese</label>
                  <input
                    type="text"
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    placeholder="Učitelka / Účetní / Student"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Zájmy a koníčky</label>
                  <input
                    type="text"
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="Četba, procházky, zvířata..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-600 mb-1">Motivace – proč chce dobrovolničit</label>
                  <textarea
                    rows={2}
                    value={motivationVolunteering}
                    onChange={(e) => setMotivationVolunteering(e.target.value)}
                    placeholder="Ráda bych pomohla osamělému seniorovi..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-600 mb-1">Důvod – proč chce dobrovolníka (pro klienty/org)</label>
                  <textarea
                    rows={2}
                    value={reasonNeedsVolunteer}
                    onChange={(e) => setReasonNeedsVolunteer(e.target.value)}
                    placeholder="Doprovod na procházky, povídání, předčítání..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Preference pohlaví</label>
                  <input
                    type="text"
                    value={genderPreference}
                    onChange={(e) => setGenderPreference(e.target.value)}
                    placeholder="Žena / Muž / Je to jedno"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Jak se o nás dozvěděl/a</label>
                  <input
                    type="text"
                    value={heardAboutUs}
                    onChange={(e) => setHeardAboutUs(e.target.value)}
                    placeholder="Web / Facebook / Doporučení"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Dobrovolničil/a už?</label>
                  <input
                    type="text"
                    value={volunteeredBefore}
                    onChange={(e) => setVolunteeredBefore(e.target.value)}
                    placeholder="Ano / Ještě ne"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Časové možnosti</label>
                  <input
                    type="text"
                    value={availabilitySchedule}
                    onChange={(e) => setAvailabilitySchedule(e.target.value)}
                    placeholder="Úterý odpoledne / Víkendy"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-6 flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="newsletterCb"
                    checked={newsletter}
                    onChange={(e) => setNewsletter(e.target.checked)}
                    className="w-4 h-4 text-[#cb2f1d] rounded"
                  />
                  <label htmlFor="newsletterCb" className="font-semibold text-gray-700 cursor-pointer">
                    Odběr novinek a newsletteru (Ecomail)
                  </label>
                </div>

                <div className="sm:col-span-6 flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="dobroklubCb"
                    checked={dobroklubMemberInterest}
                    onChange={(e) => setDobroklubMemberInterest(e.target.checked)}
                    className="w-4 h-4 text-[#cb2f1d] rounded"
                  />
                  <label htmlFor="dobroklubCb" className="font-semibold text-gray-700 cursor-pointer">
                    Zájem o členství v Dobroklubu
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: KOORDINÁTORSKÁ EVIDENCE & SMLOUVY (INTERNÍ) */}
          {activeTab === 'admin' && (
            <div className="space-y-5">
              <div className="bg-blue-50/70 border border-blue-200 p-3 rounded-xl flex items-center gap-2 text-blue-900 text-xs">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  <strong>Interní správa koordinátora:</strong> Tyto položky spravují pouze koordinátoři Letokruhu (stav náboru, kontroly rejstříků, smlouvy, hodiny a párování).
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-700 mb-1">Pobočka (B/M)</label>
                  <select
                    value={mb}
                    onChange={(e) => setMb(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none bg-white text-gray-900 font-medium"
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
                    onChange={(e) => setSequenceNumber(e.target.value)}
                    placeholder="např. 142"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Zpracoval/a (koordinátor)</label>
                  <input
                    type="text"
                    value={coordinatorName}
                    onChange={(e) => setCoordinatorName(e.target.value)}
                    placeholder="Tereza / Jana / Radka"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Stav komunikace</label>
                  <input
                    type="text"
                    value={communicationStatus}
                    onChange={(e) => setCommunicationStatus(e.target.value)}
                    placeholder="Čeká na schůzku / V řešení"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Stav v systému</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ContactStatus)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  >
                    <option value="novy_zajemce">Nový zájemce</option>
                    <option value="aktivni">Aktivní</option>
                    <option value="neaktivni">Neaktivní</option>
                    <option value="pozastaveno">Pozastaveno</option>
                    <option value="archivovano">Archivováno</option>
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Zdravotní posudek</label>
                  <input
                    type="text"
                    value={healthCertificateStatus}
                    onChange={(e) => setHealthCertificateStatus(e.target.value)}
                    placeholder="Dal / Čekáme / Nemá"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Trestní rejstřík</label>
                  <input
                    type="text"
                    value={criminalRecordStatus}
                    onChange={(e) => setCriminalRecordStatus(e.target.value)}
                    placeholder="Dodán / Čekáme"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Dětský certifikát</label>
                  <input
                    type="text"
                    value={childCertificateStatus}
                    onChange={(e) => setChildCertificateStatus(e.target.value)}
                    placeholder="Dodán / Neřeší se"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Vstupní školení</label>
                  <input
                    type="text"
                    value={introTrainingStatus}
                    onChange={(e) => setIntroTrainingStatus(e.target.value)}
                    placeholder="Ano / Čeká"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Podpis smlouvy (datum)</label>
                  <input
                    type="text"
                    value={contractDate}
                    onChange={(e) => setContractDate(e.target.value)}
                    placeholder="14.6.2022"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Místo dobrovolnictví (MČ Praha)</label>
                  <input
                    type="text"
                    value={volunteerDistrict}
                    onChange={(e) => setVolunteerDistrict(e.target.value)}
                    placeholder="Praha 6, Praha 7..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-semibold text-gray-600 mb-1">Propojení (Jméno klienta / dobrovolníka)</label>
                  <input
                    type="text"
                    value={connectionName}
                    onChange={(e) => setConnectionName(e.target.value)}
                    placeholder="paní Nováková / pan Dvořák"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none font-bold text-emerald-800"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Začátek činnosti</label>
                  <input
                    type="text"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    placeholder="1.9.2022"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-600 mb-1">Konec činnosti</label>
                  <input
                    type="text"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    placeholder="30.6.2023"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Dobrovolnické hodiny</label>
                  <input
                    type="number"
                    value={volunteerHours}
                    onChange={(e) => setVolunteerHours(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="42"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Vstupní rozhovor s klientem</label>
                  <input
                    type="text"
                    value={clientInterviewStatus}
                    onChange={(e) => setClientInterviewStatus(e.target.value)}
                    placeholder="Proběhl 12.8.2022"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Akce</label>
                  <input
                    type="text"
                    value={actionsEvents}
                    onChange={(e) => setActionsEvents(e.target.value)}
                    placeholder="Vánoční setkání, školení..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Ověřovací telefonát</label>
                  <input
                    type="text"
                    value={verificationCall}
                    onChange={(e) => setVerificationCall(e.target.value)}
                    placeholder="Proběhl / Datum / Poznámka"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Poděkování / Potvrzení o daru</label>
                  <input
                    type="text"
                    value={donorThankYouStatus}
                    onChange={(e) => setDonorThankYouStatus(e.target.value)}
                    placeholder="Odesláno / Čeká (pro dárce)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-semibold text-gray-600 mb-1">Šablona ECOMAIL</label>
                  <input
                    type="text"
                    value={ecomailTemplate}
                    onChange={(e) => setEcomailTemplate(e.target.value)}
                    placeholder="Název šablony v Ecomailu"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                </div>

                <div className="sm:col-span-12">
                  <label className="block font-semibold text-gray-600 mb-1">Poznámka koordinátora (jak vyřízeno, historie)</label>
                  <textarea
                    rows={3}
                    value={coordinatorNote || notes}
                    onChange={(e) => {
                      setCoordinatorNote(e.target.value);
                      setNotes(e.target.value);
                    }}
                    placeholder="Záznam schůzky, požadavky na doučování, zdravotní specifika..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none"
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
            ) : <div></div>}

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
