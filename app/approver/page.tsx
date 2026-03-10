'use client'

import { useEffect, useState } from 'react'
import { getEvents, STATUS_COLORS, STATUS_LABELS } from '@/lib/data'
import type { EngagementEvent, Status } from '@/lib/data'
import EventDetailModal from '../components/EventDetailModal'
import FilterBar, { applyFilters } from '../components/FilterBar'
import type { Filters } from '../components/FilterBar'

export default function ApproverDashboard() {
  const [allEvents, setAllEvents] = useState<EngagementEvent[]>([])
  const [selected, setSelected] = useState<EngagementEvent | null>(null)
  const [filters, setFilters] = useState<Filters>({ status: 'pending_triage', region: 'all', type: 'all', format: 'all' })

  useEffect(() => {
    setAllEvents(getEvents())
  }, [])

  function refresh() {
    setAllEvents(getEvents())
  }

  const filtered = applyFilters(allEvents, filters)

  const counts: Record<string, number> = {}
  allEvents.forEach(e => { counts[e.status] = (counts[e.status] || 0) + 1 })

  const pendingCount = counts['pending_triage'] || 0

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Approver Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Review and action incoming engagement requests.
            {pendingCount > 0 && (
              <span className="ml-2 inline-flex items-center bg-yellow-100 text-yellow-800 text-xs font-semibold px-2 py-0.5 rounded-full">
                {pendingCount} awaiting review
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-5 gap-3 mb-5">
        {(Object.keys(STATUS_LABELS) as Status[]).map(s => (
          <button key={s} onClick={() => setFilters(f => ({ ...f, status: f.status === s ? 'all' : s }))}
            className={`bg-white border rounded-xl p-3 text-left transition-all ${filters.status === s ? 'border-orange-400 ring-2 ring-orange-100' : 'border-gray-200 hover:border-gray-300'}`}>
            <p className="text-xl font-bold text-gray-900">{counts[s] || 0}</p>
            <p className="text-xs text-gray-500 mt-0.5 leading-tight">{STATUS_LABELS[s]}</p>
          </button>
        ))}
      </div>

      <div className="mb-4">
        <FilterBar filters={filters} onChange={setFilters} counts={counts} />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl py-12 text-center">
          <p className="text-gray-400 text-sm">No requests match the current filters.</p>
          <button onClick={() => setFilters({ status: 'pending_triage', region: 'all', type: 'all', format: 'all' })}
            className="text-orange-500 hover:underline text-xs mt-1">Reset to defaults</button>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 text-xs text-gray-400 font-medium">
            {filtered.length} request{filtered.length !== 1 ? 's' : ''}
          </div>
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Event', 'Dates', 'Region / Type', 'Format', 'Audience', 'Budget', 'Submitted By', 'Reviewer', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered
                .slice()
                .sort((a, b) => {
                  // Pending triage first
                  if (a.status === 'pending_triage' && b.status !== 'pending_triage') return -1
                  if (b.status === 'pending_triage' && a.status !== 'pending_triage') return 1
                  return new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()
                })
                .map(ev => (
                  <tr key={ev.id}
                    className={`hover:bg-gray-50 ${ev.status === 'pending_triage' ? 'cursor-pointer' : ''}`}
                    onClick={() => setSelected(ev)}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {ev.status === 'pending_triage' && (
                          <span className="w-2 h-2 rounded-full bg-yellow-400 shrink-0" title="Awaiting review" />
                        )}
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{ev.event_name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{ev.primary_objective}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">
                      <p>{new Date(ev.event_start_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      {ev.event_start_date !== ev.event_end_date && (
                        <p className="text-gray-400">→ {new Date(ev.event_end_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      <p>{ev.region}</p>
                      <p className="text-gray-400">{ev.type}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">{ev.format}</td>
                    <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{ev.est_audience_size.toLocaleString()}</td>
                    <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{ev.allocated_budget}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{ev.submitter_email}</td>
                    <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{ev.reviewer}</td>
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

      <p className="text-xs text-gray-400 mt-2">Click any row to view details and take action on pending requests.</p>

      {selected && (
        <EventDetailModal
          event={selected}
          onClose={() => { setSelected(null); refresh() }}
          onUpdate={() => { setSelected(null); refresh() }}
          showApproverActions
        />
      )}
    </div>
  )
}
