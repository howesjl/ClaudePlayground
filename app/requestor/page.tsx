'use client'

import { useEffect, useState } from 'react'
import { getEvents, getCurrentUser, STATUS_COLORS, STATUS_LABELS, updateEvent, addEvent, REVIEWER_MAP } from '@/lib/data'
import type { EngagementEvent, Status, Region, EventType, Format, Objective, Vertical } from '@/lib/data'
import EventDetailModal from '../components/EventDetailModal'
import FilterBar, { applyFilters } from '../components/FilterBar'
import type { Filters } from '../components/FilterBar'

const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
const selectCls = inputCls
const textareaCls = `${inputCls} resize-y min-h-20`

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {hint && <p className="text-xs text-gray-400 mb-1.5">{hint}</p>}
      {children}
    </div>
  )
}

function EditModal({ event, onClose, onSave }: { event: EngagementEvent; onClose: () => void; onSave: (e: EngagementEvent) => void }) {
  const [form, setForm] = useState({
    region: event.region as string,
    type: event.type as string,
    event_name: event.event_name,
    event_start_date: event.event_start_date,
    event_end_date: event.event_end_date,
    event_description: event.event_description,
    format: event.format as string,
    location: event.location,
    est_audience_size: String(event.est_audience_size),
    primary_objective: event.primary_objective as string,
    strategic_bet: event.strategic_bet,
    allocated_budget: event.allocated_budget,
    has_creator_profile: event.has_creator_profile ? 'yes' : 'no',
    creator_vertical: event.creator_vertical || '',
    required_expertise: event.required_expertise || '',
    other_criteria: event.other_criteria || '',
    key_pocs: event.key_pocs,
  })

  function set(field: string, value: string) { setForm(f => ({ ...f, [field]: value })) }

  function handleSave() {
    const reviewer = REVIEWER_MAP[form.type as EventType]
    const updated = updateEvent(event.id, {
      region: form.region as Region,
      type: form.type as EventType,
      event_name: form.event_name,
      event_start_date: form.event_start_date,
      event_end_date: form.event_end_date,
      event_description: form.event_description,
      format: form.format as Format,
      location: form.location,
      est_audience_size: Number(form.est_audience_size),
      primary_objective: form.primary_objective as Objective,
      strategic_bet: form.strategic_bet,
      allocated_budget: form.allocated_budget,
      has_creator_profile: form.has_creator_profile === 'yes',
      creator_vertical: form.has_creator_profile === 'yes' ? form.creator_vertical as Vertical : undefined,
      required_expertise: form.has_creator_profile === 'yes' ? form.required_expertise : undefined,
      other_criteria: form.has_creator_profile === 'yes' ? form.other_criteria : undefined,
      key_pocs: form.key_pocs,
      reviewer: reviewer.name,
      reviewer_email: reviewer.email,
    })
    if (updated) onSave(updated)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-start justify-center p-4 pt-12 overflow-y-auto" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl mb-8" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Edit Request</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Region" required>
              <select value={form.region} onChange={e => set('region', e.target.value)} className={selectCls}>
                {(['UCAN', 'LATAM', 'EMEA', 'APAC', 'Global'] as Region[]).map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="Type" required>
              <select value={form.type} onChange={e => set('type', e.target.value)} className={selectCls}>
                {(['Tentpole', 'Bespoke', 'Foundational'] as EventType[]).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Event Name" required>
            <input type="text" value={form.event_name} onChange={e => set('event_name', e.target.value)} className={inputCls} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Start Date" required>
              <input type="date" value={form.event_start_date} onChange={e => set('event_start_date', e.target.value)} className={inputCls} />
            </Field>
            <Field label="End Date" required>
              <input type="date" value={form.event_end_date} onChange={e => set('event_end_date', e.target.value)} className={inputCls} />
            </Field>
          </div>
          <Field label="Description" required>
            <textarea value={form.event_description} onChange={e => set('event_description', e.target.value)} className={textareaCls} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Format" required>
              <select value={form.format} onChange={e => set('format', e.target.value)} className={selectCls}>
                {(['Live', 'Virtual', 'Hybrid'] as Format[]).map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </Field>
            {(form.format === 'Live' || form.format === 'Hybrid') && (
              <Field label="Location">
                <input type="text" value={form.location} onChange={e => set('location', e.target.value)} className={inputCls} />
              </Field>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Est. Audience Size">
              <input type="number" value={form.est_audience_size} onChange={e => set('est_audience_size', e.target.value)} className={inputCls} />
            </Field>
            <Field label="Allocated Budget">
              <input type="text" value={form.allocated_budget} onChange={e => set('allocated_budget', e.target.value)} className={inputCls} />
            </Field>
          </div>
          <Field label="Primary Objective">
            <select value={form.primary_objective} onChange={e => set('primary_objective', e.target.value)} className={selectCls}>
              {(['Brand Awareness', 'Product Adoption', 'Revenue Generation', 'Sentiment Improvement', 'Other'] as Objective[]).map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </Field>
          <Field label="Strategic Bet">
            <textarea value={form.strategic_bet} onChange={e => set('strategic_bet', e.target.value)} className={`${textareaCls} min-h-24`} />
          </Field>
          <Field label="Key POC(s)">
            <input type="text" value={form.key_pocs} onChange={e => set('key_pocs', e.target.value)} className={inputCls} />
          </Field>
          <Field label="Creator Profile?">
            <div className="flex gap-4">
              {(['yes', 'no'] as const).map(v => (
                <label key={v} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="edit_creator" value={v} checked={form.has_creator_profile === v} onChange={() => set('has_creator_profile', v)} />
                  <span className="text-sm capitalize">{v === 'yes' ? 'Yes' : 'No'}</span>
                </label>
              ))}
            </div>
          </Field>
          {form.has_creator_profile === 'yes' && (
            <div className="space-y-4 border-t border-gray-100 pt-4">
              <Field label="Vertical">
                <select value={form.creator_vertical} onChange={e => set('creator_vertical', e.target.value)} className={selectCls}>
                  <option value="">Select…</option>
                  {(['Tech', 'Lifestyle', 'Sports', 'News', 'Kids', 'Music', 'Education', 'Any'] as Vertical[]).map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </Field>
              <Field label="Required Expertise">
                <textarea value={form.required_expertise} onChange={e => set('required_expertise', e.target.value)} className={textareaCls} />
              </Field>
              <Field label="Other Criteria">
                <textarea value={form.other_criteria} onChange={e => set('other_criteria', e.target.value)} className={textareaCls} />
              </Field>
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
          <button onClick={onClose} className="border border-gray-300 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors">Save Changes</button>
        </div>
      </div>
    </div>
  )
}

export default function RequestorDashboard() {
  const [allEvents, setAllEvents] = useState<EngagementEvent[]>([])
  const [userEmail, setUserEmail] = useState('')
  const [selected, setSelected] = useState<EngagementEvent | null>(null)
  const [editing, setEditing] = useState<EngagementEvent | null>(null)
  const [filters, setFilters] = useState<Filters>({ status: 'pending_triage', region: 'all', type: 'all', format: 'all' })

  useEffect(() => {
    const user = getCurrentUser()
    setUserEmail(user.email)
    setAllEvents(getEvents())
  }, [])

  function refresh() { setAllEvents(getEvents()) }

  const myEvents = allEvents.filter(e => e.submitter_email === userEmail)
  const filtered = applyFilters(myEvents, filters)

  const counts: Record<string, number> = {}
  myEvents.forEach(e => { counts[e.status] = (counts[e.status] || 0) + 1 })

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Requests</h1>
          <p className="text-sm text-gray-500 mt-1">Showing submissions from <strong>{userEmail}</strong></p>
        </div>
        <a href="/new-request" className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          + New Request
        </a>
      </div>

      {/* Status summary cards */}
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

      {myEvents.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl py-16 text-center">
          <p className="text-4xl mb-3">📝</p>
          <p className="text-gray-500 font-medium">No requests yet</p>
          <a href="/new-request" className="text-orange-500 hover:underline text-sm mt-1 inline-block">Submit your first request</a>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl py-12 text-center">
          <p className="text-gray-400 text-sm">No requests match the current filters.</p>
          <button onClick={() => setFilters({ status: 'all', region: 'all', type: 'all', format: 'all' })}
            className="text-orange-500 hover:underline text-xs mt-1">Clear filters</button>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 text-xs text-gray-400 font-medium">
            {filtered.length} request{filtered.length !== 1 ? 's' : ''}
          </div>
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Event', 'Dates', 'Region / Type', 'Format', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(ev => (
                <tr key={ev.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900 text-sm">{ev.event_name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Reviewer: {ev.reviewer}</p>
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
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap ${STATUS_COLORS[ev.status]}`}>
                      {STATUS_LABELS[ev.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => setSelected(ev)}
                        className="text-xs text-blue-600 hover:underline font-medium">View</button>
                      {ev.status === 'pending_triage' && (
                        <button onClick={() => setEditing(ev)}
                          className="text-xs text-orange-600 hover:underline font-medium">Edit</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <EventDetailModal
          event={selected}
          onClose={() => { setSelected(null); refresh() }}
          showEditButton
          onEdit={() => { setEditing(selected); setSelected(null) }}
        />
      )}
      {editing && (
        <EditModal
          event={editing}
          onClose={() => setEditing(null)}
          onSave={() => { setEditing(null); refresh() }}
        />
      )}
    </div>
  )
}
