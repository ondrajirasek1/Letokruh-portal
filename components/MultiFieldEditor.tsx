"use client";

import React from 'react';
import { Plus, X } from 'lucide-react';
import { VolunteerAssignment } from '@/lib/types';
import { getSectorBadgeClass } from '@/lib/roleSchema';

export const DEFAULT_TARGET_GROUPS = [
  'senioři',
  'společník seniora',
  'děti',
  'interní pro Letokruh',
  'ostatní',
];

export const PRAGUE_DISTRICTS_SUGGESTIONS = Array.from(
  { length: 22 },
  (_, i) => `Praha ${i + 1}`
);

interface VolunteerAssignmentsEditorProps {
  assignments: VolunteerAssignment[];
  onChange: (next: VolunteerAssignment[]) => void;
  datalistId?: string;
}

/**
 * Editovatelná tabulka propojených řádků: Místo dobrovolničení | Lokalita (MČ Praha) | Cílová skupina.
 * Všechny 3 údaje patří vždy k sobě na jednom řádku.
 */
export function VolunteerAssignmentsEditor({
  assignments,
  onChange,
  datalistId = 'letokruh-assignment-districts',
}: VolunteerAssignmentsEditorProps) {
  const rows: VolunteerAssignment[] =
    assignments.length > 0 ? assignments : [{ place: '', district: '', targetGroup: '' }];

  const updateRow = (
    index: number,
    field: 'place' | 'district' | 'targetGroup',
    value: string
  ) => {
    const next = rows.map((r, i) => (i === index ? { ...r, [field]: value } : r));
    onChange(next);
  };

  const removeRow = (index: number) => {
    if (rows.length <= 1) {
      onChange([]);
      return;
    }
    onChange(rows.filter((_, i) => i !== index));
  };

  const addRow = () => {
    onChange([...rows, { place: '', district: '', targetGroup: '' }]);
  };

  return (
    <div className="space-y-2">
      <datalist id={datalistId}>
        {PRAGUE_DISTRICTS_SUGGESTIONS.map(d => (
          <option key={d} value={d} />
        ))}
      </datalist>

      {/* Hlavička sloupců */}
      <div className="hidden sm:grid sm:grid-cols-12 gap-2 px-1 text-[11px] font-semibold text-gray-600">
        <div className="sm:col-span-5">Místo dobrovolničení (org. / klient)</div>
        <div className="sm:col-span-3">Lokalita (MČ Praha)</div>
        <div className="sm:col-span-3">Cílová skupina</div>
        <div className="sm:col-span-1"></div>
      </div>

      <div className="space-y-2">
        {rows.map((row, idx) => {
          const currentGroup = (row.targetGroup || '').trim();
          const hasCustomLegacyGroup =
            Boolean(currentGroup) &&
            !DEFAULT_TARGET_GROUPS.some(g => g.toLowerCase() === currentGroup.toLowerCase());
          const hasAnyValue = Boolean(row.place?.trim() || row.district?.trim() || currentGroup);

          return (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center rounded-xl border border-[#eaddd3] bg-white p-2 sm:p-1.5 shadow-2xs"
            >
              <div className="sm:col-span-5">
                <label className="sm:hidden block text-[10px] font-semibold text-gray-500 mb-0.5">
                  Místo dobrovolničení (org. / klient)
                </label>
                <input
                  type="text"
                  value={row.place || ''}
                  onChange={e => updateRow(idx, 'place', e.target.value)}
                  className="w-full px-2.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none text-xs text-gray-900 bg-white font-medium"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="sm:hidden block text-[10px] font-semibold text-gray-500 mb-0.5">
                  Lokalita (MČ Praha)
                </label>
                <input
                  type="text"
                  list={datalistId}
                  value={row.district || ''}
                  onChange={e => updateRow(idx, 'district', e.target.value)}
                  className="w-full px-2.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none text-xs text-gray-900 bg-white font-medium"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="sm:hidden block text-[10px] font-semibold text-gray-500 mb-0.5">
                  Cílová skupina
                </label>
                <select
                  value={row.targetGroup || ''}
                  onChange={e => updateRow(idx, 'targetGroup', e.target.value)}
                  className={`w-full px-2 py-2 border rounded-lg focus:ring-2 focus:ring-[#cb2f1d] outline-none text-xs font-bold ${
                    currentGroup
                      ? getSectorBadgeClass(currentGroup)
                      : 'border-gray-300 bg-white text-gray-600 font-medium'
                  }`}
                >
                  <option value="" className="bg-white text-gray-600">
                    — Vyberte —
                  </option>
                  {DEFAULT_TARGET_GROUPS.map(g => (
                    <option key={g} value={g} className="bg-white text-gray-900">
                      {g}
                    </option>
                  ))}
                  {hasCustomLegacyGroup && (
                    <option value={currentGroup} className="bg-white text-gray-900">
                      {currentGroup}
                    </option>
                  )}
                </select>
              </div>

              <div className="sm:col-span-1 flex justify-end sm:justify-center">
                {(rows.length > 1 || hasAnyValue) && (
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="Odebrat tento řádek"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={addRow}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-[#cb2f1d]/50 text-[#cb2f1d] hover:bg-[#cb2f1d]/5 text-xs font-bold transition"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>Přidat další působení (místo + lokalita + skupina)</span>
      </button>
    </div>
  );
}

/**
 * Přehledná read-only tabulka působení (pro náhled člena v osobním profilu).
 */
export function VolunteerAssignmentsTable({
  assignments,
}: {
  assignments: VolunteerAssignment[];
}) {
  if (assignments.length === 0) {
    return (
      <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs">
        <span className="text-[11px] text-emerald-800 font-semibold block mb-0.5">
          Kde působí &amp; cílová skupina:
        </span>
        <span className="text-sm font-bold text-emerald-950">
          Zatím nespárováno (v řešení koordinátora)
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 overflow-hidden">
      <div className="px-3.5 py-2 bg-emerald-50 border-b border-emerald-200 text-[11px] font-bold text-emerald-900 uppercase tracking-wider">
        Kde působí (místo, lokalita &amp; cílová skupina)
      </div>
      <div className="overflow-x-auto bg-white">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-[#faf6f2] text-[11px] font-bold text-[#43382d] border-b border-[#eaddd3]">
            <tr>
              <th className="py-2 px-3">Místo dobrovolničení</th>
              <th className="py-2 px-3 whitespace-nowrap">Lokalita</th>
              <th className="py-2 px-3 whitespace-nowrap">Cílová skupina</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {assignments.map((row, idx) => (
              <tr key={idx}>
                <td className="py-2 px-3 font-semibold text-gray-900">{row.place || '—'}</td>
                <td className="py-2 px-3 text-gray-700 whitespace-nowrap">{row.district || '—'}</td>
                <td className="py-2 px-3 whitespace-nowrap">
                  {row.targetGroup ? (
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold border ${getSectorBadgeClass(
                        row.targetGroup
                      )}`}
                    >
                      {row.targetGroup}
                    </span>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
