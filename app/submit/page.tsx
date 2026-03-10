'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const TEAMS = [
  'Marketing', 'Developer Relations', 'Policy', 'Research',
  'Communications', 'Partnerships', 'Sales', 'Other'
]
const INFLUENCER_TIERS = [
  'Top-tier (1M+ followers)',
  'Mid-tier (100k–1M followers)',
  'Micro (10k–100k followers)',
  'Any / Not sure',
]
const INFLUENCER_ROLES = [
  'Keynote speaker', 'Panel moderator', 'Panelist',
  'Workshop host', 'Event attendee / ambassador', 'Social media coverage', 'Other'
]
const AUDIENCE_TYPES = [
  'Developers / Engineers', 'AI researchers', 'Business executives',
  'Policy makers', 'General public', 'Media / Press', 'Mixed'
]

export default function SubmitPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))

    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      const { error } = await res.json()
      setError(error || 'Something went wrong. Please try again.')
      setLoading(false)
      return
    }

    router.push('/submit/success')
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Submit an Influencer Opportunity</h1>
        <p className="text-gray-500 mt-1">
          Fill out the details below. Your request will be reviewed by the approvals team.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Submitter Info */}
        <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Your Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
              <input name="submitter_name" required className="input" placeholder="Jane Smith" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your Email</label>
              <input name="submitter_email" type="email" required className="input" placeholder="jane@anthropic.com" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Team</label>
            <select name="submitter_team" required className="input">
              <option value="">Select your team</option>
              {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </section>

        {/* Event Details */}
        <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Event Details</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Name</label>
            <input name="event_name" required className="input" placeholder="e.g. AI Summit 2026" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Event Date</label>
              <input name="event_date" type="date" required className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input name="event_location" required className="input" placeholder="e.g. San Francisco, CA" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Description</label>
            <textarea name="event_description" required rows={4} className="input resize-none"
              placeholder="Describe the event, its goals, and why influencer involvement would be valuable..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expected Audience Size</label>
              <input name="expected_audience_size" type="number" className="input" placeholder="e.g. 500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Audience Type</label>
              <select name="audience_type" className="input">
                <option value="">Select type</option>
                {AUDIENCE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
        </section>

        {/* Influencer Ask */}
        <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Influencer Ask</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Desired Role</label>
            <select name="influencer_role" required className="input">
              <option value="">Select role</option>
              {INFLUENCER_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Influencer Tier</label>
            <select name="influencer_tier" className="input">
              <option value="">Select tier</option>
              {INFLUENCER_TIERS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Relevant Topics / Interests
            </label>
            <input name="influencer_topics" className="input"
              placeholder="e.g. AI safety, machine learning, tech policy" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Budget Range</label>
            <input name="budget_range" className="input" placeholder="e.g. $5,000–$10,000 or TBD" />
          </div>
        </section>

        {error && (
          <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-4 py-3">{error}</p>
        )}

        <button type="submit" disabled={loading}
          className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-3 px-6 rounded-xl transition-colors">
          {loading ? 'Submitting...' : 'Submit for Approval'}
        </button>
      </form>

      <style jsx>{`
        .input {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 8px 12px;
          font-size: 14px;
          color: #111827;
          background: white;
          outline: none;
          transition: border-color 0.15s;
        }
        .input:focus {
          border-color: #f97316;
          box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
        }
        select.input {
          appearance: auto;
        }
        textarea.input {
          font-family: inherit;
        }
      `}</style>
    </div>
  )
}
