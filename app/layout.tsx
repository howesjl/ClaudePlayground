import type { Metadata } from 'next'
import './globals.css'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Influencer Engagement Funnel',
  description: 'Streamline influencer event intake and approval at Anthropic',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-2">
                <span className="text-xl font-semibold text-gray-900">Influencer Events</span>
                <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">Anthropic</span>
              </div>
              <div className="flex gap-6 text-sm font-medium">
                <Link href="/" className="text-gray-600 hover:text-gray-900 transition-colors">All Events</Link>
                <Link href="/submit" className="text-gray-600 hover:text-gray-900 transition-colors">Submit Opportunity</Link>
                <Link href="/approvals" className="text-gray-600 hover:text-gray-900 transition-colors">Approvals</Link>
              </div>
            </div>
          </div>
        </nav>
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}
