'use client'

import { useState } from 'react'
import type { EngagementEvent } from '@/lib/data'
import { STATUS_COLORS, STATUS_LABELS, updateEvent } from '@/lib/data'

type Props = {
  event: EngagementEvent
  onClose: () => void
  onUpdate?: (updated: EngagementEvent) => void
  showApproverActions?: boolean
  showEditButton?: boolean
  onEdit?: () => void
}

export default function EventDetailModal({ event, onClose, onUpdate, showApproverActions, showEditButton, onEdit }: Props) {
  const [rejectionReason, setRejectionReason] = useState('')
  const [approverNotes, setApproverNotes] = useState(event.approver_notes || '')
  const [showReject, setShowReject] = useState(false)
  const [saving, setSaving] = useState(false)

  function handleApprove() {
    setSaving(true)
    const updated = updateEvent(event.id, {
      status: 'approved',
      approved_at: new Date().toISOString(),
      approved_by: 'Current Approver',
      approver_notes: approverNotes,
    })
    if (updated && onUpdate) onUpdate(updated)
    onClose()
  }

  function handleDecline() {
    if (!rejectionReason.trim()) return
    setSaving(true)
    const updated = updateEvent(event.id, {
      status: 'declined',
      rejection_reason: rejectionReason,
      approver_notes: approverNotes,
    })
    if (updated && onUpdate) onUpdate(updated)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-start justify-center p-4 pt-12 overflow-y-auto" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl mb-8" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{event.event_name}</h2>
            <div className="flex items-center gap-3 mt-1.5">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[event.status]}`}>
                {STATUS_LABELS[event.status]}
              </span>
              <span className="text-xs text-gray-400">{event.region} · {event.type} · {event.format}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 ml-4">
            {showEditButton && onEdit && event.status === 'pending_triage' && (
              <button onClick={onEdit}
                className="text-xs text-orange-600 border border-orange-200 rounded-lg px-3 py-1.5 hover:bg-orange-50 transition-colors font-medium">
                Edit
              </button>
            )}
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Start Date</p>
              <p className="text-sm text-gray-800">{new Date(event.event_start_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">End Date</p>
              <p className="text-sm text-gray-800">{new Date(event.event_end_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
            </div>
          </div>

          {/* Description */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Event Description</p>
            <p className="text-sm text-gray-700">{event.event_description}</p>
          </div>

          {/* Format & Location */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Format</p>
              <p className="text-sm text-gray-800">{event.format}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Location</p>
              <p className="text-sm text-gray-800">{event.location || '—'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Est. Audience Size</p>
              <p className="text-sm text-gray-800">{event.est_audience_size.toLocaleString()}</p>
            </div>
          </div>

          {/* Strategy */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Primary Objective</p>
              <p className="text-sm text-gray-800">{event.primary_objective}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Allocated Budget</p>
              <p className="text-sm text-gray-800">{event.allocated_budget}</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Why This Is a Strategic Bet</p>
            <p className="text-sm text-gray-700">{event.strategic_bet}</p>
          </div>

          {/* Creator profile */}
          {event.has_creator_profile && (
            <div className="bg-blue-50 rounded-xl p-4 space-y-3">
              <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Creator Profile</p>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Vertical</p>
                  <p className="text-sm text-gray-800 font-medium">{event.creator_vertical}</p>
                </div>
              </div>
              {event.required_expertise && (
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Required Expertise</p>
                  <p className="text-sm text-gray-700">{event.required_expertise}</p>
                </div>
              )}
              {event.other_criteria && (
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Other Criteria</p>
                  <p className="text-sm text-gray-700">{event.other_criteria}</p>
                </div>
              )}
            </div>
          )}
          {!event.has_creator_profile && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Creator Profile</p>
              <p className="text-sm text-gray-500">No specific creator profile specified</p>
            </div>
          )}

          {/* Meta */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Key POC(s)</p>
              <p className="text-sm text-gray-800">{event.key_pocs}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Reviewer</p>
              <p className="text-sm text-gray-800">{event.reviewer}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Submitted by</p>
              <p className="text-sm text-gray-800">{event.submitter_email}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Submitted at</p>
              <p className="text-sm text-gray-800">{new Date(event.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
            </div>
          </div>

          {/* Approval info */}
          {event.status === 'approved' && event.approved_by && (
            <div className="bg-green-50 rounded-lg px-4 py-3">
              <p className="text-xs text-green-700">Approved by <strong>{event.approved_by}</strong> on {new Date(event.approved_at!).toLocaleDateString()}</p>
              {event.approver_notes && <p className="text-xs text-green-600 mt-1">Notes: {event.approver_notes}</p>}
            </div>
          )}
          {event.status === 'declined' && event.rejection_reason && (
            <div className="bg-red-50 rounded-lg px-4 py-3">
              <p className="text-xs text-red-700">Declined: {event.rejection_reason}</p>
            </div>
          )}

          {/* Approver actions */}
          {showApproverActions && event.status === 'pending_triage' && (
            <div className="border-t border-gray-100 pt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">Approver Notes (optional)</label>
                <textarea value={approverNotes} onChange={e => setApproverNotes(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                  rows={2} placeholder="Add any notes or conditions…" />
              </div>

              {!showReject ? (
                <div className="flex gap-3">
                  <button onClick={handleApprove} disabled={saving}
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 rounded-xl text-sm transition-colors disabled:opacity-50">
                    Approve
                  </button>
                  <button onClick={() => setShowReject(true)}
                    className="flex-1 border border-red-300 text-red-600 hover:bg-red-50 font-semibold py-2 rounded-xl text-sm transition-colors">
                    Decline
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <textarea value={rejectionReason} onChange={e => setRejectionReason(e.target.value)}
                    className="w-full border border-red-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
                    rows={2} placeholder="Reason for declining (required)…" />
                  <div className="flex gap-3">
                    <button onClick={handleDecline} disabled={!rejectionReason.trim() || saving}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 rounded-xl text-sm transition-colors disabled:opacity-50">
                      Confirm Decline
                    </button>
                    <button onClick={() => setShowReject(false)}
                      className="flex-1 border border-gray-300 text-gray-600 hover:bg-gray-50 font-semibold py-2 rounded-xl text-sm transition-colors">
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
