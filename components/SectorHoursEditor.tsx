"use client";

import React, { useMemo, useState } from 'react';
import { Plus, Trash2, MapPin, Calendar } from 'lucide-react';
import { VolunteerHourRecord } from '@/lib/types';
import {
  computeSectorTotalsFromRecords,
  formatCzechHours,
  getSectorBadgeClass,
  getSortedHoursBySector,
  getSortedMonthEntries,
  recordsToFallbackFromSectorMap,
  roundVolunteerHours,
} from '@/lib/roleSchema';

export interface EditableHourRow {
  sector: string;
  district: string;
  year: string;
  activityType: string;
  hours: string;
  months?: Record<string, number>;
}

const SUGGESTED_SECTORS = [
  'senioři',
  'společník seniora',
  'děti',
  'interní pro Letokruh',
  'kultura',
  'administrativa',
  'ostatní',
];

export function contactToEditableHourRows(
  records?: VolunteerHourRecord[],
  sectorMap?: Record<string, number>
): EditableHourRow[] {
  const source =
    Array.isArray(records) && records.length > 0
      ? records
      : recordsToFallbackFromSectorMap(sectorMap);

  return source.map(r => ({
    sector: r.sector || '',
    district: r.district || '',
    year: r.year || '',
    activityType: r.activityType || '',
    hours: r.hours !== undefined && r.hours !== null ? String(r.hours) : '',
    ...(r.months ? { months: { ...r.months } } : {}),
  }));
}

export function editableRowsToRecords(rows: EditableHourRow[]): VolunteerHourRecord[] {
  const result: VolunteerHourRecord[] = [];
  for (const row of rows) {
    const sector = row.sector.trim();
    const num = parseFloat(row.hours.replace(',', '.'));
    if (!sector || !Number.isFinite(num) || num <= 0) continue;
    result.push({
      sector,
      ...(row.district.trim() ? { district: row.district.trim() } : {}),
      ...(row.year.trim() ? { year: row.year.trim() } : {}),
      ...(row.activityType.trim() ? { activityType: row.activityType.trim() } : {}),
      hours: roundVolunteerHours(num),
      ...(row.months && Object.keys(row.months).length > 0 ? { months: { ...row.months } } : {}),
    });
  }
  return result;
}

interface VolunteerHoursSummaryProps {
  totalHours?: number;
  hoursBySector?: Record<string, number>;
  records?: VolunteerHourRecord[];
}

/**
 * Přehledný read-only přehled dobrovolnických hodin po kategoriích, lokalitách a měsících
 * (barevně odpovídá tabulce Seznam dobrovolníků Letokruhu).
 */
