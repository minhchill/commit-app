import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { MOCK_CHALLENGES } from '@/lib/mock-data'
import ChallengeCard from '@/components/ChallengeCard'

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === 'true'

export default async function DashboardPage() {
  const today = new Date().toISOString().split('T')[0]

  let challenges: typeof MOCK_CHALLENGES

  if (MOCK_MODE) {
    challenges = MOCK_CHALLENGES
  } else {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/')

    const { data } = await supabase
      .from('challenges')
      .select(`
        id, name, description, start_date, duration_days, end_date,
        reward, cover_photo_url, status,
        entries(entry_date, photo_url, journal_text)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    challenges = (data ?? []) as typeof MOCK_CHALLENGES
  }

  return (
    <main style={{ padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9' }}>Your challenges</h2>
          <p style={{ color: '#475569', fontSize: 14, marginTop: 2 }}>{today}</p>
        </div>
        <Link
          href="/dashboard/new"
          style={{
            backgroundColor: '#f59e0b', color: '#0f172a',
            fontWeight: 700, fontSize: 14, padding: '10px 20px',
            borderRadius: 10, textDecoration: 'none',
          }}
        >
          + New challenge
        </Link>
      </div>

      {challenges.length === 0 ? (
        <div style={{ textAlign: 'center', paddingTop: 80 }}>
          <p style={{ fontSize: 48, marginBottom: 16 }}>⚡</p>
          <p style={{ color: '#475569', fontSize: 16, marginBottom: 24 }}>No challenges yet. Start your first commitment.</p>
          <Link
            href="/dashboard/new"
            style={{
              backgroundColor: '#f59e0b', color: '#0f172a',
              fontWeight: 700, fontSize: 14, padding: '12px 24px',
              borderRadius: 10, textDecoration: 'none',
            }}
          >
            Create a challenge
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {challenges.map(c => (
            <ChallengeCard
              key={c.id}
              challenge={c as Parameters<typeof ChallengeCard>[0]['challenge']}
              today={today}
            />
          ))}
        </div>
      )}
    </main>
  )
}
