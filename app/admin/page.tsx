'use client'

import { useEffect, useState } from 'react'
import { getEvents, STATUS_COLORS, STATUS_LABELS } from '@/lib/data'
import type { EngagementEvent, Status, Region, EventType } from '@/lib/data'
import EventDetailModal from '../components/EventDetailModal'
import FilterBar, { applyFilters } from '../components/FilterBar'
import type { Filters } from '../components/FilterBar'

type FunnelStep = { label: string; statuses: Status[]; color: string; bg: string }

const FUNNEL_STEPS: FunnelStep[] = [
  { label: 'Submitted', statuses: ['pending_triage'], color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200' },
  { label: 'In Progress', statuses: ['approved', 'in_progress'], color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
  { label: 'Completed', statuses: ['completed'], color: 'text-gray-700', bg: 'bg-gray-50 border-gray-200' },
  { label: 'Declined', statuses: ['declined'], color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
]

function StatCard({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

export default function AdminDashboard() {
  const [allEvents, setAllEvents] = useState<EngagementEvent[]>([])
  const [selected, setSelected] = useState<EngagementEvent | null>(null)
  const [filters, setFilters] = useState<Filters>({ status: 'all', region: 'all', type: 'all', format: 'all' })
  const [activeFunnel, setActiveFunnel] = useState<string | null>(null)

  useEffect(() => {
    setAllEvents(getEvents())
  }, [])

  function refresh() { setAllEvents(getEvents()) }

  // Funnel counts
  const funnelCounts: Record<string, number> = {}
  FUNNEL_STEPS.forEach(step => {
    funnelCounts[step.label] = allEvents.filter(e => step.statuses.includes(e.status)).length
  })
  const total = allEvents.length

  // Apply funnel filter if active
  let baseEvents = allEvents
  if (activeFunnel) {
    const step = FUNNEL_STEPS.find(s => s.label === activeFunnel)
    if (step) baseEvents = allEvents.filter(e => step.statuses.includes(e.status))
  }
  const filtered = applyFilters(baseEvents, filters)

  const counts: Record<string, number> = {}
  allEvents.forEach(e => { counts[e.status] = (counts[e.status] || 0) + 1 })

  // Region breakdown
  const byRegion: Record<string, number> = {}
  allEvents.forEach(e => { byRegion[e.region] = (byRegion[e.region] || 0) + 1 })

  // Type breakdown
  const byType: Record<string, number> = {}
  allEvents.forEach(e => { byType[e.type] = (byType[e.type] || 0) + 1 })

  // Total audience
  const totalAudience = allEvents
    .filter(e => e.status !== 'declined')
    .reduce((sum, e) => sum + e.est_audience_size, 0)

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of all influencer engagement opportunities across the funnel.</p>
      </div>

      {/* Funnel overview */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {FUNNEL_STEPS.map((step, i) => {
          const count = funnelCounts[step.label]
          const pct = total > 0 ? Math.round((count / total) * 100) : 0
          const isActive = activeFunnel === step.label
          return (
            <button key={step.label} onClick={() => setActiveFunnel(isActive ? null : step.label)}
              className={`border rounded-2xl p-5 text-left transition-all relative ${step.bg} ${isActive ? 'ring-2 ring-orange-400 border-orange-300' : 'hover:shadow-sm'}`}>
              {i < FUNNEL_STEPS.length - 1 && (
                <div className="absolute -right-2 top-1/2 -translate-y-1/2 z-10 text-gray-300 text-lg hidden lg:block">›</div>
              )}
              <p className={`text-3xl font-bold ${step.color}`}>{count}</p>
              <p className={`text-sm font-semibold mt-1 ${step.color}`}>{step.label}</p>
              <p className="text-xs text-gray-400 mt-1">{pct}% of total</p>
              <div className="mt-3 h-1 bg-gray-200 rounded-full">
                <div className={`h-1 rounded-full ${step.color.replace('text-', 'bg-')}`} style={{ width: `${pct}%` }} />
              </div>
            </button>
          )
        })}
      </div>
      {activeFunnel && (
        <p className="text-xs text-orange-600 mb-4 -mt-2">
          Filtered to: <strong>{activeFunnel}</strong>
          <button onClick={() => setActiveFunnel(null)} className="ml-2 underline">Clear</button>
        </p>
      )}

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Requests" value={total} />
        <StatCard label="Est. Total Reach" value={totalAudience >= 1000000 ? `${(totalAudience / 1000000).toFixed(1)}M` : totalAudience.toLocaleString()} sub="across active engagements" />
        <StatCard label="Most Active Region" value={Object.entries(byRegion).sort((a, b) => b[1] - a[1])[0]?.[0] || '—'} sub={`${Object.entries(byRegion).sort((a, b) => b[1] - a[1])[0]?.[1] || 0} requests`} />
        <StatCard label="Most Common Type" value={Object.entries(byType).sort((a, b) => b[1] - a[1])[0]?.[0] || '—'} sub={`${Object.entries(byType).sort((a, b) => b[1] - a[1])[0]?.[1] || 0} requests`} />
      </div>

      {/* Breakdown grids */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Region breakdown */}
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">By Region</h3>
          <div className="space-y-2">
            {(['UCAN', 'EMEA', 'APAC', 'LATAM', 'Global'] as Region[]).map(r => {
              const n = byRegion[r] || 0
              const pct = total > 0 ? Math.round((n / total) * 100) : 0
              return (
                <div key={r} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-14">{r}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full">
                    <div className="h-2 bg-orange-400 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs font-medium text-gray-700 w-6 text-right">{n}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Type breakdown */}
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">By Type</h3>
          <div className="space-y-2">
            {(['Tentpole', 'Bespoke', 'Foundational'] as EventType[]).map(t => {
              const n = byType[t] || 0
              const pct = total > 0 ? Math.round((n / total) * 100) : 0
              return (
                <div key={t} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-24">{t}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full">
                    <div className="h-2 bg-blue-400 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs font-medium text-gray-700 w-6 text-right">{n}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Full request list */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-900">All Requests</h2>
        <FilterBar filters={filters} onChange={setFilters} counts={counts} />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl py-12 text-center">
          <p className="text-gray-400 text-sm">No requests match the current filters.</p>
          <button onClick={() => { setFilters({ status: 'all', region: 'all', type: 'all', format: 'all' }); setActiveFunnel(null) }}
            className="text-orange-500 hover:underline text-xs mt-1">Clear all filters</button>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 text-xs text-gray-400 font-medium">
            {filtered.length} of {total} request{total !== 1 ? 's' : ''}
          </div>
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Event', 'Dates', 'Region / Type', 'Format', 'Objective', 'Audience', 'Budget', 'Submitted By', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered
                .slice()
                .sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())
                .map(ev => (
                  <tr key={ev.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelected(ev)}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 text-sm">{ev.event_name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{ev.reviewer}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">
                      <p>{new Date(ev.event_start_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      {ev.event_start_date !== ev.event_end_date && (
                        <p className="text-gray-400">→ {new Date(ev.event_end_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      <p>{ev.region}</p>
                      <p className="text-gray-400">{ev.type}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">{ev.format}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{ev.primary_objective}</td>
                    <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{ev.est_audience_size.toLocaleString()}</td>
                    <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{ev.allocated_budget}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{ev.submitter_email}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap ${STATUS_COLORS[ev.status]}`}>
                        {STATUS_LABELS[ev.status]}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-gray-400 mt-2">Click any row to view full details.</p>

      {selected && (
        <EventDetailModal
          event={selected}
          onClose={() => { setSelected(null); refresh() }}
        />
      )}
    </div>
  )
}
