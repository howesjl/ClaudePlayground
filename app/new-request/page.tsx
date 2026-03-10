'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { addEvent, getCurrentUser, REVIEWER_MAP } from '@/lib/data'
import type { Region, EventType, Format, Objective, Vertical, EngagementEvent } from '@/lib/data'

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

const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
const selectCls = inputCls
const textareaCls = `${inputCls} resize-y min-h-20`

export default function NewRequestPage() {
  const router = useRouter()
  const [submitterEmail, setSubmitterEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [form, setForm] = useState({
    region: '' as Region | '',
    type: '' as EventType | '',
    event_name: '',
    event_start_date: '',
    event_end_date: '',
    event_description: '',
    format: '' as Format | '',
    location: '',
    est_audience_size: '',
    primary_objective: '' as Objective | '',
    strategic_bet: '',
    allocated_budget: '',
    has_creator_profile: '' as 'yes' | 'no' | '',
    creator_vertical: '' as Vertical | '',
    required_expertise: '',
    other_criteria: '',
    key_pocs: '',
  })

  useEffect(() => {
    const user = getCurrentUser()
    setSubmitterEmail(user.email)
  }, [])

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => { const ne = { ...e }; delete ne[field]; return ne })
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.region) e.region = 'Required'
    if (!form.type) e.type = 'Required'
    if (!form.event_name.trim()) e.event_name = 'Required'
    if (!form.event_start_date) e.event_start_date = 'Required'
    if (!form.event_end_date) e.event_end_date = 'Required'
    if (form.event_start_date && form.event_end_date && form.event_end_date < form.event_start_date)
      e.event_end_date = 'End date must be after start date'
    if (!form.event_description.trim()) e.event_description = 'Required'
    if (!form.format) e.format = 'Required'
    if ((form.format === 'Live' || form.format === 'Hybrid') && !form.location.trim()) e.location = 'Required for Live/Hybrid events'
    if (!form.est_audience_size || isNaN(Number(form.est_audience_size))) e.est_audience_size = 'Enter a valid number'
    if (!form.primary_objective) e.primary_objective = 'Required'
    if (!form.strategic_bet.trim()) e.strategic_bet = 'Required'
    if (!form.allocated_budget.trim()) e.allocated_budget = 'Required'
    if (!form.has_creator_profile) e.has_creator_profile = 'Required'
    if (form.has_creator_profile === 'yes' && !form.creator_vertical) e.creator_vertical = 'Required'
    if (!form.key_pocs.trim()) e.key_pocs = 'Required'
    return e
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setSubmitting(true)
    const reviewer = REVIEWER_MAP[form.type as EventType]
    const event: EngagementEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      submitted_at: new Date().toISOString(),
      submitter_email: submitterEmail,
      region: form.region as Region,
      type: form.type as EventType,
      event_name: form.event_name.trim(),
      event_start_date: form.event_start_date,
      event_end_date: form.event_end_date,
      event_description: form.event_description.trim(),
      format: form.format as Format,
      location: form.location.trim(),
      est_audience_size: Number(form.est_audience_size),
      primary_objective: form.primary_objective as Objective,
      strategic_bet: form.strategic_bet.trim(),
      allocated_budget: form.allocated_budget.trim(),
      has_creator_profile: form.has_creator_profile === 'yes',
      creator_vertical: form.has_creator_profile === 'yes' ? form.creator_vertical as Vertical : undefined,
      required_expertise: form.has_creator_profile === 'yes' ? form.required_expertise.trim() : undefined,
      other_criteria: form.has_creator_profile === 'yes' ? form.other_criteria.trim() : undefined,
      key_pocs: form.key_pocs.trim(),
      reviewer: reviewer.name,
      reviewer_email: reviewer.email,
      status: 'pending_triage',
    }
    addEvent(event)
    router.push('/requestor')
  }

  const reviewerInfo = form.type ? REVIEWER_MAP[form.type as EventType] : null

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">New Influencer Engagement Request</h1>
        <p className="text-sm text-gray-500 mt-1">
          Submitting as <span className="font-medium text-gray-700">{submitterEmail}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section: Event Details */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide border-b border-gray-100 pb-3">Event Details</h2>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Region" required>
              <select value={form.region} onChange={e => set('region', e.target.value)} className={selectCls}>
                <option value="">Select region…</option>
                {(['UCAN', 'LATAM', 'EMEA', 'APAC', 'Global'] as Region[]).map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              {errors.region && <p className="text-red-500 text-xs mt-1">{errors.region}</p>}
            </Field>

            <Field label="Type" required>
              <select value={form.type} onChange={e => set('type', e.target.value)} className={selectCls}>
                <option value="">Select type…</option>
                {(['Tentpole', 'Bespoke', 'Foundational'] as EventType[]).map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
              {reviewerInfo && (
                <p className="text-xs text-blue-600 mt-1">Will be routed to: <strong>{reviewerInfo.name}</strong></p>
              )}
            </Field>
          </div>

          <Field label="Event Name" required>
            <input type="text" value={form.event_name} onChange={e => set('event_name', e.target.value)}
              placeholder="e.g. VidCon LA 2026" className={inputCls} />
            {errors.event_name && <p className="text-red-500 text-xs mt-1">{errors.event_name}</p>}
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Event Start Date" required>
              <input type="date" value={form.event_start_date} onChange={e => set('event_start_date', e.target.value)} className={inputCls} />
              {errors.event_start_date && <p className="text-red-500 text-xs mt-1">{errors.event_start_date}</p>}
            </Field>
            <Field label="Event End Date" required>
              <input type="date" value={form.event_end_date} onChange={e => set('event_end_date', e.target.value)}
                min={form.event_start_date} className={inputCls} />
              {errors.event_end_date && <p className="text-red-500 text-xs mt-1">{errors.event_end_date}</p>}
            </Field>
          </div>

          <Field label="Brief Event Description" required>
            <textarea value={form.event_description} onChange={e => set('event_description', e.target.value)}
              placeholder="Describe the event, the creator's role, and the expected outcomes…" className={textareaCls} />
            {errors.event_description && <p className="text-red-500 text-xs mt-1">{errors.event_description}</p>}
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Live or Virtual?" required>
              <select value={form.format} onChange={e => set('format', e.target.value)} className={selectCls}>
                <option value="">Select format…</option>
                {(['Live', 'Virtual', 'Hybrid'] as Format[]).map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
              {errors.format && <p className="text-red-500 text-xs mt-1">{errors.format}</p>}
            </Field>

            {(form.format === 'Live' || form.format === 'Hybrid') && (
              <Field label="Location" required hint="City, Country">
                <input type="text" value={form.location} onChange={e => set('location', e.target.value)}
                  placeholder="e.g. San Francisco, CA" className={inputCls} />
                {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
              </Field>
            )}
          </div>

          <Field label="Estimated Audience Size" required hint="Total expected reach (in-person + online)">
            <input type="number" value={form.est_audience_size} onChange={e => set('est_audience_size', e.target.value)}
              placeholder="e.g. 50000" min="0" className={inputCls} />
            {errors.est_audience_size && <p className="text-red-500 text-xs mt-1">{errors.est_audience_size}</p>}
          </Field>
        </div>

        {/* Section: Strategy */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide border-b border-gray-100 pb-3">Strategy & Budget</h2>

          <Field label="Primary Objective" required>
            <select value={form.primary_objective} onChange={e => set('primary_objective', e.target.value)} className={selectCls}>
              <option value="">Select objective…</option>
              {(['Brand Awareness', 'Product Adoption', 'Revenue Generation', 'Sentiment Improvement', 'Other'] as Objective[]).map(o => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
            {errors.primary_objective && <p className="text-red-500 text-xs mt-1">{errors.primary_objective}</p>}
          </Field>

          <Field label="Why is this a strategic bet?" required hint="Make the case for why this opportunity matters">
            <textarea value={form.strategic_bet} onChange={e => set('strategic_bet', e.target.value)}
              placeholder="Explain the strategic rationale and why this is the right moment…"
              className={`${textareaCls} min-h-28`} />
            {errors.strategic_bet && <p className="text-red-500 text-xs mt-1">{errors.strategic_bet}</p>}
          </Field>

          <Field label="Allocated Budget" required hint="Include currency symbol (e.g. $50,000 or $100K)">
            <input type="text" value={form.allocated_budget} onChange={e => set('allocated_budget', e.target.value)}
              placeholder="e.g. $75,000" className={inputCls} />
            {errors.allocated_budget && <p className="text-red-500 text-xs mt-1">{errors.allocated_budget}</p>}
          </Field>
        </div>

        {/* Section: Creator Profile */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide border-b border-gray-100 pb-3">Creator Profile</h2>

          <Field label="Do you have an ideal creator profile?" required>
            <div className="flex gap-4">
              {(['yes', 'no'] as const).map(v => (
                <label key={v} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="has_creator_profile" value={v}
                    checked={form.has_creator_profile === v}
                    onChange={() => set('has_creator_profile', v)}
                    className="text-orange-500" />
                  <span className="text-sm capitalize">{v === 'yes' ? 'Yes' : 'No'}</span>
                </label>
              ))}
            </div>
            {errors.has_creator_profile && <p className="text-red-500 text-xs mt-1">{errors.has_creator_profile}</p>}
          </Field>

          {form.has_creator_profile === 'yes' && (
            <div className="space-y-4 border-t border-gray-100 pt-4">
              <Field label="Vertical" required>
                <select value={form.creator_vertical} onChange={e => set('creator_vertical', e.target.value)} className={selectCls}>
                  <option value="">Select vertical…</option>
                  {(['Tech', 'Lifestyle', 'Sports', 'News', 'Kids', 'Music', 'Education', 'Any'] as Vertical[]).map(v => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
                {errors.creator_vertical && <p className="text-red-500 text-xs mt-1">{errors.creator_vertical}</p>}
              </Field>

              <Field label="Required Expertise">
                <textarea value={form.required_expertise} onChange={e => set('required_expertise', e.target.value)}
                  placeholder="Describe any required knowledge, skills, or background…" className={textareaCls} />
              </Field>

              <Field label="Other Criteria">
                <textarea value={form.other_criteria} onChange={e => set('other_criteria', e.target.value)}
                  placeholder="Audience demographics, language requirements, posting commitments, etc…" className={textareaCls} />
              </Field>
            </div>
          )}
        </div>

        {/* Section: POC */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide border-b border-gray-100 pb-3">Point of Contact</h2>

          <Field label="Key POC(s)" required hint="Name(s) of internal stakeholders for this engagement">
            <input type="text" value={form.key_pocs} onChange={e => set('key_pocs', e.target.value)}
              placeholder="e.g. Jessica Park, Tom Rivera" className={inputCls} />
            {errors.key_pocs && <p className="text-red-500 text-xs mt-1">{errors.key_pocs}</p>}
          </Field>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between pb-4">
          {reviewerInfo && (
            <p className="text-sm text-gray-500">
              Request will be sent to <strong>{reviewerInfo.name}</strong> for review.
            </p>
          )}
          {!reviewerInfo && <span />}
          <button type="submit" disabled={submitting}
            className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors text-sm">
            {submitting ? 'Submitting…' : 'Submit Request'}
          </button>
        </div>
      </form>
    </div>
  )
}
