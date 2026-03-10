'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { Event } from '@/lib/supabase'

const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

function EventRow({ event }: { event: Event }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <>
      <tr className="hover:bg-gray-50 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <td className="px-4 py-3">
          <p className="font-medium text-gray-900 text-sm">{event.event_name}</p>
          <p className="text-xs text-gray-400">{event.submitter_team}</p>
        </td>
        <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
          {new Date(event.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </td>
        <td className="px-4 py-3 text-sm text-gray-600">{event.event_location}</td>
        <td className="px-4 py-3 text-sm text-gray-600">{event.influencer_role}</td>
        <td className="px-4 py-3">
          <span className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${STATUS_STYLES[event.status]}`}>
            {event.status}
          </span>
        </td>
        <td className="px-4 py-3 text-xs text-gray-400">{event.submitter_name}</td>
      </tr>
      {expanded && (
        <tr className="bg-orange-50">
          <td colSpan={6} className="px-4 py-4">
            <div className="space-y-3">
              {event.ai_summary && (
                <div>
                  <p className="text-xs font-semibold text-orange-700 mb-1">AI Summary</p>
                  <p className="text-sm text-gray-700">{event.ai_summary}</p>
                </div>
              )}
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">Description</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{event.event_description}</p>
              </div>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div><span className="text-gray-400">Audience:</span> <span className="font-medium">{event.audience_type || '—'}</span></div>
                <div><span className="text-gray-400">Size:</span> <span className="font-medium">{event.expected_audience_size?.toLocaleString() || '—'}</span></div>
                <div><span className="text-gray-400">Tier:</span> <span className="font-medium">{event.influencer_tier || '—'}</span></div>
                <div><span className="text-gray-400">Budget:</span> <span className="font-medium">{event.budget_range || '—'}</span></div>
              </div>
              {event.status === 'approved' && event.approved_by && (
                <p className="text-xs text-green-700">Approved by {event.approved_by} on {new Date(event.approved_at!).toLocaleDateString()}</p>
              )}
              {event.status === 'rejected' && (
                <p className="text-xs text-red-700">Rejected: {event.rejection_reason}</p>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')

  useEffect(() => {
    fetch('/api/events')
      .then(r => r.json())
      .then(data => { setEvents(data); setLoading(false) })
  }, [])

  const filtered = filter === 'all' ? events : events.filter(e => e.status === filter)
  const counts = {
    all: events.length,
    pending: events.filter(e => e.status === 'pending').length,
    approved: events.filter(e => e.status === 'approved').length,
    rejected: events.filter(e => e.status === 'rejected').length,
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Influencer Events</h1>
          <p className="text-gray-500 mt-1">Company-wide view of all influencer opportunities at Anthropic.</p>
        </div>
        <Link href="/submit"
          className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          + Submit Opportunity
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {(['all', 'pending', 'approved', 'rejected'] as const).map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`bg-white border rounded-xl p-4 text-left transition-all ${filter === s ? 'border-orange-400 ring-2 ring-orange-100' : 'border-gray-200 hover:border-gray-300'}`}>
            <p className="text-2xl font-bold text-gray-900">{counts[s]}</p>
            <p className="text-sm capitalize text-gray-500">{s === 'all' ? 'Total' : s}</p>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {loading ? (
          <p className="text-center text-gray-400 py-16">Loading...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">📋</p>
            <p className="font-medium">No events yet.</p>
            <Link href="/submit" className="text-orange-500 hover:underline text-sm mt-1 inline-block">Submit the first one</Link>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Event', 'Date', 'Location', 'Role', 'Status', 'Submitted by'].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(event => <EventRow key={event.id} event={event} />)}
            </tbody>
          </table>
        )}
      </div>
      <p className="text-xs text-gray-400 mt-3 text-center">Click any row to expand details.</p>
    </div>
  )
}
