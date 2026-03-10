'use client'

import type { Status, Region, EventType, Format } from '@/lib/data'
import { STATUS_LABELS } from '@/lib/data'

export type Filters = {
  status: Status | 'all'
  region: Region | 'all'
  type: EventType | 'all'
  format: Format | 'all'
}

type Props = {
  filters: Filters
  onChange: (f: Filters) => void
  counts?: Record<string, number>
}

const sel = "border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 text-gray-700"

export default function FilterBar({ filters, onChange, counts }: Props) {
  function set(key: keyof Filters, value: string) {
    onChange({ ...filters, [key]: value })
  }

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-xs text-gray-400 font-medium">Filter:</span>

      <select value={filters.status} onChange={e => set('status', e.target.value)} className={sel}>
        <option value="all">All Statuses{counts ? ` (${Object.values(counts).reduce((a, b) => a + b, 0)})` : ''}</option>
        {(Object.keys(STATUS_LABELS) as Status[]).map(s => (
          <option key={s} value={s}>{STATUS_LABELS[s]}{counts?.[s] !== undefined ? ` (${counts[s]})` : ''}</option>
        ))}
      </select>

      <select value={filters.region} onChange={e => set('region', e.target.value)} className={sel}>
        <option value="all">All Regions</option>
        {(['UCAN', 'LATAM', 'EMEA', 'APAC', 'Global'] as Region[]).map(r => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>

      <select value={filters.type} onChange={e => set('type', e.target.value)} className={sel}>
        <option value="all">All Types</option>
        {(['Tentpole', 'Bespoke', 'Foundational'] as EventType[]).map(t => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>

      <select value={filters.format} onChange={e => set('format', e.target.value)} className={sel}>
        <option value="all">All Formats</option>
        {(['Live', 'Virtual', 'Hybrid'] as Format[]).map(f => (
          <option key={f} value={f}>{f}</option>
        ))}
      </select>
    </div>
  )
}

export function applyFilters<T extends { status: Status; region: Region; type: EventType; format: Format }>(events: T[], filters: Filters): T[] {
  return events.filter(e =>
    (filters.status === 'all' || e.status === filters.status) &&
    (filters.region === 'all' || e.region === filters.region) &&
    (filters.type === 'all' || e.type === filters.type) &&
    (filters.format === 'all' || e.format === filters.format)
  )
}
