import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Anthropic from '@anthropic-ai/sdk'

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  )
}

function getAnthropic() {
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })
}

export async function GET() {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const supabase = getSupabase()
  const anthropic = getAnthropic()
  const body = await req.json()

  // Fetch existing approved events for conflict detection
  const { data: existingEvents } = await supabase
    .from('events')
    .select('event_name, event_date, event_location, audience_type, influencer_tier')
    .eq('status', 'approved')

  // Run AI summary + conflict detection in parallel
  const [summaryMsg, conflictMsg] = await Promise.all([
    anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 300,
      messages: [{
        role: 'user',
        content: `You are helping an approvals team at Anthropic review influencer event requests. Write a concise 2-3 sentence summary of this opportunity that highlights the key details an approver needs to make a decision. Be factual and neutral.

Event: ${body.event_name}
Date: ${body.event_date}
Location: ${body.event_location}
Description: ${body.event_description}
Audience: ${body.audience_type || 'Not specified'} (size: ${body.expected_audience_size || 'unknown'})
Influencer role: ${body.influencer_role}
Influencer tier: ${body.influencer_tier || 'Not specified'}
Budget: ${body.budget_range || 'Not specified'}
Submitting team: ${body.submitter_team}`
      }]
    }),

    anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 300,
      messages: [{
        role: 'user',
        content: `You are reviewing a new influencer event submission for potential conflicts with already-approved events.

New submission:
- Event: ${body.event_name}
- Date: ${body.event_date}
- Location: ${body.event_location}
- Audience type: ${body.audience_type || 'Not specified'}
- Influencer tier: ${body.influencer_tier || 'Not specified'}

Already approved events:
${existingEvents && existingEvents.length > 0
  ? existingEvents.map(e => `- ${e.event_name} on ${e.event_date} in ${e.event_location} (${e.audience_type}, ${e.influencer_tier})`).join('\n')
  : 'None yet.'}

Identify any scheduling conflicts (same or adjacent dates), audience overlap, or resource competition. If no conflicts, say "No conflicts detected." Keep your response under 2 sentences.`
      }]
    })
  ])

  const ai_summary = summaryMsg.content[0].type === 'text' ? summaryMsg.content[0].text : null
  const ai_conflicts = conflictMsg.content[0].type === 'text' ? conflictMsg.content[0].text : null

  const { data, error } = await supabase
    .from('events')
    .insert({
      submitter_name: body.submitter_name,
      submitter_email: body.submitter_email,
      submitter_team: body.submitter_team,
      event_name: body.event_name,
      event_date: body.event_date,
      event_location: body.event_location,
      event_description: body.event_description,
      expected_audience_size: body.expected_audience_size ? parseInt(body.expected_audience_size) : null,
      audience_type: body.audience_type || null,
      influencer_role: body.influencer_role,
      influencer_tier: body.influencer_tier || null,
      influencer_topics: body.influencer_topics || null,
      budget_range: body.budget_range || null,
      status: 'pending',
      ai_summary,
      ai_conflicts,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
