'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { DEMO_USERS, getCurrentUser, setCurrentUser, initializeData } from '@/lib/data'

export default function Nav() {
  const pathname = usePathname()
  const [user, setUser] = useState(DEMO_USERS[0])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    initializeData()
    setUser(getCurrentUser())
  }, [])

  const links = [
    { href: '/calendar', label: 'Calendar' },
    { href: '/new-request', label: 'New Request' },
    { href: '/requestor', label: 'My Requests' },
    { href: '/approver', label: 'Approver Dashboard' },
    { href: '/admin', label: 'Admin Dashboard' },
  ]

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-bold text-gray-900 text-sm shrink-0">Influencer Engagement Funnel</span>
            <div className="flex gap-0.5">
              {links.map(l => (
                <Link key={l.href} href={l.href}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    pathname === l.href
                      ? 'bg-orange-50 text-orange-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}>
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="relative shrink-0 ml-4">
            <button onClick={() => setOpen(!open)}
              className="flex items-center gap-2 text-xs text-gray-600 hover:text-gray-900 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors">
              <span className="w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 font-bold text-xs shrink-0">
                {user.name.charAt(0)}
              </span>
              <span className="max-w-28 truncate hidden sm:block">{user.name}</span>
              <span className="text-gray-400 text-xs">▾</span>
            </button>
            {open && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                <div className="absolute right-0 mt-1 w-68 bg-white border border-gray-200 rounded-xl shadow-lg z-50 py-1" style={{width: '272px'}}>
                  <p className="px-3 py-2 text-xs text-gray-400 font-semibold uppercase tracking-wide border-b border-gray-100">Switch User (Demo)</p>
                  {DEMO_USERS.map(u => (
                    <button key={u.email} onClick={() => {
                      setCurrentUser(u)
                      setUser(u)
                      setOpen(false)
                      window.location.reload()
                    }}
                      className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-50 transition-colors ${u.email === user.email ? 'bg-orange-50' : ''}`}>
                      <p className="font-medium text-gray-900">{u.name}</p>
                      <p className="text-gray-400 mt-0.5">{u.role} · {u.email}</p>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
