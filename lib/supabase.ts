import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Event = {
  id: string
  created_at: string
  submitter_name: string
  submitter_email: string
  submitter_team: string
  event_name: string
  event_date: string
  event_location: string
  event_description: string
  expected_audience_size: number | null
  audience_type: string | null
  influencer_role: string
  influencer_tier: string | null
  influencer_topics: string | null
  budget_range: string | null
  status: 'pending' | 'approved' | 'rejected'
  approved_by: string | null
  approved_at: string | null
  rejection_reason: string | null
  approver_notes: string | null
  ai_summary: string | null
  ai_conflicts: string | null
}
