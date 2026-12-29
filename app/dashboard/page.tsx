"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ContactModal from '@/components/ContactModal';
import OrganizationModal from '@/components/OrganizationModal';
import CsvImportModal from '@/components/CsvImportModal';
import { contactsService } from '@/lib/contactsService';
import { Contact, Organization, ContactRole, ROLE_LABELS, STATUS_LABELS } from '@/lib/types';
import {
  CANONICAL_ROLES,
  ROLE_GROUPS,
  RoleGroup,
  CanonicalRole,
  calculateAge,
  getMultiValues,
  getSectorBadgeClass,
  getSortedHoursBySector,
  getTableColumnsForRole,
  getTrainingBadgeMeta,
} from '@/lib/roleSchema';
import {
  Users,
  UserPlus,
  Building2,
  Plus,
  Search,
  Download,
  UploadCloud,
  Mail,
  Phone,
  GraduationCap,
  MapPin,
  CheckCircle2,
  Clock,
  Heart,
  Edit2,
  Trash2,
  Building,
  Sparkles,
  ExternalLink,
  Database
} from 'lucide-react';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'contacts' | 'organizations' | 'import'>('contacts');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtry
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<RoleGroup | 'all'>('all');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedBranch, setSelectedBranch] = useState<string>('all');
  const [selectedAgeCategory, setSelectedAgeCategory] = useState<string>('all');
  const [selectedSector, setSelectedSector] = useState<string>('all');
  const [onlyUntrained, setOnlyUntrained] = useState(false);

  // Modální okna
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [syncingFirebase, setSyncingFirebase] = useState(false);
  const [syncMessage, setSyncMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Načtení dat
  const loadData = async () => {
    try {
      const [cntList, orgList] = await Promise.all([
        contactsService.getContacts(),
        contactsService.getOrganizations()
      ]);
      setContacts(cntList);
      setOrganizations(orgList);
    } catch (err) {
      console.error('Failed loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Pomocná funkce pro ověření příslušnosti k roli (vč. zpětné kompatibility)
  const contactMatchesRole = (c: Contact, roleId: string): boolean => {
    if (roleId === 'all') return true;
    const roles = c.roles || [];
    if (roles.includes(roleId as ContactRole)) return true;
    if (roleId === 'aktivni_dobrovolnik') {
      return roles.includes('aktivni_dobrovolnik') || (roles.includes('dobrovolnik') && c.status === 'aktivni');
    }
    if (roleId === 'neaktivni_dobrovolnik') {
      return roles.includes('neaktivni_dobrovolnik') || (roles.includes('dobrovolnik') && c.status === 'neaktivni');
    }
    if (roleId === 'zajemce') {
      return roles.includes('zajemce') || (roles.includes('dobrovolnik') && (c.status === 'novy_zajemce' || !c.contractDate));
    }
    if (roleId === 'organizace') {
      return roles.includes('organizace') || roles.includes('organizace_kontakt');
    }
    if (roleId === 'media') {
      return roles.includes('media') || roles.includes('novinar');
    }
    if (roleId === 'statni_sprava') {
      return roles.includes('statni_sprava');
    }
    if (roleId === 'ostatni') {
      return roles.includes('ostatni');
    }
    if (roleId === 'pratele_letokruhu') {
      return roles.includes('pratele_letokruhu') || roles.includes('fanousek');
    }
    return false;
  };

  const contactMatchesGroup = (c: Contact, groupId: RoleGroup | 'all'): boolean => {
    if (groupId === 'all') return true;
    const groupRoles = CANONICAL_ROLES.filter(r => r.group === groupId);
    return groupRoles.some(r => contactMatchesRole(c, r.id));
  };

  // Metriky pro přehled
  const metrics = useMemo(() => {
    const totalContacts = contacts.length;
    const zajemci = contacts.filter(c => contactMatchesRole(c, 'zajemce')).length;
    const activeVolunteers = contacts.filter(c => contactMatchesRole(c, 'aktivni_dobrovolnik')).length;
    const inactiveVolunteers = contacts.filter(c => contactMatchesRole(c, 'neaktivni_dobrovolnik')).length;
    const clients = contacts.filter(c => contactMatchesRole(c, 'prijimajici_osoba')).length;
    const donors = contacts.filter(c => contactMatchesRole(c, 'darce')).length;
    const totalOrgs = organizations.length + contacts.filter(c => contactMatchesRole(c, 'organizace')).length;

    return {
      totalContacts,
      zajemci,
      activeVolunteers,
      inactiveVolunteers,
      clients,
      donors,
      totalOrgs
    };
  }, [contacts, organizations]);

  // Seznam unikátních městských částí / lokalit pro filtr
  const districts = useMemo(() => {
    const set = new Set<string>();
    contacts.forEach(c => {
      getMultiValues(c.volunteerDistricts, c.volunteerDistrict).forEach(d => set.add(d));
      if (c.district?.trim()) set.add(c.district.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'cs'));
  }, [contacts]);

  // Seznam unikátních odvětví / cílových skupin (včetně klíčů z rozpisu hodin)
  const sectors = useMemo(() => {
    const map = new Map<string, string>();
    const addSector = (raw?: string) => {
      const clean = (raw || '').trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (!map.has(key)) map.set(key, clean);
    };
    contacts.forEach(c => {
      getMultiValues(c.targetGroups, c.targetGroup).forEach(addSector);
      if (c.volunteerHoursBySector) {
        Object.keys(c.volunteerHoursBySector).forEach(addSector);
      }
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b, 'cs'));
  }, [contacts]);

  // Filtrování kontaktů
  const filteredContacts = useMemo(() => {
    return contacts.filter(c => {
      // Fulltext vyhledávání
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
        const haystack = [
          fullName,
          c.email,
          c.phone,
          c.city,
          c.district,
          c.volunteerDistrict,
          c.organizationName,
          c.orgName,
          c.connectionName,
          c.targetGroup,
          c.volunteerHoursBySector ? Object.keys(c.volunteerHoursBySector).join(' ') : '',
          c.ageCategory,
          c.sequenceNumber,
          c.otherActivities,
          c.notes,
          c.coordinatorNote,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(q)) {
          return false;
        }
      }

      // Filtr hlavní skupiny + konkrétní podkategorie role
      if (selectedRole !== 'all') {
        if (!contactMatchesRole(c, selectedRole)) {
          return false;
        }
      } else if (selectedGroup !== 'all') {
        if (!contactMatchesGroup(c, selectedGroup)) {
          return false;
        }
      }

      // Stav filtr
      if (selectedStatus !== 'all') {
        if (c.status !== selectedStatus) {
          return false;
        }
      }

      // Lokalita filtr
      if (selectedDistrict !== 'all') {
        const contactDistricts = getMultiValues(c.volunteerDistricts, c.volunteerDistrict);
        if (
          !contactDistricts.includes(selectedDistrict) &&
          c.district !== selectedDistrict
        ) {
          return false;
        }
      }

      // Pobočka filtr (B/M - Bořislavka / Michelská)
      if (selectedBranch !== 'all') {
        const cBranch = (c.mb || '').toLowerCase();
        if (selectedBranch === 'B') {
          if (!cBranch.includes('b') && !cBranch.includes('boř') && !cBranch.includes('bor')) return false;
        } else if (selectedBranch === 'M') {
          if (!cBranch.includes('m') && !cBranch.includes('mich')) return false;
        }
      }

      // Věková kategorie filtr (SEDO / JUDO)
      if (selectedAgeCategory !== 'all') {
        const cat = (c.ageCategory || '').toUpperCase();
        const hasTag = (c.tags || []).some(t => t.toUpperCase() === selectedAgeCategory);
        if (cat !== selectedAgeCategory && !hasTag) return false;
      }

      // Odvětví / cílová skupina (včetně rozpisu hodin podle odvětví)
      if (selectedSector !== 'all') {
        const targetNorm = selectedSector.toLowerCase();
        const matchesGroup = getMultiValues(c.targetGroups, c.targetGroup).some(
          g => g.trim().toLowerCase() === targetNorm
        );
        const matchesHoursSector = Boolean(
          c.volunteerHoursBySector &&
            Object.keys(c.volunteerHoursBySector).some(k => k.trim().toLowerCase() === targetNorm)
        );
        if (!matchesGroup && !matchesHoursSector) return false;
      }

      // Jen neproškolení dobrovolníci
      if (onlyUntrained) {
        const isVol =
          contactMatchesRole(c, 'aktivni_dobrovolnik') ||
          contactMatchesRole(c, 'zajemce') ||
          c.roles?.includes('dobrovolnik');
        const isTrained = getTrainingBadgeMeta(c.introTrainingStatus, c.training?.completed).state === 'done';
        if (!isVol || isTrained) {
          return false;
        }
      }

      return true;
    });
  }, [
    contacts,
    searchQuery,
    selectedGroup,
    selectedRole,
    selectedStatus,
    selectedDistrict,
    selectedBranch,
    selectedAgeCategory,
    selectedSector,
    onlyUntrained,
  ]);

  // Uložení kontaktu
  const handleSaveContact = async (contactData: any) => {
    const saved = await contactsService.saveContact(contactData);
    setContacts(prev => {
      const idx = prev.findIndex(c => c.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  };

  // Smazání kontaktu
  const handleDeleteContact = async (id: string) => {
    await contactsService.deleteContact(id);
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  // Uložení organizace
  const handleSaveOrganization = async (orgData: any) => {
    const saved = await contactsService.saveOrganization(orgData);
    setOrganizations(prev => {
      const idx = prev.findIndex(o => o.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  };

  // Export vyfiltrovaných kontaktů do CSV
  const handleExportCSV = () => {
    const csv = contactsService.exportToCSV(filteredContacts);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `letokruh_kontakty_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Nahrání všech lokálních kontaktů a organizací do Firebase Firestore
  const handleSyncToFirebase = async () => {
    setSyncingFirebase(true);
    setSyncMessage(null);
    try {
      const res = await contactsService.syncAllLocalToFirestore();
      if (res.error) {
        setSyncMessage({
          type: 'err',
          text: `Nepodařilo se nahrát do Firebase: ${res.error}`,
        });
      } else {
        setSyncMessage({
          type: 'ok',
          text: `Úspěšně nahráno do Firebase: ${res.contactsSynced} kontaktů a ${res.orgsSynced} organizací.`,
        });
        await loadData();
      }
    } finally {
      setSyncingFirebase(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf6f2] flex flex-col font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        contactsCount={contacts.length}
        orgsCount={organizations.length}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1">
        {/* KPI Metriky nahoře */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          <div className="bg-white p-4 rounded-2xl border border-[#eaddd3] shadow-xs">
            <div className="flex items-center justify-between text-gray-500 mb-1">
              <span className="text-xs font-semibold">Celkem v adresáři</span>
              <Users className="w-4 h-4 text-[#cb2f1d]" />
            </div>
            <div className="text-2xl font-black text-[#43382d]">{metrics.totalContacts}</div>
            <div className="text-[11px] text-gray-400 mt-0.5">Sjednocené záznamy</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#eaddd3] shadow-xs">
            <div className="flex items-center justify-between text-gray-500 mb-1">
              <span className="text-xs font-semibold">Aktivní dobrovolníci</span>
              <Heart className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-800">{metrics.activeVolunteers}</div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
              S platnou smlouvou
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#eaddd3] shadow-xs">
            <div className="flex items-center justify-between text-gray-500 mb-1">
              <span className="text-xs font-semibold">Zájemci o dobrovolnictví</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-amber-700">{metrics.zajemci}</div>
            <div className="text-[11px] text-amber-600 mt-0.5">V procesu náboru</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#eaddd3] shadow-xs">
            <div className="flex items-center justify-between text-gray-500 mb-1">
              <span className="text-xs font-semibold">Osoby přijímající</span>
              <Users className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-2xl font-black text-teal-800">{metrics.clients}</div>
            <div className="text-[11px] text-gray-400 mt-0.5">Klienti a senioři</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#eaddd3] shadow-xs">
            <div className="flex items-center justify-between text-gray-500 mb-1">
              <span className="text-xs font-semibold">Přijímající organizace</span>
              <Building2 className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-[#43382d]">{metrics.totalOrgs}</div>
            <div className="text-[11px] text-gray-400 mt-0.5">Spolupracující subjekty</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#eaddd3] shadow-xs">
            <div className="flex items-center justify-between text-gray-500 mb-1">
              <span className="text-xs font-semibold">Dárci a podporovatelé</span>
              <Heart className="w-4 h-4 text-rose-500" />
            </div>
            <div className="text-2xl font-black text-rose-700">{metrics.donors}</div>
            <div className="text-[11px] text-gray-400 mt-0.5">Klub přátel a sponzoři</div>
          </div>
        </div>

        {/* SEKCE 1: ADRESÁŘ KONTAKTŮ */}
        {activeTab === 'contacts' && (
          <div className="space-y-4">
            {/* Ovládací panel: Hledání, Filtry, Akční tlačítka */}
            <div className="bg-white p-4 rounded-2xl border border-[#eaddd3] shadow-xs space-y-3">
              <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
                {/* Fulltext vyhledávač */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Vyhledat v kontaktech (jméno, e-mail, telefon, městská část, organizace...)"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#cb2f1d] outline-none transition"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-gray-400 hover:text-gray-600 absolute right-3 top-3 font-semibold"
                    >
                      Smazat
                    </button>
                  )}
                </div>

                {/* Akční tlačítka */}
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => {
                      setEditingContact(null);
                      setIsContactModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2.5 bg-[#cb2f1d] text-white rounded-xl text-sm font-bold hover:bg-[#a92011] transition shadow-xs"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Přidat kontakt</span>
                  </button>

                  <button
                    onClick={() => setIsImportModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-2.5 bg-[#faf6f2] hover:bg-[#f3ebe4] text-[#43382d] border border-[#eaddd3] rounded-xl text-sm font-semibold transition"
                    title="Importovat z Google Sheets / CSV"
                  >
                    <UploadCloud className="w-4 h-4 text-[#cb2f1d]" />
                    <span className="hidden sm:inline">Import z tabulek</span>
                  </button>

                  <button
                    onClick={handleExportCSV}
                    className="flex items-center gap-1.5 px-3 py-2.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-xl text-sm font-semibold transition"
                    title="Exportovat do CSV"
                  >
                    <Download className="w-4 h-4 text-gray-600" />
                    <span className="hidden sm:inline">Export CSV</span>
                  </button>

                  <button
                    onClick={handleSyncToFirebase}
                    disabled={syncingFirebase}
                    className="flex items-center gap-1.5 px-3 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-sm font-semibold transition disabled:opacity-50"
                    title="Nahrát všechny aktuální kontakty a organizace do cloudové databáze Firebase Firestore"
                  >
                    <Database className="w-4 h-4 text-emerald-600" />
                    <span className="hidden sm:inline">
                      {syncingFirebase ? 'Nahrávám do Firebase...' : 'Nahrát do Firebase'}
                    </span>
                  </button>

                  <Link
                    href="/dotaznik"
                    className="flex items-center gap-1.5 px-3 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-sm font-semibold transition shadow-xs"
                    title="Otevřít veřejný online dotazník"
                  >
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span className="hidden sm:inline">Veřejný dotazník</span>
                  </Link>
                </div>
              </div>

              {syncMessage && (
                <div
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 border ${syncMessage.type === 'ok'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                >
                  <span>{syncMessage.text}</span>
                  <button
                    type="button"
                    onClick={() => setSyncMessage(null)}
                    className="text-xs underline opacity-75 hover:opacity-100"
                  >
                    Zavřít
                  </button>
                </div>
              )}

              {/* 2úrovňové přepínače rolí: 4 hlavní kategorie + podkategorie */}
              <div className="space-y-2">
                {/* 1. úroveň: 4 hlavní kategorie */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                  <button
                    onClick={() => {
                      setSelectedGroup('all');
                      setSelectedRole('all');
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap ${selectedGroup === 'all' && selectedRole === 'all'
                        ? 'bg-[#43382d] text-white shadow-xs'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                  >
                    Všechny role ({contacts.length})
                  </button>
                  {ROLE_GROUPS.map(group => {
                    const count = contacts.filter(c => contactMatchesGroup(c, group.id)).length;
                    const isGroupActive = selectedGroup === group.id;
                    return (
                      <button
                        key={group.id}
                        onClick={() => {
                          setSelectedGroup(group.id);
                          setSelectedRole('all');
                        }}
                        className={`px-3.5 py-1.5 rounded-lg font-bold transition whitespace-nowrap flex items-center gap-1.5 ${isGroupActive
                            ? 'bg-[#cb2f1d] text-white shadow-xs'
                            : 'bg-[#faf6f2] text-[#43382d] hover:bg-[#f2e8df] border border-[#eaddd3]'
                          }`}
                      >
                        <span>{group.label}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${isGroupActive ? 'bg-white/20 text-white' : 'bg-white text-gray-700 border border-[#eaddd3]'
                            }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* 2. úroveň: Podkategorie vybrané skupiny */}
                {selectedGroup !== 'all' && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pl-1 text-xs">
                    <span className="text-[11px] font-semibold text-gray-400 mr-1 whitespace-nowrap">
                      Podkategorie:
                    </span>
                    <button
                      onClick={() => setSelectedRole('all')}
                      className={`px-2.5 py-1 rounded-md font-bold transition whitespace-nowrap ${selectedRole === 'all'
                          ? 'bg-[#43382d] text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                      Vše v kategorii ({contacts.filter(c => contactMatchesGroup(c, selectedGroup)).length})
                    </button>
                    {CANONICAL_ROLES.filter(r => r.group === selectedGroup).map(role => {
                      const count = contacts.filter(c => contactMatchesRole(c, role.id)).length;
                      const isSelected = selectedRole === role.id;
                      return (
                        <button
                          key={role.id}
                          onClick={() => setSelectedRole(role.id)}
                          className={`px-2.5 py-1 rounded-md font-bold transition whitespace-nowrap flex items-center gap-1.5 border ${isSelected
                              ? `${role.badgeClass} ring-1 ring-gray-400 shadow-2xs`
                              : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'
                            }`}
                        >
                          <span>{role.shortLabel}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-black/5 text-gray-700">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Sekundární filtry: Pobočka, SEDO/JUDO, Lokalita, Stav, Školení */}
              <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-gray-100 text-xs text-gray-600">
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-amber-600" />
                  <span className="font-bold text-[#43382d]">Pobočka (B/M):</span>
                  <select
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    className="bg-amber-50/70 border border-amber-300 font-bold text-[#43382d] rounded-md px-2 py-1 outline-none text-xs"
                  >
                    <option value="all">Všechny pobočky (B i M)</option>
                    <option value="B">Bořislavka (B)</option>
                    <option value="M">Michelská (M)</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[#43382d]">SEDO/JUDO:</span>
                  <select
                    value={selectedAgeCategory}
                    onChange={(e) => setSelectedAgeCategory(e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded-md px-2 py-1 outline-none text-xs font-semibold text-gray-800"
                  >
                    <option value="all">Vše</option>
                    <option value="SEDO">SEDO</option>
                    <option value="JUDO">JUDO</option>
                  </select>
                </div>

                {sectors.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-[#43382d]">Odvětví:</span>
                    <select
                      value={selectedSector}
                      onChange={(e) => setSelectedSector(e.target.value)}
                      className="bg-gray-50 border border-gray-200 rounded-md px-2 py-1 outline-none text-xs font-semibold text-gray-800"
                    >
                      <option value="all">Všechna odvětví</option>
                      {sectors.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" />
                  <span>Lokalita:</span>
                  <select
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded-md px-2 py-1 outline-none text-xs"
                  >
                    <option value="all">Všechny městské části</option>
                    {districts.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span>Stav:</span>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded-md px-2 py-1 outline-none text-xs"
                  >
                    <option value="all">Všechny stavy</option>
                    <option value="aktivni">Aktivní</option>
                    <option value="novy_zajemce">Nový zájemce</option>
                    <option value="neaktivni">Neaktivní</option>
                    <option value="pozastaveno">Pozastaveno</option>
                  </select>
                </div>

                <label className="flex items-center gap-1.5 cursor-pointer font-medium ml-auto">
                  <input
                    type="checkbox"
                    checked={onlyUntrained}
                    onChange={(e) => setOnlyUntrained(e.target.checked)}
                    className="w-3.5 h-3.5 text-[#cb2f1d] rounded-xs"
                  />
                  <span>Pouze neproškolení</span>
                </label>
              </div>
            </div>

            {/* Informační karta pro aktivní roli */}
            {selectedRole !== 'all' && (() => {
              const currentMeta = CANONICAL_ROLES.find(r => r.id === selectedRole);
              if (!currentMeta) return null;
              return (
                <div className="bg-[#faf6f2] border border-[#eaddd3] p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-lg font-bold ${currentMeta.badgeClass}`}>
                      {currentMeta.label}
                    </span>
                    <span className="text-gray-600 hidden md:inline">{currentMeta.description}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500">
                    <span>
                      Tabulka přizpůsobena roli: <strong className="text-[#43382d]">{currentMeta.shortLabel}</strong>
                    </span>
                    <span className="bg-white border border-[#eaddd3] text-[#43382d] font-bold px-2 py-0.5 rounded text-[11px]">
                      {filteredContacts.length} členů
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* TABULKA KONTAKTŮ - DYNAMICKY PŘIZPŮSOBENÁ ROLI */}
            <div className="bg-white rounded-2xl border border-[#eaddd3] shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#faf6f2] text-[11px] font-bold text-[#43382d] uppercase tracking-wider border-b border-[#eaddd3]">
                    <tr>
                      {getTableColumnsForRole(selectedRole as any).map(col => (
                        <th key={col.key} className="py-3 px-3 whitespace-nowrap">
                          {col.label}
                        </th>
                      ))}
                      <th className="py-3 px-3 text-right whitespace-nowrap sticky right-0 bg-[#faf6f2] shadow-[-6px_0_10px_-6px_rgba(67,56,45,0.12)]">
                        Profil / Akce
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {loading ? (
                      <tr>
                        <td colSpan={12} className="py-12 text-center text-gray-500">
                          Načítám kontakty z databáze...
                        </td>
                      </tr>
                    ) : filteredContacts.length === 0 ? (
                      <tr>
                        <td colSpan={12} className="py-12 text-center text-gray-500">
                          Žádné kontakty neodpovídají zadaným filtrům.
                        </td>
                      </tr>
                    ) : (
                      filteredContacts.map(c => {
                        const activeCols = getTableColumnsForRole(selectedRole as any);

                        return (
                          <tr
                            key={c.id}
                            className="hover:bg-[#faf6f2]/50 transition group"
                          >
                            {activeCols.map(col => {
                              return (
                                <td
                                  key={col.key}
                                  className={`py-2.5 px-3 ${col.key === 'status' || col.key === 'mb' ? 'whitespace-nowrap' : ''}`}
                                >
                                  {/* Vykreslení konkrétní buňky podle klíče sloupce */}
                                  {(() => {
                                    switch (col.key) {
                                      case 'mb': {
                                        if (!c.mb) return <span className="text-gray-400 text-xs">—</span>;
                                        const lower = c.mb.toLowerCase();
                                        const isB = lower.includes('b') || lower.includes('boř') || lower.includes('bor');
                                        const isM = lower.includes('m') || lower.includes('mich');
                                        if (isB) {
                                          return (
                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
                                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                              Bořislavka (B)
                                            </span>
                                          );
                                        }
                                        if (isM) {
                                          return (
                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-50 text-purple-800 border border-purple-200 whitespace-nowrap">
                                              <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                                              Michelská (M)
                                            </span>
                                          );
                                        }
                                        return (
                                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-gray-100 text-gray-700 border border-gray-200 whitespace-nowrap">
                                            {c.mb}
                                          </span>
                                        );
                                      }

                                      case 'sequenceNumber':
                                        return (
                                          <span className="font-mono font-bold text-xs text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
                                            {c.sequenceNumber ? `#${c.sequenceNumber}` : '—'}
                                          </span>
                                        );

                                      case 'fullName':
                                        return (
                                          <div>
                                            <Link
                                              href={`/profil/${c.id}?coordinator=1`}
                                              className="font-bold text-[#43382d] hover:text-[#cb2f1d] transition flex items-center gap-1.5"
                                            >
                                              <span>
                                                {[c.titleBefore, c.firstName, c.lastName, c.titleAfter]
                                                  .filter(Boolean)
                                                  .join(' ') || c.orgName || '—'}
                                              </span>
                                              {c.tags && c.tags.length > 0 && (
                                                <span className="text-[10px] px-1.5 py-0.2 bg-gray-100 text-gray-600 rounded">
                                                  {c.tags[0]}
                                                </span>
                                              )}
                                            </Link>
                                            {c.notes && (
                                              <p className="text-[11px] text-gray-500 line-clamp-1 max-w-[210px] mt-0.5">
                                                {c.notes}
                                              </p>
                                            )}
                                          </div>
                                        );

                                      case 'orgName':
                                        return (
                                          <div>
                                            <span className="font-semibold text-gray-800">{c.orgName || c.organizationName || '—'}</span>
                                            {c.organizationPosition && (
                                              <div className="text-[11px] text-gray-400">{c.organizationPosition}</div>
                                            )}
                                          </div>
                                        );

                                      case 'age': {
                                        const calculated = calculateAge(c.birthDate) || c.age;
                                        return (
                                          <span className="font-semibold text-gray-800 text-xs">
                                            {calculated ? `${calculated} let` : '—'}
                                          </span>
                                        );
                                      }

                                      case 'ageCategory': {
                                        const cat = (c.ageCategory || '').toUpperCase();
                                        if (!cat) return <span className="text-gray-400 text-xs">—</span>;
                                        return (
                                          <span
                                            className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${cat === 'SEDO'
                                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                : cat === 'JUDO'
                                                  ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                                  : 'bg-gray-100 text-gray-700 border-gray-200'
                                              }`}
                                          >
                                            {cat}
                                          </span>
                                        );
                                      }

                                      case 'targetGroup': {
                                        const groups = getMultiValues(c.targetGroups, c.targetGroup);
                                        if (groups.length === 0) return <span className="text-gray-400">—</span>;
                                        return (
                                          <div className="flex flex-wrap gap-1 max-w-[180px]">
                                            {groups.map(g => (
                                              <span
                                                key={g}
                                                className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap ${getSectorBadgeClass(g)}`}
                                              >
                                                {g}
                                              </span>
                                            ))}
                                          </div>
                                        );
                                      }

                                      case 'donorThankYouStatus':
                                        return <span className="text-xs text-gray-700">{c.donorThankYouStatus || '—'}</span>;

                                      case 'phone':
                                        return c.phone ? (
                                          <a href={`tel:${c.phone}`} className="flex items-center gap-1 text-gray-700 hover:text-[#cb2f1d] font-mono text-xs whitespace-nowrap">
                                            <Phone className="w-3 h-3 text-gray-400" />
                                            <span>{c.phone}</span>
                                          </a>
                                        ) : <span className="text-gray-400">—</span>;

                                      case 'email':
                                        return c.email ? (
                                          <a href={`mailto:${c.email}`} className="flex items-center gap-1 text-gray-700 hover:text-[#cb2f1d] text-xs truncate max-w-[170px]" title={c.email}>
                                            <Mail className="w-3 h-3 text-gray-400" />
                                            <span className="truncate">{c.email}</span>
                                          </a>
                                        ) : <span className="text-gray-400">—</span>;

                                      case 'volunteerDistrict':
                                      case 'city':
                                        return <span className="text-xs text-gray-700">{c.volunteerDistrict || c.district || c.city || '—'}</span>;

                                      case 'connectionName':
                                        return c.connectionName ? (
                                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
                                            <Heart className="w-3 h-3 text-emerald-600" />
                                            {c.connectionName}
                                          </span>
                                        ) : <span className="text-gray-400">—</span>;

                                      case 'introTrainingStatus': {
                                        const tMeta = getTrainingBadgeMeta(c.introTrainingStatus, c.training?.completed);
                                        return (
                                          <span
                                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border whitespace-nowrap ${tMeta.badgeClass}`}
                                          >
                                            <GraduationCap className="w-3.5 h-3.5" />
                                            {tMeta.state === 'done' && !tMeta.label.startsWith('✓') ? '✓ ' : ''}
                                            {tMeta.label}
                                          </span>
                                        );
                                      }

                                      case 'contractDate':
                                        return <span className="text-xs text-gray-700 whitespace-nowrap">{c.contractDate || '—'}</span>;

                                      case 'volunteerHours': {
                                        const sectorEntries = getSortedHoursBySector(c.volunteerHoursBySector);
                                        if (!c.volunteerHours && sectorEntries.length === 0) {
                                          return <span className="text-gray-400">—</span>;
                                        }
                                        return (
                                          <div className="space-y-1">
                                            <span className="inline-flex font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 text-xs whitespace-nowrap">
                                              {c.volunteerHours ?? 0} h
                                            </span>
                                            {sectorEntries.length > 0 && (
                                              <div className="flex flex-wrap gap-1 max-w-[190px]">
                                                {sectorEntries.map(([sector, hrs]) => {
                                                  const isHighlighted =
                                                    selectedSector !== 'all' &&
                                                    sector.trim().toLowerCase() === selectedSector.toLowerCase();
                                                  return (
                                                    <span
                                                      key={sector}
                                                      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] border whitespace-nowrap ${
                                                        isHighlighted
                                                          ? `${getSectorBadgeClass(sector)} ring-1 ring-gray-500 font-bold`
                                                          : `${getSectorBadgeClass(sector)} font-medium`
                                                      }`}
                                                    >
                                                      <span>{sector}:</span>
                                                      <span className="font-bold">{hrs} h</span>
                                                    </span>
                                                  );
                                                })}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      }

                                      case 'coordinatorName':
                                        return c.coordinatorName ? (
                                          <span className="text-xs font-medium text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
                                            {c.coordinatorName}
                                          </span>
                                        ) : <span className="text-gray-400">—</span>;

                                      case 'motivationVolunteering':
                                        return <p className="text-xs text-gray-600 line-clamp-2 max-w-[200px]" title={c.motivationVolunteering}>{c.motivationVolunteering || '—'}</p>;

                                      case 'reasonNeedsVolunteer':
                                        return <p className="text-xs text-gray-600 line-clamp-2 max-w-[200px]" title={c.reasonNeedsVolunteer}>{c.reasonNeedsVolunteer || '—'}</p>;

                                      case 'availabilitySchedule':
                                        return <span className="text-xs text-gray-700">{c.availabilitySchedule || c.availabilityTime || '—'}</span>;

                                      case 'communicationStatus':
                                        return c.communicationStatus ? (
                                          <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                                            {c.communicationStatus}
                                          </span>
                                        ) : <span className="text-gray-400">—</span>;

                                      case 'healthCertificateStatus':
                                        return <span className="text-xs text-gray-700">{c.healthCertificateStatus || '—'}</span>;

                                      case 'criminalRecordStatus':
                                        return <span className="text-xs text-gray-700">{c.criminalRecordStatus || '—'}</span>;

                                      case 'clientInterviewStatus':
                                        return <span className="text-xs text-gray-700">{c.clientInterviewStatus || '—'}</span>;

                                      case 'website':
                                        return c.website ? (
                                          <a href={c.website.startsWith('http') ? c.website : `https://${c.website}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-xs truncate max-w-[150px] inline-block">
                                            {c.website}
                                          </a>
                                        ) : <span className="text-gray-400">—</span>;

                                      case 'newsletter':
                                        return <span className="text-xs">{c.newsletter ? 'Ano' : 'Ne'}</span>;

                                      case 'actionsEvents':
                                        return <span className="text-xs text-gray-700">{c.actionsEvents || '—'}</span>;

                                      case 'dobroklubMemberInterest':
                                        return <span className="text-xs font-semibold text-emerald-700">{c.dobroklubMemberInterest ? 'Ano' : 'Ne'}</span>;

                                      case 'endDate':
                                        return <span className="text-xs text-gray-600">{c.endDate || '—'}</span>;

                                      case 'coordinatorNote':
                                        return <p className="text-xs text-gray-600 line-clamp-2 max-w-[200px]">{c.coordinatorNote || '—'}</p>;

                                      case 'roles':
                                        return (
                                          <div className="flex flex-wrap gap-1 max-w-[200px]">
                                            {c.roles?.map(r => {
                                              const rMeta = ROLE_LABELS[r];
                                              return (
                                                <span
                                                  key={r}
                                                  className={`text-[11px] px-2 py-0.5 rounded-full font-semibold border ${rMeta?.color || 'bg-gray-100 text-gray-700'}`}
                                                >
                                                  {rMeta?.label || r}
                                                </span>
                                              );
                                            })}
                                          </div>
                                        );

                                      case 'status': {
                                        const statusMeta = STATUS_LABELS[c.status] || STATUS_LABELS.aktivni;
                                        return (
                                          <span className={`inline-flex items-center justify-center text-center px-2.5 py-1 rounded-full text-[11px] font-semibold border shadow-2xs whitespace-nowrap leading-none ${statusMeta.color}`}>
                                            {statusMeta.label}
                                          </span>
                                        );
                                      }

                                      default:
                                        return <span className="text-xs text-gray-600">{(c as any)[col.key] || '—'}</span>;
                                    }
                                  })()}
                                </td>
                              );
                            })}

                            {/* Akce (vždy viditelné vpravo bez scrollování) */}
                            <td className="py-2.5 px-3 text-right whitespace-nowrap sticky right-0 bg-white group-hover:bg-[#fdfaf7] shadow-[-6px_0_10px_-6px_rgba(67,56,45,0.12)]">
                              <div className="flex items-center justify-end gap-1">
                                <Link
                                  href={`/profil/${c.id}?coordinator=1`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition"
                                  title="Otevřít profil člena a přehled pro Letokruh"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Profil</span>
                                </Link>
                                <button
                                  onClick={() => {
                                    setEditingContact(c);
                                    setIsContactModalOpen(true);
                                  }}
                                  className="p-1.5 text-gray-500 hover:text-[#cb2f1d] hover:bg-white rounded-lg transition"
                                  title="Rychlá úprava kontaktu"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`Opravdu chcete smazat kontakt ${c.firstName} ${c.lastName}?`)) {
                                      handleDeleteContact(c.id);
                                    }
                                  }}
                                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-white rounded-lg transition"
                                  title="Smazat kontakt"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 bg-[#faf6f2] border-t border-[#eaddd3] flex items-center justify-between text-xs text-gray-500">
                <span>Zobrazeno {filteredContacts.length} z celkem {contacts.length} kontaktů</span>
                <span>Letokruh CRM Databáze</span>
              </div>
            </div>
          </div>
        )}

        {/* SEKCE 2: ORGANIZACE A POBOČKY */}
        {activeTab === 'organizations' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-[#eaddd3] shadow-xs">
              <div>
                <h2 className="text-base font-bold text-[#43382d]">
                  Organizace, partneři a přijímající zařízení
                </h2>
                <p className="text-xs text-gray-500">
                  Přehled institucí, kde dobrovolníci působí, včetně poboček a kontaktních osob
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingOrg(null);
                  setIsOrgModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-[#cb2f1d] text-white rounded-xl text-sm font-bold hover:bg-[#a92011] transition shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Přidat organizaci</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {organizations.map(org => {
                // Najdeme kontaktní osoby navázané na tuto organizaci
                const linkedContacts = contacts.filter(c => c.organizationId === org.id || c.organizationName === org.name);

                return (
                  <div
                    key={org.id}
                    className="bg-white p-5 rounded-2xl border border-[#eaddd3] shadow-xs flex flex-col justify-between hover:border-[#cb2f1d]/40 transition"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#cb2f1d] bg-[#faebe8] px-2 py-0.5 rounded-md border border-[#f5c7c1]">
                            {org.type === 'prijimajici' ? 'Přijímající organizace' : org.type === 'donor_firma' ? 'Dárce / Partner' : org.type}
                          </span>
                          {org.isBranch && (
                            <span className="ml-1 text-[11px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                              Pobočka
                            </span>
                          )}
                          <h3 className="text-base font-bold text-[#43382d] mt-1.5">
                            {org.name}
                          </h3>
                        </div>
                        <button
                          onClick={() => {
                            setEditingOrg(org);
                            setIsOrgModalOpen(true);
                          }}
                          className="p-1.5 text-gray-400 hover:text-[#cb2f1d] hover:bg-gray-100 rounded-lg transition"
                          title="Upravit organizaci"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Adresa a sídlo */}
                      <div className="text-xs text-gray-600 space-y-1 mb-3">
                        {(org.street || org.district || org.city) && (
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-gray-400" />
                            <span>{[org.street, org.district, org.city].filter(Boolean).join(', ')}</span>
                          </div>
                        )}
                        {org.phone && (
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-gray-400" />
                            <span>{org.phone}</span>
                          </div>
                        )}
                        {org.email && (
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-gray-400" />
                            <span>{org.email}</span>
                          </div>
                        )}
                      </div>

                      {/* Poznámky */}
                      {org.notes && (
                        <p className="text-xs text-gray-500 bg-gray-50 p-2.5 rounded-lg border border-gray-100 mb-3">
                          {org.notes}
                        </p>
                      )}
                    </div>

                    {/* Navázané osoby z adresáře */}
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                      <span className="text-gray-500">
                        Přiřazeno kontaktů: <strong className="text-gray-800">{linkedContacts.length}</strong>
                      </span>
                      <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold">
                        Smlouva: {org.contractStatus === 'platna' ? 'Platná' : org.contractStatus}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SEKCE 3: IMPORT Z TABULEK */}
        {activeTab === 'import' && (
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="bg-white p-6 rounded-2xl border border-[#eaddd3] shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#cb2f1d]/10 text-[#cb2f1d] flex items-center justify-center">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#43382d]">
                    Migrace tabulek z Google Sheets a Excelu
                  </h2>
                  <p className="text-xs text-gray-500">
                    Nahrajte stávající evidenci dobrovolníků, organizací nebo seniorů jedním kliknutím
                  </p>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                Portál umožňuje hromadný import kontaktů bez nutnosti ručního přepisování. Stačí v Google Sheets otevřít danou tabulku (např. <em>Adresář celkový</em> nebo <em>Seznam dobrovolníků</em>), stáhnout ji jako <strong>CSV</strong> a vložit sem.
              </p>

              <div className="pt-2">
                <button
                  onClick={() => setIsImportModalOpen(true)}
                  className="w-full sm:w-auto px-6 py-3 bg-[#cb2f1d] text-white font-bold rounded-xl hover:bg-[#a92011] transition shadow-xs flex items-center justify-center gap-2"
                >
                  <UploadCloud className="w-5 h-5" />
                  <span>Otevřít nástroj pro import CSV</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modální okna */}
      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        contact={editingContact}
        organizations={organizations}
        onSave={handleSaveContact}
        onDelete={handleDeleteContact}
      />

      <OrganizationModal
        isOpen={isOrgModalOpen}
        onClose={() => setIsOrgModalOpen(false)}
        organization={editingOrg}
        organizations={organizations}
        onSave={handleSaveOrganization}
      />

      <CsvImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={() => {
          loadData();
          setActiveTab('contacts');
        }}
      />
    </div>
  );
}
