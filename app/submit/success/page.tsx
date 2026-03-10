import Link from 'next/link'

export default function SuccessPage() {
  return (
    <div className="max-w-md mx-auto text-center py-16">
      <div className="text-5xl mb-4">✅</div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Opportunity Submitted!</h1>
      <p className="text-gray-500 mb-8">
        Your influencer event request has been sent to the approvals team. You&apos;ll hear back once it&apos;s reviewed.
      </p>
      <div className="flex gap-3 justify-center">
        <Link href="/submit"
          className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
          Submit Another
        </Link>
        <Link href="/"
          className="px-5 py-2.5 bg-orange-500 rounded-xl text-sm font-medium text-white hover:bg-orange-600 transition-colors">
          View All Events
        </Link>
      </div>
    </div>
  )
}
