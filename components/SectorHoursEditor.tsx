"use client";

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { roundVolunteerHours } from '@/lib/roleSchema';

export interface SectorHourRow {
  sector: string;
  hours: string;
}

const SUGGESTED_SECTORS = [
  'senioři',
  'děti',
  'společník seniora',
  'interní pro Letokruh',
  'kultura',
  'administrativa',
  'ostatní',
];

export function mapToSectorRows(map?: Record<string, number>): SectorHourRow[] {
  if (!map || typeof map !== 'object') return [];
  return Object.entries(map)
    .filter(([k, v]) => k.trim() && Number.isFinite(Number(v)) && Number(v) > 0)
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .map(([sector, hours]) => ({ sector, hours: String(hours) }));
}

export function sectorRowsToMap(rows: SectorHourRow[]): Record<string, number> {
  const result: Record<string, number> = {};
  for (const row of rows) {
    const key = row.sector.trim();
    const num = parseFloat(row.hours.replace(',', '.'));
    if (!key || !Number.isFinite(num) || num <= 0) continue;
    result[key] = roundVolunteerHours((result[key] || 0) + num);
  }
  return result;
}

interface SectorHoursEditorProps {
  rows: SectorHourRow[];
  onChange: (nextRows: SectorHourRow[]) => void;
  datalistId?: string;
}

export default function SectorHoursEditor({
  rows,
  onChange,
  datalistId = 'letokruh-sector-suggestions',
}: SectorHoursEditorProps) {
  const [newSector, setNewSector] = useState('');
  const [newHours, setNewHours] = useState('');

  const handleRowChange = (index: number, field: 'sector' | 'hours', value: string) => {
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
    onChange([...rows, { sector: s || 'ostatní', hours: h || '0' }]);
    setNewSector('');
    setNewHours('');
  };

  const total = roundVolunteerHours(
    rows.reduce((sum, r) => {
      const n = parseFloat(r.hours.replace(',', '.'));
      return sum + (Number.isFinite(n) && n > 0 ? n : 0);
    }, 0)
  );

  return (
    <div className="space-y-2 rounded-xl border border-[#eaddd3] bg-white p-3">
      <datalist id={datalistId}>
        {SUGGESTED_SECTORS.map(s => (
          <option key={s} value={s} />
        ))}
      </datalist>

      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-gray-700 text-xs">
          Rozpis hodin podle odvětví
        </span>
        {rows.length > 0 && (
          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
            Součet: {total} h
          </span>
        )}
      </div>

      {rows.length > 0 ? (
        <div className="space-y-1.5">
          {rows.map((row, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                list={datalistId}
                value={row.sector}
                onChange={e => handleRowChange(idx, 'sector', e.target.value)}
                placeholder="Odvětví (např. senioři)"
                className="flex-1 min-w-0 px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs text-gray-900 bg-white focus:ring-2 focus:ring-[#cb2f1d] outline-none"
              />
              <input
                type="text"
                inputMode="decimal"
                value={row.hours}
                onChange={e => handleRowChange(idx, 'hours', e.target.value)}
                placeholder="0"
                className="w-20 px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs text-gray-900 bg-white text-right font-semibold focus:ring-2 focus:ring-[#cb2f1d] outline-none"
              />
              <span className="text-[11px] text-gray-500">h</span>
              <button
                type="button"
                onClick={() => handleRemoveRow(idx)}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                title="Odebrat odvětví"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[11px] text-gray-400 italic">
          Zatím bez rozpisu po odvětvích. Přidejte odvětví níže nebo nahrajte CSV tabulku hodin.
        </p>
      )}

      <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
        <input
          type="text"
          list={datalistId}
          value={newSector}
          onChange={e => setNewSector(e.target.value)}
          placeholder="Přidat odvětví (např. děti)"
          className="flex-1 min-w-0 px-2.5 py-1.5 border border-dashed border-gray-300 rounded-lg text-xs text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#cb2f1d] outline-none"
        />
        <input
          type="text"
          inputMode="decimal"
          value={newHours}
          onChange={e => setNewHours(e.target.value)}
          placeholder="hod."
          className="w-20 px-2.5 py-1.5 border border-dashed border-gray-300 rounded-lg text-xs text-gray-900 bg-gray-50 text-right focus:bg-white focus:ring-2 focus:ring-[#cb2f1d] outline-none"
        />
        <button
          type="button"
          onClick={handleAddRow}
          disabled={!newSector.trim() && !newHours.trim()}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition disabled:opacity-40 whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Přidat</span>
        </button>
      </div>
    </div>
  );
}
