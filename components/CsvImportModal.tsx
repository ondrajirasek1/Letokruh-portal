"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { contactsService } from '@/lib/contactsService';
import { CANONICAL_ROLES, CanonicalRole, getSectorBadgeClass, getSortedHoursBySector } from '@/lib/roleSchema';
import { Contact, ContactStatus, ROLE_LABELS, STATUS_LABELS } from '@/lib/types';
import {
  IMPORT_FIELD_OPTIONS,
  ImportFieldKey,
  HoursUpdateMode,
  MatchByStrategy,
  SectorGroupField,
  autoMapHeaders,
  buildContactsFromCsv,
  detectCsvDelimiter,
  detectHeaderRowIndex,
  extractYearFromFileName,
  matchAndPrepareContactUpdates,
  parseCsvRows,
} from '@/lib/csvImport';
import {
  X,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Download,
  Trash2,
  ArrowRight,
  TableProperties,
  Eye,
  UserPlus,
  RefreshCw,
  Clock,
} from 'lucide-react';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
}

type ImportMode = 'create' | 'update_existing';

export default function CsvImportModal({
  isOpen,
  onClose,
  onImportSuccess,
}: CsvImportModalProps) {
  const [importMode, setImportMode] = useState<ImportMode>('create');
  const [existingContacts, setExistingContacts] = useState<Contact[]>([]);

  const [fileName, setFileName] = useState('');
  const [rawRows, setRawRows] = useState<string[][]>([]);
  const [headerRowIndex, setHeaderRowIndex] = useState<number>(0);
  const [columnMap, setColumnMap] = useState<Record<number, ImportFieldKey>>({});

  // Nastavení pro režim "Přidat nové kontakty"
  const [selectedRole, setSelectedRole] = useState<CanonicalRole | 'from_csv'>('aktivni_dobrovolnik');
  const [selectedStatus, setSelectedStatus] = useState<ContactStatus | 'auto'>('auto');
  const [duplicateMode, setDuplicateMode] = useState<'skip_email' | 'update_email' | 'add_all'>('skip_email');

  // Nastavení pro režim "Doplnit údaje k existujícím"
  const [hoursMode, setHoursMode] = useState<HoursUpdateMode>('add');
  const [matchBy, setMatchBy] = useState<MatchByStrategy>('auto');
  const [sectorField, setSectorField] = useState<SectorGroupField>('targetGroup');

  const [fileError, setFileError] = useState<string | null>(null);
  const [importSummary, setImportSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadExistingContacts = async () => {
    try {
      const list = await contactsService.getContacts();
      setExistingContacts(list);
    } catch {
      setExistingContacts([]);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadExistingContacts();
    }
  }, [isOpen]);

  const headerRow = useMemo(() => {
    if (rawRows.length === 0) return [];
    return rawRows[headerRowIndex] || rawRows[0] || [];
  }, [rawRows, headerRowIndex]);

  const sampleDataRow = useMemo(() => {
    if (rawRows.length <= headerRowIndex + 1) return [];
    return rawRows[headerRowIndex + 1] || [];
  }, [rawRows, headerRowIndex]);

  const builtPreview = useMemo(() => {
    if (rawRows.length === 0) return { contacts: [], skippedRows: 0, monthlyMatrix: null };
    return buildContactsFromCsv({
      rows: rawRows,
      headerRowIndex,
      columnMap,
      selectedRole,
      selectedStatus,
      defaultYear: extractYearFromFileName(fileName),
    });
  }, [rawRows, headerRowIndex, columnMap, selectedRole, selectedStatus, fileName]);

  const matchPreview = useMemo(() => {
    if (importMode !== 'update_existing' || builtPreview.contacts.length === 0) {
      return { updates: [], unmatched: [] };
    }
    return matchAndPrepareContactUpdates(builtPreview.contacts, existingContacts, {
      hoursMode,
      matchBy,
      sectorField,
    });
  }, [importMode, builtPreview.contacts, existingContacts, hoursMode, matchBy, sectorField]);

  if (!isOpen) return null;

  const handleModeSwitch = (mode: ImportMode) => {
    setImportMode(mode);
    setImportSummary(null);
    setFileError(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileError(null);
    setImportSummary(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer.slice(0, 4));
      const isZipExcel = bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
      const isOldExcel = bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0;

      if (file.name.toLowerCase().endsWith('.xlsx') || file.name.toLowerCase().endsWith('.xls') || isZipExcel || isOldExcel) {
        setFileError(
          'Tento soubor je ve formátu Excel (.xlsx). Uložte prosím konkrétní list jako CSV (v Google Tabulkách: Soubor → Stáhnout → CSV; v Excelu: Uložit jako → CSV UTF-8) a nahrajte jej sem.'
        );
        setRawRows([]);
        setFileName('');
        return;
      }

      // Dekódování textu: nejdříve UTF-8, pokud obsahuje poškozené znaky, přepneme na české Windows-1250
      let text = new TextDecoder('utf-8').decode(arrayBuffer);
      if (text.includes('\uFFFD')) {
        try {
          text = new TextDecoder('windows-1250').decode(arrayBuffer);
        } catch {
          // ponecháme původní text
        }
      }

      const delimiter = detectCsvDelimiter(text);
      const parsed = parseCsvRows(text, delimiter);

      if (parsed.length < 2) {
        setFileError('CSV soubor neobsahuje dostatek řádků (musí obsahovat alespoň hlavičku a jeden řádek dat).');
        setRawRows([]);
        setFileName('');
        return;
      }

      const detectedHeaderIdx = detectHeaderRowIndex(parsed);
      const detectedMap = autoMapHeaders(parsed[detectedHeaderIdx]);

      setFileName(file.name);
      setRawRows(parsed);
      setHeaderRowIndex(detectedHeaderIdx);
      setColumnMap(detectedMap);

      const lowerName = file.name.toLowerCase();
      if (lowerName.includes('hodin')) {
        setImportMode('update_existing');
      } else if (importMode === 'create') {
        if (lowerName.includes('neaktiv')) {
          setSelectedRole('neaktivni_dobrovolnik');
        } else if (lowerName.includes('aktiv')) {
          setSelectedRole('aktivni_dobrovolnik');
        } else if (lowerName.includes('zajem') || lowerName.includes('zájem')) {
          setSelectedRole('zajemce');
        } else if (lowerName.includes('nezisk')) {
          setSelectedRole('neziskovky');
        } else if (lowerName.includes('statni') || lowerName.includes('státní') || lowerName.includes('urad') || lowerName.includes('úřad')) {
          setSelectedRole('statni_sprava');
        } else if (lowerName.includes('spoluprac') || lowerName.includes('partner')) {
          setSelectedRole('partner');
        } else if (lowerName.includes('darc') || lowerName.includes('dárc')) {
          setSelectedRole('darce');
        } else if (lowerName.includes('media') || lowerName.includes('média') || lowerName.includes('novin')) {
          setSelectedRole('media');
        } else if (lowerName.includes('senior') || lowerName.includes('klient') || lowerName.includes('prijimaj')) {
          setSelectedRole('prijimajici_osoba');
        } else if (Object.values(detectedMap).includes('role')) {
          setSelectedRole('from_csv');
        }
      }
    } catch (err: any) {
      setFileError('Nepodařilo se načíst soubor: ' + (err?.message || 'neznámá chyba'));
    }
  };

  const handleHeaderRowChange = (newIdx: number) => {
    if (newIdx < 0 || newIdx >= rawRows.length - 1) return;
    setHeaderRowIndex(newIdx);
    setColumnMap(autoMapHeaders(rawRows[newIdx]));
    setImportSummary(null);
  };

  const handleColumnFieldChange = (colIndex: number, newField: ImportFieldKey) => {
    setColumnMap(prev => ({
      ...prev,
      [colIndex]: newField,
    }));
  };

  const handleExecuteImport = async () => {
    setLoading(true);
    setFileError(null);

    try {
      if (importMode === 'update_existing') {
        if (matchPreview.updates.length === 0) {
          setFileError(
            'Žádný řádek z CSV se nepodařilo spárovat s existujícím kontaktem v databázi. Zkontrolujte přiřazení sloupců (Jméno / Příjmení / E-mail / Pořadové číslo).'
          );
          return;
        }

        const contactsToSave = matchPreview.updates.map(u => u.updatedContact);
        const updatedCount = await contactsService.updateExistingContacts(contactsToSave);
        const unmatchedCount = matchPreview.unmatched.length;

        setImportSummary(
          `Hotovo: doplněny údaje u ${updatedCount} existujících kontaktů` +
            (unmatchedCount > 0 ? ` (${unmatchedCount} nenalezených řádků bylo přeskočeno, nevytvořil se žádný nový kontakt).` : '.')
        );
        await loadExistingContacts();
        onImportSuccess();
      } else {
        if (builtPreview.contacts.length === 0) {
          setFileError('Není připraven žádný kontakt k importu. Zkontrolujte prosím přiřazení sloupců (např. Jméno / Příjmení).');
          return;
        }

        const result = await contactsService.importContacts(builtPreview.contacts, {
          duplicateMode,
        });
        setImportSummary(
          `Import dokončen: přidáno ${result.importedCount} kontaktů` +
            (result.updatedCount > 0 ? `, doplněno ${result.updatedCount}` : '') +
            (result.skippedCount > 0 ? `, přeskočeno ${result.skippedCount} duplicitních e-mailů` : '') +
            '.'
        );
        await loadExistingContacts();
        onImportSuccess();
      }
    } catch (err: any) {
      setFileError('Chyba při ukládání do databáze: ' + (err?.message || 'neznámá chyba'));
    } finally {
      setLoading(false);
    }
  };

  const handleClearImported = async () => {
    if (!confirm('Chcete smazat všechny dříve naimportované kontakty z CSV? Ručně přidané kontakty zůstanou zachovány.')) {
      return;
    }
    setLoading(true);
    try {
      const removed = await contactsService.clearImportedContacts();
      alert(`Smazáno ${removed} dříve importovaných kontaktů.`);
      setImportSummary(null);
      await loadExistingContacts();
      onImportSuccess();
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSample = () => {
    let sampleCsv = '';
    let downloadName = 'letokruh_vzorovy_import.csv';

    if (importMode === 'update_existing') {
      const headers = 'Jméno;Příjmení;Odvětví;Dobrovolnické hodiny;Propojení;Poznámka';
      const rows = [
        'Jan;Novák;senioři;8;Paní Dvořáková;Hodiny za listopad',
        'Jan;Novák;děti;4,5;Školka Břevnov;Doprovod na kroužek',
        'Marie;Svobodová;společník seniora;8;Domov pro seniory;Doprovody na procházky',
      ];
      sampleCsv = '\uFEFF' + [headers, ...rows].join('\r\n');
      downloadName = 'letokruh_vzor_hodiny.csv';
    } else {
      const headers = 'Pořadové číslo;M/B;Jméno;Příjmení;E-mail;Telefon;Město;Městská část;Organizace;Poznámka';
      const rows = [
        '1;B;Alena;Kovářová;alena.kovarova@seznam.cz;+420 777 111 222;Praha 6;Břevnov;Domov pro seniory Elišky Purkyňové;Zájem o předčítání',
        '2;M;Karel;Veselý;karel.vesely@gmail.com;+420 602 333 444;Praha 4;Michle;;Pravidelné návštěvy',
      ];
      sampleCsv = '\uFEFF' + [headers, ...rows].join('\r\n');
    }

    const blob = new Blob([sampleCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', downloadName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const mappedColumnsCount = Object.values(columnMap).filter(v => v !== 'ignore').length;
  const actionCount = importMode === 'update_existing' ? matchPreview.updates.length : builtPreview.contacts.length;

  const matchByLabel: Record<'sequenceNumber' | 'email' | 'name', string> = {
    sequenceNumber: 'pořadové č.',
    email: 'e-mail',
    name: 'jméno',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#eaddd3] w-full max-w-4xl overflow-hidden max-h-[92vh] flex flex-col font-sans">
        {/* Header */}
        <div className="px-6 py-4 bg-[#faf6f2] border-b border-[#eaddd3] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#cb2f1d]/10 text-[#cb2f1d] flex items-center justify-center">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#43382d]">Import z CSV tabulek</h2>
              <p className="text-xs text-gray-500">
                Přidání nových kontaktů nebo doplnění údajů (např. dobrovolnických hodin) k existujícím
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

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {/* Přepínač režimu importu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleModeSwitch('create')}
              className={`p-3.5 rounded-xl border-2 text-left transition flex items-start gap-3 ${
                importMode === 'create'
                  ? 'border-[#cb2f1d] bg-[#cb2f1d]/5 shadow-xs'
                  : 'border-[#eaddd3] bg-white hover:bg-[#faf6f2]'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  importMode === 'create' ? 'bg-[#cb2f1d] text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                <UserPlus className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-sm text-[#43382d]">Přidat nové kontakty</div>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Vytvoří nové osoby v databázi (např. seznam zájemců nebo dobrovolníků).
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleModeSwitch('update_existing')}
              className={`p-3.5 rounded-xl border-2 text-left transition flex items-start gap-3 ${
                importMode === 'update_existing'
                  ? 'border-emerald-600 bg-emerald-50/60 shadow-xs'
                  : 'border-[#eaddd3] bg-white hover:bg-[#faf6f2]'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  importMode === 'update_existing' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                <RefreshCw className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-sm text-[#43382d]">Doplnit údaje k existujícím</div>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  <strong>Nevytváří nové kontakty</strong> — doplní např. dobrovolnické hodiny k lidem, kteří už v databázi jsou.
                </p>
              </div>
            </button>
          </div>

          {/* Krok 1: Nahrání CSV */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#43382d]">1. Vyberte CSV soubor</span>
              <button
                type="button"
                onClick={handleDownloadSample}
                className="text-[#cb2f1d] font-bold hover:underline flex items-center gap-1 text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                {importMode === 'update_existing' ? 'Stáhnout vzorové CSV pro hodiny' : 'Stáhnout vzorové CSV'}
              </button>
            </div>

            <div className="border-2 border-dashed border-[#eaddd3] hover:border-[#cb2f1d] rounded-2xl p-5 text-center bg-[#faf6f2]/50 transition cursor-pointer relative">
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-full bg-[#cb2f1d]/10 text-[#cb2f1d] flex items-center justify-center">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <p className="font-bold text-sm text-[#43382d]">
                  {fileName ? fileName : 'Klikněte sem nebo přetáhněte .csv soubor'}
                </p>
                <p className="text-xs text-gray-500">
                  {fileName
                    ? `Načteno ${rawRows.length} řádků (kliknutím vyberete jiný soubor)`
                    : 'Podporuje čárku i středník, kódování UTF-8 i český Excel (Windows-1250)'}
                </p>
              </div>
            </div>

            {fileError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{fileError}</span>
              </div>
            )}
          </div>

          {/* Krok 2 & 3: Nastavení, mapování sloupců a náhled */}
          {rawRows.length > 0 && (
            <>
              {/* Krok 2: Nastavení podle zvoleného režimu */}
              {importMode === 'create' ? (
                <div className="bg-[#faf6f2] border border-[#eaddd3] p-4 rounded-xl space-y-3">
                  <div className="font-bold text-sm text-[#43382d]">2. Kam kontakty zařadit</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Role pro importované kontakty</label>
                      <select
                        value={selectedRole}
                        onChange={e => setSelectedRole(e.target.value as CanonicalRole | 'from_csv')}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#cb2f1d]/30"
                      >
                        {CANONICAL_ROLES.map(r => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                        <option value="from_csv">Podle sloupce „Role“ v CSV</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Stav kontaktů</label>
                      <select
                        value={selectedStatus}
                        onChange={e => setSelectedStatus(e.target.value as ContactStatus | 'auto')}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#cb2f1d]/30"
                      >
                        <option value="auto">Podle role (doporučeno)</option>
                        <option value="aktivni">Aktivní</option>
                        <option value="novy_zajemce">Nový zájemce</option>
                        <option value="neaktivni">Neaktivní</option>
                        <option value="pozastaveno">Pozastaveno</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Při stejném e-mailu</label>
                      <select
                        value={duplicateMode}
                        onChange={e => setDuplicateMode(e.target.value as 'skip_email' | 'update_email' | 'add_all')}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#cb2f1d]/30"
                      >
                        <option value="skip_email">Přeskočit (neduplikovat)</option>
                        <option value="update_email">Doplnit chybějící údaje</option>
                        <option value="add_all">Importovat všechny řádky</option>
                      </select>
                    </div>
                  </div>

                  {builtPreview.monthlyMatrix?.isMonthlyMatrix && (
                    <div className="p-2.5 rounded-lg bg-white border border-emerald-300 text-emerald-900 text-[11px] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Rozpoznána měsíční tabulka hodin
                        {builtPreview.monthlyMatrix.year ? <> pro rok <strong>{builtPreview.monthlyMatrix.year}</strong></> : null}
                        {' '}({Object.keys(builtPreview.monthlyMatrix.monthColumns).length} měsíčních sloupců).
                        Řádky typu <em>CELKEM:</em> se automaticky přeskočí a každému dobrovolníkovi se uloží rozpis po kategoriích, lokalitách i měsících bez zdvojení.
                      </span>
                    </div>
                  )}

                  {/* Volba řádku hlavičky */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#eaddd3]/70 text-[11px] text-gray-600">
                    <span className="font-semibold text-gray-700">Řádek s názvy sloupců (hlavička):</span>
                    <select
                      value={headerRowIndex}
                      onChange={e => handleHeaderRowChange(Number(e.target.value))}
                      className="border border-gray-300 rounded-md px-2 py-1 bg-white text-gray-800 font-semibold"
                    >
                      {rawRows.slice(0, Math.min(rawRows.length - 1, 10)).map((r, idx) => (
                        <option key={idx} value={idx}>
                          Řádek {idx + 1}: {r.filter(Boolean).slice(0, 4).join(' | ').slice(0, 60)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50/60 border border-emerald-200 p-4 rounded-xl space-y-3">
                  <div className="font-bold text-sm text-emerald-950 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-emerald-700" />
                    2. Nastavení doplnění hodin a údajů k existujícím kontaktům
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Jak zapsat dobrovolnické hodiny</label>
                      <select
                        value={hoursMode}
                        onChange={e => setHoursMode(e.target.value as HoursUpdateMode)}
                        className="w-full border border-emerald-300 rounded-lg px-2.5 py-2 bg-white text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      >
                        <option value="add">Přičíst k dosavadním hodinám (sečte i více řádků)</option>
                        <option value="replace">Nahradit novým rozpisem z CSV</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Roztřídit hodiny podle sloupce (odvětví)</label>
                      <select
                        value={sectorField}
                        onChange={e => setSectorField(e.target.value as SectorGroupField)}
                        className="w-full border border-emerald-300 rounded-lg px-2.5 py-2 bg-white text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      >
                        <option value="targetGroup">Odvětví / Cílová skupina (výchozí)</option>
                        <option value="connectionName">Místo dobrovolničení / Organizace</option>
                        <option value="otherActivities">Oblast / Hlavní činnost</option>
                        <option value="volunteerDistrict">Lokalita dobrovolničení (MČ)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Podle čeho najít existující kontakt</label>
                      <select
                        value={matchBy}
                        onChange={e => setMatchBy(e.target.value as MatchByStrategy)}
                        className="w-full border border-emerald-300 rounded-lg px-2.5 py-2 bg-white text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      >
                        <option value="auto">Automaticky (Pořadové č. → E-mail → Jméno a příjmení)</option>
                        <option value="name">Pouze podle Jména a příjmení</option>
                        <option value="email">Pouze podle E-mailu</option>
                        <option value="sequenceNumber">Pouze podle Pořadového čísla</option>
                      </select>
                    </div>
                  </div>

                  {builtPreview.monthlyMatrix?.isMonthlyMatrix && (
                    <div className="p-2.5 rounded-lg bg-white border border-emerald-300 text-emerald-900 text-[11px] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Rozpoznána měsíční tabulka hodin
                        {builtPreview.monthlyMatrix.year ? <> pro rok <strong>{builtPreview.monthlyMatrix.year}</strong></> : null}
                        {' '}({Object.keys(builtPreview.monthlyMatrix.monthColumns).length} měsíčních sloupců).
                        Řádky typu <em>CELKEM:</em> se automaticky přeskočí a každému dobrovolníkovi se uloží rozpis po kategoriích, lokalitách i měsících bez zdvojení.
                      </span>
                    </div>
                  )}

                  {/* Volba řádku hlavičky */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-emerald-200/80 text-[11px] text-gray-600">
                    <span className="font-semibold text-gray-700">Řádek s názvy sloupců (hlavička):</span>
                    <select
                      value={headerRowIndex}
                      onChange={e => handleHeaderRowChange(Number(e.target.value))}
                      className="border border-gray-300 rounded-md px-2 py-1 bg-white text-gray-800 font-semibold"
                    >
                      {rawRows.slice(0, Math.min(rawRows.length - 1, 10)).map((r, idx) => (
                        <option key={idx} value={idx}>
                          Řádek {idx + 1}: {r.filter(Boolean).slice(0, 4).join(' | ').slice(0, 60)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Krok 3: Mapování sloupců */}
              <div className="space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <span className="font-bold text-sm text-[#43382d] flex items-center gap-1.5">
                    <TableProperties className="w-4 h-4 text-[#cb2f1d]" />
                    3. Přiřazení sloupců z CSV ({mappedColumnsCount} z {headerRow.length} aktivních)
                  </span>
                  <span className="text-[11px] text-gray-500">
                    {importMode === 'update_existing'
                      ? 'Můžete přiřadit i více sloupců (např. měsíce) jako Dobrovolnické hodiny – automaticky se sečtou'
                      : 'Zkontrolujte, že každý sloupec směřuje do správného pole'}
                  </span>
                </div>

                <div className="border border-gray-200 rounded-xl overflow-hidden max-h-56 overflow-y-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 text-[11px] font-bold text-gray-600 sticky top-0 border-b border-gray-200">
                      <tr>
                        <th className="py-2 px-3">Sloupec v CSV</th>
                        <th className="py-2 px-3">Ukázka (1. řádek)</th>
                        <th className="py-2 px-3">Uložit do pole v databázi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {headerRow.map((colTitle, idx) => {
                        const mapped = columnMap[idx] || 'ignore';
                        const sampleVal = (sampleDataRow[idx] || '').trim();
                        return (
                          <tr key={idx} className={mapped === 'ignore' ? 'bg-gray-50/50 text-gray-400' : 'bg-white'}>
                            <td className="py-2 px-3 font-semibold text-gray-800 whitespace-nowrap">
                              {colTitle.trim() || `Sloupec ${idx + 1}`}
                            </td>
                            <td className="py-2 px-3 text-gray-500 max-w-[200px] truncate" title={sampleVal}>
                              {sampleVal || <span className="italic text-gray-300">prázdné</span>}
                            </td>
                            <td className="py-1.5 px-3">
                              <select
                                value={mapped}
                                onChange={e => handleColumnFieldChange(idx, e.target.value as ImportFieldKey)}
                                className={`w-full border rounded-lg px-2 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#cb2f1d]/30 ${
                                  mapped === 'ignore'
                                    ? 'border-gray-200 bg-gray-50 text-gray-500'
                                    : 'border-emerald-300 bg-emerald-50/40 text-gray-900 font-semibold'
                                }`}
                              >
                                {IMPORT_FIELD_OPTIONS.map(opt => (
                                  <option key={opt.key} value={opt.key}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Živý náhled výsledků podle režimu */}
              {importMode === 'create' ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#43382d] flex items-center gap-1.5">
                      <Eye className="w-4 h-4 text-[#cb2f1d]" />
                      Náhled nových kontaktů (prvních {Math.min(5, builtPreview.contacts.length)} z{' '}
                      {builtPreview.contacts.length})
                    </span>
                    {builtPreview.skippedRows > 0 && (
                      <span className="text-[11px] text-gray-500">
                        Přeskočeno {builtPreview.skippedRows} prázdných řádků
                      </span>
                    )}
                  </div>

                  {builtPreview.contacts.length === 0 ? (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                      Zatím není připraven žádný kontakt. Přiřaďte alespoň sloupec <strong>Jméno</strong>,{' '}
                      <strong>Příjmení</strong> nebo <strong>Celé jméno</strong>.
                    </div>
                  ) : (
                    <div className="border border-gray-200 rounded-xl overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead className="bg-[#faf6f2] text-[#43382d] font-bold border-b border-gray-200">
                          <tr>
                            <th className="py-2 px-2.5">Poř. č.</th>
                            <th className="py-2 px-2.5">Jméno</th>
                            <th className="py-2 px-2.5">Příjmení</th>
                            <th className="py-2 px-2.5">SEDO/JUDO</th>
                            <th className="py-2 px-2.5">Místo / Propojení</th>
                            <th className="py-2 px-2.5">Lokalita (MČ)</th>
                            <th className="py-2 px-2.5">Cílová skup.</th>
                            <th className="py-2 px-2.5">E-mail</th>
                            <th className="py-2 px-2.5">Telefon</th>
                            <th className="py-2 px-2.5">Role</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {builtPreview.contacts.slice(0, 5).map(c => (
                            <tr key={c.id} className="bg-white">
                              <td className="py-2 px-2.5 font-mono text-gray-600">{c.sequenceNumber || '—'}</td>
                              <td className="py-2 px-2.5 font-semibold text-gray-900">{c.firstName || '—'}</td>
                              <td className="py-2 px-2.5 font-semibold text-gray-900">{c.lastName || '—'}</td>
                              <td className="py-2 px-2.5 font-bold text-indigo-700">{c.ageCategory || '—'}</td>
                              <td className="py-2 px-2.5 text-gray-700">{c.connectionName || '—'}</td>
                              <td className="py-2 px-2.5 text-gray-700">{c.volunteerDistrict || c.district || '—'}</td>
                              <td className="py-2 px-2.5 text-gray-700">{c.targetGroup || '—'}</td>
                              <td className="py-2 px-2.5 text-gray-700">{c.email || '—'}</td>
                              <td className="py-2 px-2.5 text-gray-700 whitespace-nowrap">{c.phone || '—'}</td>
                              <td className="py-2 px-2.5 whitespace-nowrap">
                                {c.roles.map(r => ROLE_LABELS[r]?.label || r).join(', ')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-bold text-sm text-[#43382d] flex items-center gap-1.5">
                      <Eye className="w-4 h-4 text-emerald-700" />
                      Náhled párování s existujícími kontakty (nevytváří nové osoby)
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Spárováno: {matchPreview.updates.length}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                        Nenalezeno (přeskočí se): {matchPreview.unmatched.length}
                      </span>
                    </div>
                  </div>

                  {matchPreview.updates.length === 0 ? (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                      Zatím se nepodařilo najít shodu s žádným existujícím kontaktem v databázi (celkem v databázi:{' '}
                      <strong>{existingContacts.length}</strong> kontaktů). Zkontrolujte, zda je v kroku 3 správně
                      přiřazený sloupec <strong>Jméno</strong>, <strong>Příjmení</strong>, <strong>Celé jméno</strong>{' '}
                      nebo <strong>E-mail</strong>.
                    </div>
                  ) : (
                    <div className="border border-gray-200 rounded-xl overflow-x-auto max-h-56 overflow-y-auto">
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead className="bg-emerald-50 text-emerald-950 font-bold border-b border-emerald-200 sticky top-0">
                          <tr>
                            <th className="py-2 px-2.5">Existující kontakt v databázi</th>
                            <th className="py-2 px-2.5">Spárováno podle</th>
                            <th className="py-2 px-2.5">Dobrovolnické hodiny</th>
                            <th className="py-2 px-2.5">Další doplněné údaje</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {matchPreview.updates.slice(0, 10).map(u => {
                            const otherChanges = u.changedFields.filter(
                              f => f.label !== 'Dobrovolnické hodiny' && !f.label.startsWith('Hodiny – ')
                            );
                            const sectorEntries = getSortedHoursBySector(u.newHoursBySector);
                            return (
                              <tr key={u.existingContact.id} className="bg-white">
                                <td className="py-2 px-2.5 font-semibold text-gray-900 align-top">
                                  <div>
                                    {u.existingContact.firstName} {u.existingContact.lastName}
                                  </div>
                                  {u.matchedRowsCount > 1 && (
                                    <span className="text-[10px] text-emerald-700 font-medium">
                                      sloučeno ze {u.matchedRowsCount} řádků CSV
                                    </span>
                                  )}
                                </td>
                                <td className="py-2 px-2.5 text-gray-600 whitespace-nowrap align-top">
                                  {matchByLabel[u.matchedBy]}
                                </td>
                                <td className="py-2 px-2.5 align-top">
                                  {u.incomingHours !== undefined ? (
                                    <div className="space-y-1">
                                      <span className="inline-flex items-center gap-1 font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md whitespace-nowrap">
                                        <span className="text-gray-500 font-normal">
                                          {u.previousHours !== undefined ? `${u.previousHours} h` : '0 h'}
                                        </span>
                                        <span>→</span>
                                        <span>{u.newHours} h</span>
                                        {hoursMode === 'add' && (
                                          <span className="text-[10px] text-emerald-600 font-semibold">
                                            (+{u.incomingHours})
                                          </span>
                                        )}
                                      </span>
                                      {sectorEntries.length > 0 && (
                                        <div className="flex flex-wrap gap-1 max-w-[280px]">
                                          {sectorEntries.map(([sector, hrs]) => {
                                            const added = u.incomingHoursBySector?.[sector];
                                            return (
                                              <span
                                                key={sector}
                                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full border text-[10px] font-semibold ${getSectorBadgeClass(sector)}`}
                                              >
                                                <span>{sector}:</span>
                                                <span className="font-bold">{hrs} h</span>
                                                {hoursMode === 'add' &&
                                                  added !== undefined &&
                                                  added > 0 &&
                                                  added !== hrs && (
                                                    <span className="opacity-75 font-normal">
                                                      (v CSV {added})
                                                    </span>
                                                  )}
                                              </span>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-gray-400">beze změny</span>
                                  )}
                                </td>
                                <td className="py-2 px-2.5 text-gray-700">
                                  {otherChanges.length > 0 ? (
                                    <div className="flex flex-wrap gap-1">
                                      {otherChanges.slice(0, 3).map((ch, idx) => (
                                        <span
                                          key={idx}
                                          className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px]"
                                        >
                                          <strong>{ch.label}:</strong> {ch.after}
                                        </span>
                                      ))}
                                      {otherChanges.length > 3 && (
                                        <span className="text-[10px] text-gray-500">
                                          +{otherChanges.length - 3} další
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-gray-400">—</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                      {matchPreview.updates.length > 10 && (
                        <div className="px-3 py-1.5 bg-gray-50 text-[11px] text-gray-500 border-t border-gray-100">
                          … a dalších {matchPreview.updates.length - 10} spárovaných kontaktů
                        </div>
                      )}
                    </div>
                  )}

                  {/* Informace o nenalezených řádcích, které se bezpečně přeskočí */}
                  {matchPreview.unmatched.length > 0 && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-700 text-[11px] space-y-1">
                      <div className="font-bold text-gray-800">
                        Nenalezeno v databázi ({matchPreview.unmatched.length} řádků – budou přeskočeny, nevytvoří se
                        nový kontakt):
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {matchPreview.unmatched.slice(0, 8).map((row, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-white border border-gray-200 rounded-md text-gray-600"
                          >
                            {row.label}
                            {row.hours !== undefined ? ` (${row.hours} h)` : ''}
                          </span>
                        ))}
                        {matchPreview.unmatched.length > 8 && (
                          <span className="text-gray-500 self-center">
                            … a dalších {matchPreview.unmatched.length - 8}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Výsledek po importu */}
          {importSummary && (
            <div className="p-4 rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-900">
              <div className="flex items-center gap-2 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>{importSummary}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between gap-2 flex-wrap">
          <button
            type="button"
            disabled={loading}
            onClick={handleClearImported}
            className="px-3 py-1.5 text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition flex items-center gap-1.5 border border-red-200 disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Vymazat dříve importované
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-200 rounded-xl transition"
            >
              Zavřít
            </button>
            <button
              type="button"
              disabled={loading || actionCount === 0}
              onClick={handleExecuteImport}
              className={`px-5 py-2.5 text-xs font-bold text-white rounded-xl shadow-xs transition disabled:opacity-50 flex items-center gap-2 ${
                importMode === 'update_existing'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-[#cb2f1d] hover:bg-[#a92011]'
              }`}
            >
              {loading
                ? 'Ukládám do databáze...'
                : importMode === 'update_existing'
                ? `Doplnit údaje u ${actionCount} existujících kontaktů`
                : `Importovat ${actionCount} kontaktů`}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
