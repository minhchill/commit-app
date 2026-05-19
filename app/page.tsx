'use client'

import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LandingPage() {
  async function handleTrackOnline() {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6" style={{ backgroundColor: '#0f172a' }}>
      <div className="mb-12 text-center">
        <h1 className="text-6xl font-black tracking-tighter" style={{ color: '#f59e0b' }}>
          commit.
        </h1>
        <p className="mt-3 text-lg" style={{ color: '#94a3b8' }}>
          your glow-up, documented.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-6 w-full max-w-2xl">
        {/* Path A — Track online */}
        <button
          onClick={handleTrackOnline}
          className="flex-1 group cursor-pointer rounded-2xl border p-8 text-left transition-all hover:scale-[1.02]"
          style={{
            backgroundColor: '#1e293b',
            borderColor: '#0ea5e9',
            boxShadow: '0 0 20px rgba(14,165,233,0.15)',
          }}
        >
          <div className="mb-4 text-3xl">⚡</div>
          <h2 className="text-xl font-bold mb-2" style={{ color: '#0ea5e9' }}>
            Track online
          </h2>
          <p style={{ color: '#94a3b8' }}>
            Sign in with Google to build habit streaks, log daily photos and journal entries, and watch your heatmap glow.
          </p>
          <div
            className="mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors"
            style={{ backgroundColor: '#0ea5e9', color: '#0f172a' }}
          >
            Get started →
          </div>
        </button>

        {/* Path B — Print a tracker */}
        <Link
          href="/pdf"
          className="flex-1 group rounded-2xl border p-8 text-left transition-all hover:scale-[1.02]"
          style={{
            backgroundColor: '#1e293b',
            borderColor: '#f59e0b',
            boxShadow: '0 0 20px rgba(245,158,11,0.15)',
            textDecoration: 'none',
          }}
        >
          <div className="mb-4 text-3xl">🖨️</div>
          <h2 className="text-xl font-bold mb-2" style={{ color: '#f59e0b' }}>
            Print a tracker
          </h2>
          <p style={{ color: '#94a3b8' }}>
            No account needed. Fill out a quick form and download a printable heatmap PDF you can hand-fill every day.
          </p>
          <div
            className="mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors"
            style={{ backgroundColor: '#f59e0b', color: '#0f172a' }}
          >
            Generate PDF →
          </div>
        </Link>
      </div>

      <p className="mt-12 text-xs" style={{ color: '#475569' }}>
        No tracking. No ads. Just your commitment.
      </p>
    </main>
  )
}
