"use client";

import React, { useState, useEffect } from 'react';
import { contactsService } from '@/lib/contactsService';
import * as XLSX from 'xlsx';
import {
  X,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Download,
  HelpCircle,
  Trash2,
  Layers,
  ArrowRight,
  UserCheck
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
  const [csvContent, setCsvContent] = useState('');
  const [fileName, setFileName] = useState('');
  const [isExcelFile, setIsExcelFile] = useState(false);
  const [availableSheets, setAvailableSheets] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [workbookRef, setWorkbookRef] = useState<XLSX.WorkBook | null>(null);
  const [targetRole, setTargetRole] = useState<string>('auto');
  const [importedInDbCount, setImportedInDbCount] = useState<number>(0);

  const [importResult, setImportResult] = useState<{ importedCount: number; errors: string[] } | null>(null);
  const [loading, setLoading] = useState(false);

  const checkImportedCount = async () => {
    try {
      const all = await contactsService.getContacts();
      const count = all.filter(c => c.id.startsWith('imp-')).length;
      setImportedInDbCount(count);
    } catch {
      setImportedInDbCount(0);
    }
  };

  useEffect(() => {
    if (isOpen) {
      checkImportedCount();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setImportResult(null);
    setLoading(true);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer.slice(0, 4));

      // Detekce Excel souboru: buď má příponu .xlsx/.xls, nebo začíná hlavičkou PK\x03\x04 (ZIP formát .xlsx)
      const isZipExcel = bytes[0] === 0x50 && bytes[1] === 0x4B && bytes[2] === 0x03 && bytes[3] === 0x04;
      const isOdfExcel = bytes[0] === 0xD0 && bytes[1] === 0xCF && bytes[2] === 0x11 && bytes[3] === 0xE0; // starý .xls
      const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || isZipExcel || isOdfExcel;

      if (isExcel) {
        setIsExcelFile(true);
        const wb = XLSX.read(arrayBuffer, { type: 'array' });
        setWorkbookRef(wb);
        setAvailableSheets(wb.SheetNames);

        // Zkusíme najít prioritní list (např. Zájemci nebo Aktivní dobrovolníci)
        const preferredSheet = wb.SheetNames.find(s => 
          /zajem|aktiv|dobrovol/i.test(s)
        ) || wb.SheetNames[0];

        setSelectedSheet(preferredSheet);
        const ws = wb.Sheets[preferredSheet];
        const csv = XLSX.utils.sheet_to_csv(ws, { FS: ';' });
        setCsvContent(csv);
      } else {
        // Jedná se o čistý textový CSV soubor
        setIsExcelFile(false);
        setAvailableSheets([]);
        setWorkbookRef(null);

        // Zkusíme nejdřív UTF-8
        let text = new TextDecoder('utf-8').decode(arrayBuffer);
        // Pokud UTF-8 obsahuje znaky poškození (replacement characters), zkusíme windows-1250 (typické pro český Excel)
        if (text.includes('\uFFFD')) {
          try {
            text = new TextDecoder('windows-1250').decode(arrayBuffer);
          } catch {
            // fallback na původní text
          }
        }
        setCsvContent(text);
      }
    } catch (err: any) {
      alert('Chyba při čtení souboru: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSheetChange = (sheetName: string) => {
    setSelectedSheet(sheetName);
    if (workbookRef && workbookRef.Sheets[sheetName]) {
      const ws = workbookRef.Sheets[sheetName];
      const csv = XLSX.utils.sheet_to_csv(ws, { FS: ';' });
      setCsvContent(csv);
      setImportResult(null);
    }
  };

  const handleExecuteImport = () => {
    if (!csvContent.trim()) {
      alert('Vyberte prosím Excel (.xlsx) nebo CSV soubor, případně vložte data.');
      return;
    }

    setLoading(true);
    try {
      const result = contactsService.parseAndImportCSV(csvContent, {
        sheetName: selectedSheet,
        fileName,
        targetRole: targetRole as any,
      });
      setImportResult(result);
      if (result.importedCount > 0) {
        onImportSuccess();
        checkImportedCount();
      }
    } catch (err: any) {
      alert('Chyba při zpracování: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConvertToActive = () => {
    const count = contactsService.changeImportedContactsRole('aktivni_dobrovolnik', 'aktivni');
    alert(`Úspěšně byla změněna role u ${count} kontaktů na: Aktivní dobrovolník (se stavem Aktivní).`);
    onImportSuccess();
    checkImportedCount();
  };

  const handleClearBadImports = () => {
    if (confirm('Chcete odstranit všechny naimportované kontakty z předchozího pokusu?')) {
      const removed = contactsService.clearImportedContacts();
      alert(`Bylo vymazáno ${removed} naimportovaných záznamů. Databáze je vyčištěna.`);
      onImportSuccess();
      setImportResult(null);
      checkImportedCount();
    }
  };

  const handleDownloadSample = () => {
    const sampleHeaders = 'Pořadové číslo;M/B;Jméno;Příjmení;E-mail;Telefon;Role;Město;Městská část;Organizace;Poznámka';
    const sampleRows = [
      '1;Bořislavka;Alena;Kovářová;alena.kovarova@seznam.cz;+420 777 111 222;dobrovolnik;Praha 6;Břevnov;Domov pro seniory Elišky Purkyňové;Zájem o předčítání',
      '2;Bořislavka;Karel;Veselý;karel.vesely@gmail.com;+420 602 333 444;darce;Praha 6;Dejvice;;Pravidelný dárce',
      '3;Michelská;Marie;Horáková;;+420 220 555 666;senior;Praha 4;Michle;Domov Sue Ryder;Klientka čekající na doprovod na procházky'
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

  // Náhled prvních několika řádků
  const previewRows = csvContent
    ? csvContent
        .split(/\r?\n/)
        .map(r => r.trim())
        .filter(r => r.length > 0)
        .slice(0, 4)
    : [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#eaddd3] w-full max-w-2xl overflow-hidden max-h-[92vh] flex flex-col font-sans">
        {/* Header */}
        <div className="px-6 py-4 bg-[#faf6f2] border-b border-[#eaddd3] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#cb2f1d]/10 text-[#cb2f1d] flex items-center justify-center">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#43382d]">
                Migrace kontaktů z Excelu (.xlsx) / CSV
              </h2>
              <p className="text-xs text-gray-500">
                Přímý import původních tabulek Letokruhu do centrální databáze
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
          {/* Rychlá oprava, pokud již v databázi existují naimportované kontakty z dřívějška */}
          {importedInDbCount > 0 && (
            <div className="bg-amber-50 border border-amber-300 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-950 shadow-xs">
              <div>
                <div className="font-bold flex items-center gap-1.5 text-sm text-[#cb2f1d]">
                  <UserCheck className="w-4 h-4 text-[#cb2f1d]" />
                  V databázi máte {importedInDbCount} kontaktů z nedávného importu
                </div>
                <p className="text-gray-700 text-xs mt-1">
                  Pokud se vám naimportovali dobrovolníci jako Zájemci, můžete je okamžitě 1 kliknutím přeřadit na <strong>Aktivní dobrovolníky</strong> (se stavem Aktivní), aniž byste museli tabulku nahrávat znovu.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleConvertToActive}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs transition shadow-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  Přeřadit na Aktivní dobrovolníky
                </button>
              </div>
            </div>
          )}

          {/* Návod a doporučení */}
          <div className="bg-[#faf6f2] border border-[#eaddd3] p-4 rounded-xl text-xs text-[#43382d] space-y-2">
            <div className="font-bold flex items-center gap-1.5 text-sm text-[#cb2f1d]">
              <HelpCircle className="w-4 h-4" /> Jak jednoduše nahrát soubor:
            </div>
            <p className="text-gray-700 leading-relaxed">
              Můžete nahrát přímo původní soubor sešitu <strong>.XLSX (Microsoft Excel)</strong> nebo <strong>.CSV</strong>. Systém automaticky přečte jednotlivé listy a správně dekóduje českou diakritiku (ž, š, č, ř...).
            </p>
            <div className="pt-1 flex items-center justify-between flex-wrap gap-2">
              <span className="text-[11px] text-gray-500">
                Podporuje: <strong>.xlsx, .xls i .csv</strong>
              </span>
              <button
                type="button"
                onClick={handleDownloadSample}
                className="text-[#cb2f1d] font-bold hover:underline flex items-center gap-1 text-xs"
              >
                <Download className="w-3.5 h-3.5" /> Stáhnout vzorovou CSV šablonu
              </button>
            </div>
          </div>

          {/* Upload Dropzone */}
          <div className="border-2 border-dashed border-[#eaddd3] hover:border-[#cb2f1d] rounded-2xl p-6 text-center bg-[#faf6f2]/50 transition cursor-pointer relative">
            <input
              type="file"
              accept=".xlsx,.xls,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-full bg-[#cb2f1d]/10 text-[#cb2f1d] flex items-center justify-center">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <p className="font-bold text-sm text-[#43382d]">
                {fileName ? fileName : 'Klikněte sem nebo přetáhněte soubor Excel (.xlsx) / CSV'}
              </p>
              <p className="text-xs text-gray-500">
                {fileName ? 'Soubor byl úspěšně načten' : 'Např. Seznam dobrovolníků.xlsx nebo Seznam dobrovolníků - AKTIVNÍ dobrovolníci'}
              </p>
            </div>
          </div>

          {/* Výběr listu (pokud je to Excel s více listy) */}
          {availableSheets.length > 0 && (
            <div className="bg-amber-50/70 border border-amber-200 p-3.5 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-amber-950 flex items-center gap-1.5 text-xs">
                  <Layers className="w-4 h-4 text-amber-700" />
                  Vyberte list z Excelu k importu:
                </label>
                <span className="text-[10px] text-amber-800 font-medium">
                  Nalezeno {availableSheets.length} listů
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {availableSheets.map(sheet => {
                  const isSelected = selectedSheet === sheet;
                  return (
                    <button
                      key={sheet}
                      type="button"
                      onClick={() => handleSheetChange(sheet)}
                      className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition border ${
                        isSelected
                          ? 'bg-[#cb2f1d] text-white border-[#cb2f1d] shadow-2xs'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {sheet}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Nastavení cílové role pro nahrávaná data */}
          <div className="bg-[#faf6f2] border border-[#eaddd3] p-3.5 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-[#43382d] flex items-center gap-1.5 text-xs">
                Cílová role pro importované kontakty:
              </label>
              <span className="text-[11px] text-gray-500">
                Přiřadí kontaktům správnou roli v databázi
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
              <select
                value={targetRole}
                onChange={e => setTargetRole(e.target.value)}
                className="w-full text-xs font-semibold border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#cb2f1d]/30"
              >
                <option value="auto">✨ Automaticky (podle názvu sešitu / souboru)</option>
                <option value="aktivni_dobrovolnik">🟢 Aktivní dobrovolník (stav: Aktivní)</option>
                <option value="neaktivni_dobrovolnik">⚪ Neaktivní dobrovolník (stav: Neaktivní)</option>
                <option value="zajemce">🔵 Zájemce o dobrovolnictví (stav: Nový zájemce)</option>
                <option value="prijimajici_osoba">🟣 Přijímající osoba (senior / klient)</option>
                <option value="pratele_letokruhu">🟠 Přátelé Letokruhu (akce / Dobroklub)</option>
                <option value="organizace">🏢 Organizace / Partner</option>
                <option value="darce">🪙 Dárce</option>
              </select>
              <div className="text-[11px] text-gray-600 bg-white/70 border border-gray-200/80 p-2 rounded-lg">
                {targetRole === 'auto' ? (
                  <span>
                    Detekce: {selectedSheet || fileName ? <strong>{selectedSheet || fileName}</strong> : 'podle názvu souboru nebo sloupců'}
                  </span>
                ) : (
                  <span>
                    Všem nahrávaným kontaktům se napevno nastaví zvolená role.
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Náhled načtených dat */}
          {previewRows.length > 0 && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                Náhled prvních načtených řádků:
              </label>
              <div className="bg-gray-50 border border-gray-200 p-3 rounded-xl font-mono text-[11px] text-gray-700 overflow-x-auto max-h-32 space-y-1">
                {previewRows.map((r, i) => (
                  <div key={i} className="truncate whitespace-pre">
                    <span className="text-gray-400 select-none mr-2">{i + 1}.</span>
                    {r}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Výsledek importu */}
          {importResult && (
            <div
              className={`p-4 rounded-xl border ${
                importResult.importedCount > 0
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm mb-1">
                {importResult.importedCount > 0 ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>Úspěšně importováno {importResult.importedCount} kontaktů!</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-amber-600" />
                    <span>Nepodařilo se importovat žádné kontakty. Zkontrolujte prosím strukturu sloupců.</span>
                  </>
                )}
              </div>
              {importResult.errors.length > 0 && (
                <div className="mt-2 text-xs text-amber-800 space-y-0.5">
                  <p className="font-semibold">Upozornění / chyby:</p>
                  {importResult.errors.slice(0, 5).map((err, idx) => (
                    <p key={idx}>• {err}</p>
                  ))}
                  {importResult.errors.length > 5 && (
                    <p>... a dalších {importResult.errors.length - 5} chyb.</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleClearBadImports}
            className="px-3 py-1.5 text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition flex items-center gap-1.5 border border-red-200"
            title="Smaže záznamy z nepovedeného importu"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Vymazat předchozí importy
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
              disabled={loading || !csvContent.trim()}
              onClick={handleExecuteImport}
              className="px-5 py-2.5 text-xs font-bold bg-[#cb2f1d] text-white hover:bg-[#a92011] rounded-xl shadow-xs transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? 'Zpracovávám...' : 'Spustit import do databáze'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
