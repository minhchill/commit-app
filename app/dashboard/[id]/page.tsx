'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getMockChallenge } from '@/lib/mock-data'
import HeatmapGrid from '@/components/HeatmapGrid'
import CheckInModal from '@/components/CheckInModal'
import { getCurrentStreak, getLongestStreak } from '@/lib/utils/streak'

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === 'true'

type Entry = { id: string; entry_date: string; photo_url: string | null; journal_text: string | null }
type Challenge = {
  id: string; name: string; description: string | null
  start_date: string; duration_days: 7 | 14 | 30; end_date: string
  reward: string | null; status: string
}

export default function ChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [challengeId, setChallengeId] = useState<string | null>(null)
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [showModal, setShowModal] = useState(false)
  const [today] = useState(new Date().toISOString().split('T')[0])

  const load = useCallback(async (id: string) => {
    if (MOCK_MODE) {
      const mock = getMockChallenge(id)
      if (!mock) { router.push('/dashboard'); return }
      setChallenge(mock as unknown as Challenge)
      setEntries(mock.entries as Entry[])
      return
    }

    const supabase = createClient()
    const [{ data: ch }, { data: en }] = await Promise.all([
      supabase.from('challenges').select('*').eq('id', id).single(),
      supabase.from('entries').select('*').eq('challenge_id', id).order('entry_date', { ascending: true }),
    ])
    if (!ch) { router.push('/dashboard'); return }
    setChallenge(ch)
    setEntries(en ?? [])
  }, [router])

  useEffect(() => {
    params.then(p => {
      setChallengeId(p.id)
      load(p.id)
    })
  }, [params, load])

  if (!challenge || !challengeId) {
    return <div style={{ padding: 32, color: '#475569' }}>Loading...</div>
  }

  const todayEntry = entries.find(e => e.entry_date === today)
  const canLogToday = challenge.status === 'active' && !todayEntry
  const currentStreak = getCurrentStreak(entries, today)
  const longestStreak = getLongestStreak(entries)
  const daysCommitted = entries.length
  const photosLogged = entries.filter(e => e.photo_url).length
  const progress = Math.min(100, Math.round((daysCommitted / challenge.duration_days) * 100))
  const startDisplay = new Date(challenge.start_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const endDisplay = new Date(challenge.end_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  const STATUS_COLORS: Record<string, { bg: string; text: string; label: string }> = {
    pending: { bg: '#1e293b', text: '#64748b', label: 'Pending' },
    active: { bg: '#0c4a6e', text: '#0ea5e9', label: 'Active' },
    complete: { bg: '#451a03', text: '#f59e0b', label: 'Complete' },
  }
  const statusStyle = STATUS_COLORS[challenge.status] ?? STATUS_COLORS.pending

  return (
    <main style={{ padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>{challenge.name}</h2>
          {currentStreak > 0 && (
            <span style={{ backgroundColor: '#451a03', color: '#f59e0b', fontWeight: 700, fontSize: 13, padding: '3px 10px', borderRadius: 20 }}>
              🔥 {currentStreak}-day streak
            </span>
          )}
          <span style={{ backgroundColor: statusStyle.bg, color: statusStyle.text, fontWeight: 700, fontSize: 12, padding: '3px 10px', borderRadius: 20 }}>
            {statusStyle.label}
          </span>
        </div>
        {canLogToday && (
          <button
            onClick={() => setShowModal(true)}
            style={{ backgroundColor: '#f59e0b', color: '#0f172a', fontWeight: 700, fontSize: 14, padding: '10px 20px', borderRadius: 10, border: 'none', cursor: 'pointer' }}
          >
            Log today
          </button>
        )}
      </div>

      <div style={{ marginBottom: 28 }}>
        <div style={{ height: 6, backgroundColor: '#1e293b', borderRadius: 3, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, backgroundColor: '#f59e0b', borderRadius: 3, transition: 'width 0.5s' }} />
        </div>
        <p style={{ color: '#475569', fontSize: 12, marginTop: 4 }}>{progress}% committed · {daysCommitted}/{challenge.duration_days} days</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32 }}>
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#334155', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 }}>Heatmap</p>
          <HeatmapGrid startDate={challenge.start_date} durationDays={challenge.duration_days} entries={entries} variant="full" today={today} />

          <p style={{ fontSize: 11, fontWeight: 700, color: '#334155', letterSpacing: 2, textTransform: 'uppercase', marginTop: 28, marginBottom: 12 }}>Entry log</p>
          {entries.length === 0 ? (
            <p style={{ color: '#475569', fontSize: 14 }}>No entries yet. Log your first check-in!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[...entries].reverse().map(entry => (
                <div key={entry.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 0', borderBottom: '1px solid #1e293b' }}>
                  {entry.photo_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={entry.photo_url} alt="" style={{ width: 60, height: 60, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                  )}
                  <div>
                    <p style={{ color: '#64748b', fontSize: 12, marginBottom: 4 }}>
                      {new Date(entry.entry_date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </p>
                    {entry.journal_text && (
                      <p style={{ color: '#cbd5e1', fontSize: 14, lineHeight: 1.5 }}>
                        {entry.journal_text.length > 150 ? entry.journal_text.slice(0, 150) + '…' : entry.journal_text}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ backgroundColor: '#1e293b', borderRadius: 14, padding: 20, border: '1px solid #334155' }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#334155', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 14 }}>Stats</p>
            <StatRow label="Days committed" value={daysCommitted} />
            <StatRow label="Current streak" value={`${currentStreak} days`} />
            <StatRow label="Longest streak" value={`${longestStreak} days`} />
            <StatRow label="Photos logged" value={photosLogged} />
          </div>

          {challenge.reward && (
            <div style={{ backgroundColor: '#451a03', borderRadius: 14, padding: 20, border: '1px solid #78350f' }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#92400e', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>Your reward</p>
              <p style={{ color: '#f59e0b', fontWeight: 700, fontSize: 15 }}>🎁 {challenge.reward}</p>
            </div>
          )}

          <div style={{ backgroundColor: '#1e293b', borderRadius: 14, padding: 20, border: '1px solid #334155' }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#334155', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 14 }}>Challenge info</p>
            <InfoRow label="Start" value={startDisplay} />
            <InfoRow label="End" value={endDisplay} />
            <InfoRow label="Duration" value={`${challenge.duration_days} days`} />
            {challenge.description && (
              <p style={{ color: '#64748b', fontSize: 13, marginTop: 12, lineHeight: 1.5 }}>{challenge.description}</p>
            )}
          </div>

          {challenge.status === 'complete' && (
            <button
              onClick={() => router.push(`/dashboard/${challengeId}/complete`)}
              style={{ backgroundColor: '#f59e0b', color: '#0f172a', fontWeight: 700, fontSize: 14, padding: '12px', borderRadius: 10, border: 'none', cursor: 'pointer' }}
            >
              View completion →
            </button>
          )}
        </div>
      </div>

      {showModal && (
        MOCK_MODE ? (
          <div
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}
            onClick={() => setShowModal(false)}
          >
            <div style={{ backgroundColor: '#1e293b', borderRadius: 16, padding: 32, textAlign: 'center', border: '1px solid #334155' }}>
              <p style={{ fontSize: 32, marginBottom: 12 }}>🔧</p>
              <p style={{ color: '#94a3b8', fontSize: 15 }}>Check-in disabled in mock mode.</p>
              <p style={{ color: '#475569', fontSize: 13, marginTop: 6 }}>Connect Supabase to enable real check-ins.</p>
              <button onClick={() => setShowModal(false)} style={{ marginTop: 20, backgroundColor: '#f59e0b', color: '#0f172a', fontWeight: 700, padding: '10px 24px', borderRadius: 8, border: 'none', cursor: 'pointer' }}>
                Got it
              </button>
            </div>
          </div>
        ) : (
          <CheckInModal
            challengeId={challengeId}
            today={today}
            onClose={() => setShowModal(false)}
            onSuccess={() => { setShowModal(false); load(challengeId) }}
          />
        )
      )}
    </main>
  )
}

function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
      <span style={{ color: '#475569', fontSize: 13 }}>{label}</span>
      <span style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 13 }}>{value}</span>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
      <span style={{ color: '#475569', fontSize: 13 }}>{label}</span>
      <span style={{ color: '#cbd5e1', fontSize: 13 }}>{value}</span>
    </div>
  )
}