export function VolunteerHoursSummary({
  totalHours,
  hoursBySector,
  records,
}: VolunteerHoursSummaryProps) {
  const effectiveRecords = useMemo(() => {
    if (Array.isArray(records) && records.length > 0) return records;
    return recordsToFallbackFromSectorMap(hoursBySector);
  }, [records, hoursBySector]);

  const years = useMemo(() => {
    const set = new Set<string>();
    effectiveRecords.forEach(r => {
      if (r.year?.trim()) set.add(r.year.trim());
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [effectiveRecords]);

  const [selectedYear, setSelectedYear] = useState<string>('all');

  const visibleRecords = useMemo(() => {
    const filtered =
      selectedYear === 'all'
        ? effectiveRecords
        : effectiveRecords.filter(r => (r.year || '').trim() === selectedYear);

    return [...filtered].sort((a, b) => {
      if (b.hours !== a.hours) return b.hours - a.hours;
      return a.sector.localeCompare(b.sector, 'cs');
    });
  }, [effectiveRecords, selectedYear]);

  const visibleSectorTotals = useMemo(() => {
    if (visibleRecords.length > 0) {
      return getSortedHoursBySector(computeSectorTotalsFromRecords(visibleRecords));
    }
    return getSortedHoursBySector(hoursBySector);
  }, [visibleRecords, hoursBySector]);

  const visibleTotal = useMemo(() => {
    if (visibleRecords.length > 0) {
      return roundVolunteerHours(visibleRecords.reduce((s, r) => s + (Number(r.hours) || 0), 0));
    }
    return totalHours ?? 0;
  }, [visibleRecords, totalHours]);

  const hasDetailColumns = visibleRecords.some(
    r => Boolean(r.district) || Boolean(r.activityType) || Boolean(r.months && Object.keys(r.months).length > 0)
  );

  return (
    <div className="bg-emerald-50/45 border border-emerald-200 rounded-xl p-4 space-y-3">
      {/* Hlavička s celkovým součtem a případným přepínačem roků */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#43382d]">Dobrovolnické hodiny celkem:</span>
          <span className="font-black text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 rounded-md text-xs">
            {formatCzechHours(visibleTotal)}
          </span>
        </div>

        {years.length > 1 && (
          <div className="flex items-center gap-1 text-[11px]">
            <button
              type="button"
              onClick={() => setSelectedYear('all')}
              className={`px-2 py-0.5 rounded-md font-bold transition border ${
                selectedYear === 'all'
                  ? 'bg-[#43382d] text-white border-[#43382d]'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              Vše
            </button>
            {years.map(y => (
              <button
                key={y}
                type="button"
                onClick={() => setSelectedYear(y)}
                className={`px-2 py-0.5 rounded-md font-bold transition border ${
                  selectedYear === y
                    ? 'bg-[#cb2f1d] text-white border-[#cb2f1d]'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {y}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Barevné souhrnné štítky po kategoriích */}
      {visibleSectorTotals.length > 0 && (
        <div className="space-y-1">
          <span className="text-[11px] font-semibold text-gray-600 block">
            Přehled podle kategorií:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {visibleSectorTotals.map(([sector, hrs]) => (
              <span
                key={sector}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${getSectorBadgeClass(
                  sector
                )}`}
              >
                <span>{sector}</span>
                <span className="bg-white/75 px-1.5 py-0.2 rounded-full text-[11px]">
                  {formatCzechHours(hrs)}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Detailní tabulka kategorií / lokalit / měsíců (pokud jsou k dispozici) */}
      {visibleRecords.length > 0 && hasDetailColumns && (
        <div className="bg-white border border-emerald-200/80 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead className="bg-[#faf6f2] text-[#43382d] font-bold border-b border-[#eaddd3]">
                <tr>
                  <th className="py-1.5 px-2.5 whitespace-nowrap">Kategorie</th>
                  <th className="py-1.5 px-2.5 whitespace-nowrap">Lokalita</th>
                  <th className="py-1.5 px-2.5">Měsíce</th>
                  <th className="py-1.5 px-2.5 text-right whitespace-nowrap">Hodiny</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {visibleRecords.map((rec, idx) => {
                  const monthEntries = getSortedMonthEntries(rec.months);
                  return (
                    <tr key={`${rec.sector}-${rec.district || ''}-${rec.year || ''}-${idx}`}>
                      <td className="py-2 px-2.5 align-top whitespace-nowrap">
                        <div className="flex items-center gap-1 flex-wrap">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full border font-bold text-[10px] ${getSectorBadgeClass(
                              rec.sector
                            )}`}
                          >
                            {rec.sector}
                          </span>
                          {rec.activityType && (
                            <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 font-bold text-[10px] border border-gray-200">
                              {rec.activityType}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2 px-2.5 align-top text-gray-700 whitespace-nowrap">
                        <div>{rec.district || '—'}</div>
                        {rec.year && years.length === 1 && (
                          <div className="text-[10px] text-gray-400">{rec.year}</div>
                        )}
                        {rec.year && years.length > 1 && selectedYear === 'all' && (
                          <div className="text-[10px] text-gray-500 font-semibold">{rec.year}</div>
                        )}
                      </td>
                      <td className="py-2 px-2.5 align-top">
                        {monthEntries.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {monthEntries.map(([m, h]) => (
                              <span
                                key={m}
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-gray-50 border border-gray-200 text-gray-700 text-[10px]"
                              >
                                <span className="text-gray-500 font-semibold">{m}:</span>
                                <span className="font-bold text-gray-900">
                                  {Number.isInteger(h) ? h : h.toFixed(1).replace('.', ',')}
                                </span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-2 px-2.5 align-top text-right font-bold text-emerald-800 whitespace-nowrap">
                        {formatCzechHours(rec.hours)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {visibleRecords.length === 0 && visibleTotal === 0 && (
        <p className="text-[11px] text-gray-500 italic">
          Zatím nejsou zapsány žádné dobrovolnické hodiny.
        </p>
      )}
    </div>
  );
}

interface SectorHoursEditorProps {
  rows: EditableHourRow[];
  onChange: (nextRows: EditableHourRow[]) => void;
  datalistId?: string;
}

/**
 * Editovatelný přehled dobrovolnických hodin po kategoriích, lokalitách a rocích (pro koordinátora).
 */
export default function SectorHoursEditor({
  rows,
  onChange,
  datalistId = 'letokruh-sector-suggestions',
}: SectorHoursEditorProps) {
  const [newSector, setNewSector] = useState('');
  const [newDistrict, setNewDistrict] = useState('');
  const [newYear, setNewYear] = useState(String(new Date().getFullYear()));
  const [newHours, setNewHours] = useState('');

  const handleRowChange = (
    index: number,
    field: 'sector' | 'district' | 'year' | 'activityType' | 'hours',
    value: string
  ) => {
    const next = rows.map((r, i) => (i === index ? { ...r, [field]: value } : r));
    onChange(next);
  };

  const handleRemoveRow = (index: number) => {
    onChange(rows.filter((_, i) => i !== index));
  };

  const handleAddRow = () => {
    const s = newSector.trim();
    const h = newHours.trim();
    if (!s && !h) return;
    onChange([
      ...rows,
      {
        sector: s || 'ostatní',
        district: newDistrict.trim(),
        year: newYear.trim(),
        activityType: '',
        hours: h || '0',
      },
    ]);
    setNewSector('');
    setNewDistrict('');
    setNewHours('');
  };

  const previewRecords = useMemo(() => editableRowsToRecords(rows), [rows]);
  const sectorTotals = useMemo(
    () => getSortedHoursBySector(computeSectorTotalsFromRecords(previewRecords)),
    [previewRecords]
  );
  const total = useMemo(
    () => roundVolunteerHours(previewRecords.reduce((sum, r) => sum + r.hours, 0)),
    [previewRecords]
  );

  return (
    <div className="space-y-3 rounded-xl border border-[#eaddd3] bg-white p-3.5">
      <datalist id={datalistId}>
        {SUGGESTED_SECTORS.map(s => (
          <option key={s} value={s} />
        ))}
      </datalist>

      {/* Hlavička a souhrn po kategoriích */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="font-bold text-gray-800 text-xs">
          Hodiny podle kategorií a lokalit
        </span>
        {rows.length > 0 && (
          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
            Celkem: {formatCzechHours(total)}
          </span>
        )}
      </div>

      {/* Barevné souhrnné štítky po kategoriích */}
      {sectorTotals.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {sectorTotals.map(([sector, hrs]) => (
            <span
              key={sector}
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${getSectorBadgeClass(
                sector
              )}`}
            >
              <span>{sector}</span>
              <span className="bg-white/75 px-1.5 rounded-full text-[10px]">
                {formatCzechHours(hrs)}
              </span>
            </span>
          ))}
        </div>
      )}

      {/* Hlavička sloupců pro přehlednost */}
      <div className="hidden sm:grid sm:grid-cols-12 gap-1.5 px-2 text-[10px] font-semibold text-gray-500">
        <div className="sm:col-span-4">Kategorie</div>
        <div className="sm:col-span-3">Lokalita</div>
        <div className="sm:col-span-2">Rok</div>
        <div className="sm:col-span-2 text-right">Hodiny</div>
        <div className="sm:col-span-1"></div>
      </div>

      {/* Řádky záznamů */}
      {rows.length > 0 ? (
        <div className="space-y-2">
          {rows.map((row, idx) => {
            const monthEntries = getSortedMonthEntries(row.months);
            return (
              <div
                key={idx}
                className="rounded-lg border border-gray-200 bg-[#faf6f2]/40 p-2 space-y-1.5"
              >
                <div className="grid grid-cols-12 gap-1.5 items-center">
                  <input
                    type="text"
                    list={datalistId}
                    value={row.sector}
                    onChange={e => handleRowChange(idx, 'sector', e.target.value)}
                    className="col-span-12 sm:col-span-4 px-2 py-1.5 border border-gray-300 rounded-md text-xs text-gray-900 bg-white font-semibold focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                  <div className="col-span-6 sm:col-span-3 relative">
                    <MapPin className="w-3 h-3 text-gray-400 absolute left-1.5 top-2 pointer-events-none" />
                    <input
                      type="text"
                      value={row.district}
                      onChange={e => handleRowChange(idx, 'district', e.target.value)}
                      className="w-full pl-5 pr-1.5 py-1.5 border border-gray-300 rounded-md text-xs text-gray-900 bg-white focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                    />
                  </div>
                  <div className="col-span-3 sm:col-span-2 relative">
                    <Calendar className="w-3 h-3 text-gray-400 absolute left-1.5 top-2 pointer-events-none" />
                    <input
                      type="text"
                      value={row.year}
                      onChange={e => handleRowChange(idx, 'year', e.target.value)}
                      className="w-full pl-5 pr-1 py-1.5 border border-gray-300 rounded-md text-xs text-gray-900 bg-white focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={row.hours}
                    onChange={e => handleRowChange(idx, 'hours', e.target.value)}
                    className="col-span-2 sm:col-span-2 px-2 py-1.5 border border-gray-300 rounded-md text-xs text-gray-900 bg-white text-right font-bold focus:ring-2 focus:ring-[#cb2f1d] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveRow(idx)}
                    className="col-span-1 flex items-center justify-center p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition"
                    title="Odebrat záznam"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Měsíční detail + typ z tabulky */}
                {(monthEntries.length > 0 || row.activityType) && (
                  <div className="flex flex-wrap items-center gap-1 pt-0.5 pl-0.5">
                    {row.activityType && (
                      <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 font-bold text-[10px] border border-gray-200 mr-1">
                        Typ: {row.activityType}
                      </span>
                    )}
                    {monthEntries.map(([m, h]) => (
                      <span
                        key={m}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white border border-gray-200 text-gray-700 text-[10px]"
                      >
                        <span className="text-gray-500 font-semibold">{m}:</span>
                        <span className="font-bold text-gray-900">
                          {Number.isInteger(h) ? h : h.toFixed(1).replace('.', ',')}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-[11px] text-gray-400 italic">
          Zatím bez rozpisu po kategoriích. Přidejte řádek níže nebo nahrajte tabulku HODINY jako CSV.
        </p>
      )}

      {/* Přidání nového řádku */}
      <div className="pt-2 border-t border-gray-100 space-y-1">
        <div className="text-[10px] font-semibold text-gray-500 px-0.5">
          Přidat nový záznam (kategorie | lokalita | rok | hodiny)
        </div>
        <div className="grid grid-cols-12 gap-1.5 items-center">
          <input
            type="text"
            list={datalistId}
            value={newSector}
            onChange={e => setNewSector(e.target.value)}
            className="col-span-12 sm:col-span-4 px-2 py-1.5 border border-dashed border-gray-300 rounded-md text-xs text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#cb2f1d] outline-none"
          />
          <input
            type="text"
            value={newDistrict}
            onChange={e => setNewDistrict(e.target.value)}
            className="col-span-5 sm:col-span-3 px-2 py-1.5 border border-dashed border-gray-300 rounded-md text-xs text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#cb2f1d] outline-none"
          />
          <input
            type="text"
            value={newYear}
            onChange={e => setNewYear(e.target.value)}
            className="col-span-3 sm:col-span-2 px-2 py-1.5 border border-dashed border-gray-300 rounded-md text-xs text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#cb2f1d] outline-none"
          />
          <input
            type="text"
            inputMode="decimal"
            value={newHours}
            onChange={e => setNewHours(e.target.value)}
            className="col-span-2 sm:col-span-1 px-1.5 py-1.5 border border-dashed border-gray-300 rounded-md text-xs text-gray-900 bg-gray-50 text-right focus:bg-white focus:ring-2 focus:ring-[#cb2f1d] outline-none"
          />
          <button
            type="button"
            onClick={handleAddRow}
            disabled={!newSector.trim() && !newHours.trim()}
            className="col-span-2 inline-flex items-center justify-center gap-1 px-2 py-1.5 bg-emerald-600 text-white rounded-md text-xs font-bold hover:bg-emerald-700 transition disabled:opacity-40 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Přidat</span>
          </button>
        </div>
      </div>
    </div>
  );
}
