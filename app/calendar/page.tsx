'use client'

import { useEffect, useState } from 'react'
import { getEvents, STATUS_COLORS, STATUS_LABELS } from '@/lib/data'
import type { EngagementEvent, Status } from '@/lib/data'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December']

function EventDetailModal({ event, onClose }: { event: EngagementEvent; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{event.event_name}</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {new Date(event.event_start_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              {event.event_start_date !== event.event_end_date && (
                <> – {new Date(event.event_end_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</>
              )}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none ml-4">×</button>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Event Description</p>
            <p className="text-sm text-gray-700">{event.event_description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Format & Location</p>
              <p className="text-sm text-gray-700">
                {event.format}
                {event.location && <> · {event.location}</>}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Est. Audience Size</p>
              <p className="text-sm text-gray-700">{event.est_audience_size.toLocaleString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Region</p>
              <p className="text-sm text-gray-700">{event.region}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Type</p>
              <p className="text-sm text-gray-700">{event.type}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Status</p>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[event.status]}`}>
                {STATUS_LABELS[event.status]}
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Primary Objective</p>
            <p className="text-sm text-gray-700">{event.primary_objective}</p>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Submitted by</p>
            <p className="text-sm text-gray-700">{event.submitter_email}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CalendarPage() {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [events, setEvents] = useState<EngagementEvent[]>([])
  const [selected, setSelected] = useState<EngagementEvent | null>(null)

  useEffect(() => {
    setEvents(getEvents())
  }, [])

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  // Events for this month: include if start_date or end_date falls in this month, or spans across
  const monthStart = `${year}-${String(month + 1).padStart(2, '0')}-01`
  const monthEnd = `${year}-${String(month + 1).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`
  const monthEvents = events.filter(e => e.event_start_date <= monthEnd && e.event_end_date >= monthStart)

  // Map day number → events that include that day
  function eventsForDay(day: number): EngagementEvent[] {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return monthEvents.filter(e => e.event_start_date <= dateStr && e.event_end_date >= dateStr)
  }

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const STATUS_DOT: Record<Status, string> = {
    pending_triage: 'bg-yellow-400',
    approved: 'bg-blue-400',
    in_progress: 'bg-green-400',
    completed: 'bg-gray-400',
    declined: 'bg-red-400',
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
        <div className="flex items-center gap-3">
          {/* Legend */}
          <div className="flex gap-3 text-xs text-gray-500">
            {(Object.keys(STATUS_LABELS) as Status[]).map(s => (
              <span key={s} className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${STATUS_DOT[s]}`} />
                {STATUS_LABELS[s]}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Month nav */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden mb-6">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-600">
            ‹
          </button>
          <h2 className="text-lg font-semibold text-gray-900">{MONTHS[month]} {year}</h2>
          <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-600">
            ›
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-gray-100">
          {DAYS.map(d => (
            <div key={d} className="px-2 py-2 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {/* Empty cells before first day */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-24 border-b border-r border-gray-50 bg-gray-50/50" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const dayEvents = eventsForDay(day)
            const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear()
            const colIdx = (firstDay + i) % 7
            return (
              <div key={day}
                className={`min-h-24 p-2 border-b border-r border-gray-100 ${isToday ? 'bg-orange-50' : ''} ${colIdx === 6 ? 'border-r-0' : ''}`}>
                <span className={`text-xs font-medium inline-flex items-center justify-center w-6 h-6 rounded-full ${
                  isToday ? 'bg-orange-500 text-white' : 'text-gray-500'
                }`}>{day}</span>
                <div className="mt-1 space-y-0.5">
                  {dayEvents.slice(0, 3).map(ev => (
                    <button key={ev.id} onClick={() => setSelected(ev)}
                      className="w-full text-left text-xs px-1.5 py-0.5 rounded truncate flex items-center gap-1 hover:opacity-80 transition-opacity"
                      style={{backgroundColor: 'transparent'}}>
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${STATUS_DOT[ev.status]}`} />
                      <span className="truncate text-gray-700 font-medium" style={{fontSize: '10px'}}>{ev.event_name}</span>
                    </button>
                  ))}
                  {dayEvents.length > 3 && (
                    <p className="text-gray-400 pl-1" style={{fontSize: '10px'}}>+{dayEvents.length - 3} more</p>
                  )}
                </div>
              </div>
            )
          })}
          {/* Trailing empty cells to complete the last row */}
          {(() => {
            const totalCells = firstDay + daysInMonth
            const remainder = totalCells % 7
            const trailing = remainder === 0 ? 0 : 7 - remainder
            return Array.from({ length: trailing }).map((_, i) => (
              <div key={`trail-${i}`} className="min-h-24 border-b border-gray-50 bg-gray-50/50" />
            ))
          })()}
        </div>
      </div>

      {/* Monthly event list */}
      <div>
        <h2 className="text-base font-semibold text-gray-900 mb-3">
          Events in {MONTHS[month]} {year}
          <span className="ml-2 text-sm font-normal text-gray-500">({monthEvents.length})</span>
        </h2>
        {monthEvents.length === 0 ? (
          <p className="text-gray-400 text-sm py-8 text-center">No events this month.</p>
        ) : (
          <div className="space-y-2">
            {monthEvents
              .slice()
              .sort((a, b) => a.event_start_date.localeCompare(b.event_start_date))
              .map(ev => (
                <button key={ev.id} onClick={() => setSelected(ev)}
                  className="w-full text-left bg-white border border-gray-200 rounded-xl px-4 py-3 hover:border-orange-300 hover:shadow-sm transition-all flex items-center gap-4">
                  <div className="shrink-0 text-center w-12">
                    <p className="text-xs text-gray-400 font-medium">
                      {new Date(ev.event_start_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short' })}
                    </p>
                    <p className="text-xl font-bold text-gray-900 leading-tight">
                      {new Date(ev.event_start_date + 'T00:00:00').getDate()}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{ev.event_name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {ev.format}{ev.location ? ` · ${ev.location}` : ''} · {ev.region} · {ev.type}
                    </p>
                  </div>
                  <div className="shrink-0 flex items-center gap-3">
                    <p className="text-xs text-gray-500">{ev.est_audience_size.toLocaleString()} est. audience</p>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${STATUS_COLORS[ev.status]}`}>
                      {STATUS_LABELS[ev.status]}
                    </span>
                  </div>
                </button>
              ))}
          </div>
        )}
      </div>

      {selected && <EventDetailModal event={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
