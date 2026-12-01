"use client";

import React, { useState, useMemo } from 'react';
import { contactsService } from '@/lib/contactsService';
import { CANONICAL_ROLES, CanonicalRole } from '@/lib/roleSchema';
import { ContactStatus, ROLE_LABELS, STATUS_LABELS } from '@/lib/types';
import {
  IMPORT_FIELD_OPTIONS,
  ImportFieldKey,
  autoMapHeaders,
  buildContactsFromCsv,
  detectCsvDelimiter,
  detectHeaderRowIndex,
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
} from 'lucide-react';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
}

export default function CsvImportModal({
  isOpen,
  onClose,
  onImportSuccess,
}: CsvImportModalProps) {
  const [fileName, setFileName] = useState('');
  const [rawRows, setRawRows] = useState<string[][]>([]);
  const [headerRowIndex, setHeaderRowIndex] = useState<number>(0);
  const [columnMap, setColumnMap] = useState<Record<number, ImportFieldKey>>({});
  const [selectedRole, setSelectedRole] = useState<CanonicalRole | 'from_csv'>('aktivni_dobrovolnik');
  const [selectedStatus, setSelectedStatus] = useState<ContactStatus | 'auto'>('auto');
  const [duplicateMode, setDuplicateMode] = useState<'skip_email' | 'update_email' | 'add_all'>('skip_email');

  const [fileError, setFileError] = useState<string | null>(null);
  const [importSummary, setImportSummary] = useState<{
    importedCount: number;
    updatedCount: number;
    skippedCount: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const headerRow = useMemo(() => {
    if (rawRows.length === 0) return [];
    return rawRows[headerRowIndex] || rawRows[0] || [];
  }, [rawRows, headerRowIndex]);

  const sampleDataRow = useMemo(() => {
    if (rawRows.length <= headerRowIndex + 1) return [];
    return rawRows[headerRowIndex + 1] || [];
  }, [rawRows, headerRowIndex]);

  const builtPreview = useMemo(() => {
    if (rawRows.length === 0) return { contacts: [], skippedRows: 0 };
    return buildContactsFromCsv({
      rows: rawRows,
      headerRowIndex,
      columnMap,
      selectedRole,
      selectedStatus,
    });
  }, [rawRows, headerRowIndex, columnMap, selectedRole, selectedStatus]);

  if (!isOpen) return null;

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

      // Pokud má soubor sloupec Role, můžeme upozornit; jinak ponecháme jasnou volbu uživatele
      const lowerName = file.name.toLowerCase();
      if (lowerName.includes('neaktiv')) {
        setSelectedRole('neaktivni_dobrovolnik');
      } else if (lowerName.includes('aktiv')) {
        setSelectedRole('aktivni_dobrovolnik');
      } else if (lowerName.includes('zajem') || lowerName.includes('zájem')) {
        setSelectedRole('zajemce');
      } else if (lowerName.includes('senior') || lowerName.includes('klient') || lowerName.includes('prijimaj')) {
        setSelectedRole('prijimajici_osoba');
      } else if (Object.values(detectedMap).includes('role')) {
        setSelectedRole('from_csv');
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
    if (builtPreview.contacts.length === 0) {
      setFileError('Není připraven žádný kontakt k importu. Zkontrolujte prosím přiřazení sloupců (např. Jméno / Příjmení).');
      return;
    }

    setLoading(true);
    setFileError(null);
    try {
      const result = await contactsService.importContacts(builtPreview.contacts, {
        duplicateMode,
      });
      setImportSummary(result);
      onImportSuccess();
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
      onImportSuccess();
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSample = () => {
    const sampleHeaders = 'Pořadové číslo;M/B;Jméno;Příjmení;E-mail;Telefon;Město;Městská část;Organizace;Poznámka';
    const sampleRows = [
      '1;B;Alena;Kovářová;alena.kovarova@seznam.cz;+420 777 111 222;Praha 6;Břevnov;Domov pro seniory Elišky Purkyňové;Zájem o předčítání',
      '2;M;Karel;Veselý;karel.vesely@gmail.com;+420 602 333 444;Praha 4;Michle;;Pravidelné návštěvy',
    ];
    const sampleCsv = '\uFEFF' + [sampleHeaders, ...sampleRows].join('\r\n');
    const blob = new Blob([sampleCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'letokruh_vzorovy_import.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const mappedColumnsCount = Object.values(columnMap).filter(v => v !== 'ignore').length;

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
              <h2 className="text-lg font-bold text-[#43382d]">Import kontaktů z CSV</h2>
              <p className="text-xs text-gray-500">
                Nahrajte .csv soubor, zkontrolujte přiřazení sloupců a uložte přesně požadovaná data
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
          {/* Krok 1: Nahrání CSV */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#43382d]">1. Vyberte CSV soubor</span>
              <button
                type="button"
                onClick={handleDownloadSample}
                className="text-[#cb2f1d] font-bold hover:underline flex items-center gap-1 text-xs"
              >
                <Download className="w-3.5 h-3.5" /> Stáhnout vzorové CSV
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

          {/* Krok 2 & 3: Nastavení role, mapování sloupců a náhled */}
          {rawRows.length > 0 && (
            <>
              {/* Krok 2: Role, stav, hlavička, duplicity */}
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

                {/* Volba řádku hlavičky (když má CSV nahoře úvodní nadpis) */}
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

              {/* Krok 3: Mapování sloupců */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#43382d] flex items-center gap-1.5">
                    <TableProperties className="w-4 h-4 text-[#cb2f1d]" />
                    3. Přiřazení sloupců z CSV ({mappedColumnsCount} z {headerRow.length} aktivních)
                  </span>
                  <span className="text-[11px] text-gray-500">
                    Zkontrolujte, že každý sloupec směřuje do správného pole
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

              {/* Živý náhled výsledných kontaktů */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#43382d] flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-[#cb2f1d]" />
                    Náhled výsledných kontaktů (prvních {Math.min(5, builtPreview.contacts.length)} z{' '}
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
                          <th className="py-2 px-2.5">Jméno</th>
                          <th className="py-2 px-2.5">Příjmení</th>
                          <th className="py-2 px-2.5">Pobočka</th>
                          <th className="py-2 px-2.5">E-mail</th>
                          <th className="py-2 px-2.5">Telefon</th>
                          <th className="py-2 px-2.5">Role</th>
                          <th className="py-2 px-2.5">Stav</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {builtPreview.contacts.slice(0, 5).map(c => (
                          <tr key={c.id} className="bg-white">
                            <td className="py-2 px-2.5 font-semibold text-gray-900">{c.firstName || '—'}</td>
                            <td className="py-2 px-2.5 font-semibold text-gray-900">{c.lastName || '—'}</td>
                            <td className="py-2 px-2.5 text-gray-700">{c.mb || '—'}</td>
                            <td className="py-2 px-2.5 text-gray-700">{c.email || '—'}</td>
                            <td className="py-2 px-2.5 text-gray-700 whitespace-nowrap">{c.phone || '—'}</td>
                            <td className="py-2 px-2.5">
                              {c.roles.map(r => ROLE_LABELS[r]?.label || r).join(', ')}
                            </td>
                            <td className="py-2 px-2.5 whitespace-nowrap">
                              {STATUS_LABELS[c.status]?.label || c.status}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Výsledek po importu */}
          {importSummary && (
            <div className="p-4 rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-900">
              <div className="flex items-center gap-2 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>
                  Import dokončen: přidáno {importSummary.importedCount} kontaktů
                  {importSummary.updatedCount > 0 ? `, doplněno ${importSummary.updatedCount}` : ''}
                  {importSummary.skippedCount > 0 ? `, přeskočeno ${importSummary.skippedCount} duplicitních e-mailů` : ''}.
                </span>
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
              disabled={loading || builtPreview.contacts.length === 0}
              onClick={handleExecuteImport}
              className="px-5 py-2.5 text-xs font-bold bg-[#cb2f1d] text-white hover:bg-[#a92011] rounded-xl shadow-xs transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading
                ? 'Ukládám do databáze...'
                : `Importovat ${builtPreview.contacts.length} kontaktů`}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
