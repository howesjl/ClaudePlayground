'use client'

import { useEffect, useState } from 'react'
import type { Event } from '@/lib/supabase'

function EventCard({ event, onDecision }: { event: Event; onDecision: () => void }) {
  const [open, setOpen] = useState(false)
  const [approverName, setApproverName] = useState('')
  const [notes, setNotes] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [action, setAction] = useState<'approve' | 'reject' | null>(null)
  const [loading, setLoading] = useState(false)

  async function submit() {
    if (!approverName) { alert('Please enter your name.'); return }
    if (action === 'reject' && !rejectionReason) { alert('Please provide a rejection reason.'); return }
    setLoading(true)
    await fetch(`/api/events/${event.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, approved_by: approverName, approver_notes: notes, rejection_reason: rejectionReason }),
    })
    onDecision()
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-gray-900">{event.event_name}</h3>
            <p className="text-sm text-gray-500 mt-0.5">
              {new Date(event.event_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              &nbsp;&middot;&nbsp;{event.event_location}
            </p>
            <p className="text-sm text-gray-500">
              Submitted by <strong>{event.submitter_name}</strong> ({event.submitter_team}) &middot; {new Date(event.created_at).toLocaleDateString()}
            </p>
          </div>
          <button onClick={() => setOpen(!open)}
            className="text-sm text-orange-600 hover:text-orange-800 font-medium shrink-0">
            {open ? 'Collapse' : 'Review'}
          </button>
        </div>

        {/* AI Summary */}
        {event.ai_summary && (
          <div className="mt-4 bg-orange-50 border border-orange-100 rounded-lg p-3">
            <p className="text-xs font-semibold text-orange-700 mb-1">AI Summary</p>
            <p className="text-sm text-orange-900">{event.ai_summary}</p>
          </div>
        )}

        {/* Conflict Detection */}
        {event.ai_conflicts && !event.ai_conflicts.toLowerCase().includes('no conflict') && (
          <div className="mt-2 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-xs font-semibold text-yellow-700 mb-1">⚠️ Potential Conflict</p>
            <p className="text-sm text-yellow-900">{event.ai_conflicts}</p>
          </div>
        )}
      </div>

      {open && (
        <div className="border-t border-gray-100 p-5 space-y-4 bg-gray-50">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Role:</span> <span className="font-medium">{event.influencer_role}</span></div>
            <div><span className="text-gray-500">Tier:</span> <span className="font-medium">{event.influencer_tier || '—'}</span></div>
            <div><span className="text-gray-500">Audience:</span> <span className="font-medium">{event.audience_type || '—'}</span></div>
            <div><span className="text-gray-500">Size:</span> <span className="font-medium">{event.expected_audience_size?.toLocaleString() || '—'}</span></div>
            <div><span className="text-gray-500">Budget:</span> <span className="font-medium">{event.budget_range || '—'}</span></div>
            <div><span className="text-gray-500">Topics:</span> <span className="font-medium">{event.influencer_topics || '—'}</span></div>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1">Description</p>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{event.event_description}</p>
          </div>

          <div className="border-t border-gray-200 pt-4 space-y-3">
            <h4 className="font-medium text-gray-900">Make a Decision</h4>
            <input value={approverName} onChange={e => setApproverName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
              placeholder="Your name (approver)" />
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none"
              placeholder="Notes (optional)" />
            {action === 'reject' && (
              <textarea value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} rows={2}
                className="w-full border border-red-200 rounded-lg px-3 py-2 text-sm resize-none"
                placeholder="Rejection reason (required)" />
            )}
            <div className="flex gap-3">
              <button onClick={() => { setAction('approve'); setTimeout(submit, 0) }}
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white text-sm font-medium py-2 rounded-lg transition-colors">
                {loading && action === 'approve' ? 'Approving...' : 'Approve'}
              </button>
              <button onClick={() => setAction('reject')}
                disabled={loading}
                className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-sm font-medium py-2 rounded-lg transition-colors">
                Reject
              </button>
              {action === 'reject' && (
                <button onClick={submit} disabled={loading}
                  className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white text-sm font-medium py-2 rounded-lg transition-colors">
                  {loading ? 'Rejecting...' : 'Confirm Reject'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ApprovalsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    const res = await fetch('/api/events')
    const data = await res.json()
    setEvents(data.filter((e: Event) => e.status === 'pending'))
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Approvals Queue</h1>
          <p className="text-gray-500 mt-1">Review and approve or reject pending influencer opportunities.</p>
        </div>
        <span className="bg-orange-100 text-orange-700 text-sm font-semibold px-3 py-1.5 rounded-full">
          {events.length} pending
        </span>
      </div>

      {loading ? (
        <p className="text-gray-400 text-center py-16">Loading...</p>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🎉</p>
          <p className="font-medium">All caught up! No pending requests.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map(event => (
            <EventCard key={event.id} event={event} onDecision={load} />
          ))}
        </div>
      )}
    </div>
  )
}
