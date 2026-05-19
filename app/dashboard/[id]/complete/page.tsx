'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getMockChallenge } from '@/lib/mock-data'
import HeatmapGrid from '@/components/HeatmapGrid'
import { getCurrentStreak, getLongestStreak } from '@/lib/utils/streak'

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === 'true'

type Entry = { entry_date: string; photo_url: string | null; journal_text: string | null }
type Challenge = {
  id: string; name: string; start_date: string
  duration_days: 7 | 14 | 30; end_date: string; reward: string | null; status: string
}

const EMOJI_OPTIONS = ['🔥', '💪', '⚡', '🌟', '🎯', '🏆', '✨', '🚀', '🌱', '💎']

export default function CompletePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [challengeId, setChallengeId] = useState<string | null>(null)
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [selectedEmojis, setSelectedEmojis] = useState<string[]>([])
  const [reflection, setReflection] = useState('')
  const [archiving, setArchiving] = useState(false)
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
      supabase.from('entries').select('*').eq('challenge_id', id),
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

  function toggleEmoji(emoji: string) {
    setSelectedEmojis(prev => {
      if (prev.includes(emoji)) return prev.filter(e => e !== emoji)
      if (prev.length >= 3) return prev
      return [...prev, emoji]
    })
  }

  async function handleArchive() {
    if (!challenge || !challengeId) return
    setArchiving(true)

    if (MOCK_MODE) {
      await new Promise(r => setTimeout(r, 600))
      router.push('/dashboard')
      return
    }

    const daysCommitted = entries.length
    const percentRate = Math.round((daysCommitted / challenge.duration_days) * 100)
    const longestStreak = getLongestStreak(entries)
    const photosLogged = entries.filter(e => e.photo_url).length

    const supabase = createClient()
    await supabase.from('completions').insert({
      challenge_id: challengeId,
      emoji_ratings: selectedEmojis,
      reflection_note: reflection.trim() || null,
      stats_snapshot: { daysCommitted, percentRate, longestStreak, photosLogged },
    })

    router.push('/dashboard')
  }

  if (!challenge || !challengeId) {
    return <div style={{ padding: 32, color: '#475569' }}>Loading...</div>
  }

  const daysCommitted = entries.length
  const percentRate = Math.round((daysCommitted / challenge.duration_days) * 100)
  const longestStreak = getLongestStreak(entries)
  const photosLogged = entries.filter(e => e.photo_url).length

  return (
    <main style={{ padding: '32px', maxWidth: 800, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <p style={{ fontSize: 48, marginBottom: 8 }}>🏆</p>
        <h2 style={{ fontSize: 32, fontWeight: 900, color: '#f59e0b', marginBottom: 8, letterSpacing: -1 }}>
          Challenge complete!
        </h2>
        <p style={{ color: '#64748b', fontSize: 16 }}>{challenge.name}</p>
        {MOCK_MODE && (
          <p style={{ color: '#334155', fontSize: 12, marginTop: 6 }}>Mock mode — archive won't be saved</p>
        )}
      </div>

      <div style={{ backgroundColor: '#1e293b', borderRadius: 16, padding: 24, marginBottom: 24, border: '1px solid #334155' }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#334155', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 14 }}>Your commitment map</p>
        <HeatmapGrid startDate={challenge.start_date} durationDays={challenge.duration_days} entries={entries} variant="full" today={today} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Days committed', value: daysCommitted },
          { label: 'Commitment rate', value: `${percentRate}%` },
          { label: 'Longest streak', value: `${longestStreak} days` },
          { label: 'Photos logged', value: photosLogged },
        ].map(stat => (
          <div key={stat.label} style={{ backgroundColor: '#1e293b', borderRadius: 12, padding: '16px', textAlign: 'center', border: '1px solid #334155' }}>
            <p style={{ color: '#f59e0b', fontWeight: 900, fontSize: 24, marginBottom: 4 }}>{stat.value}</p>
            <p style={{ color: '#475569', fontSize: 11 }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {challenge.reward && (
        <div style={{ backgroundColor: '#451a03', borderRadius: 16, padding: 20, marginBottom: 24, border: '1px solid #78350f', textAlign: 'center' }}>
          <p style={{ color: '#92400e', fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 6 }}>Time to claim your reward</p>
          <p style={{ color: '#f59e0b', fontWeight: 800, fontSize: 20 }}>🎁 {challenge.reward}</p>
        </div>
      )}

      <div style={{ backgroundColor: '#1e293b', borderRadius: 16, padding: 24, marginBottom: 20, border: '1px solid #334155' }}>
        <p style={{ fontSize: 14, fontWeight: 700, color: '#cbd5e1', marginBottom: 12 }}>How did this challenge feel? Pick up to 3 emojis.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {EMOJI_OPTIONS.map(emoji => (
            <button
              key={emoji}
              onClick={() => toggleEmoji(emoji)}
              style={{
                fontSize: 24, width: 48, height: 48, borderRadius: 10, border: 'none', cursor: 'pointer',
                backgroundColor: selectedEmojis.includes(emoji) ? '#451a03' : '#0f172a',
                transform: selectedEmojis.includes(emoji) ? 'scale(1.15)' : 'scale(1)',
                transition: 'transform 0.1s',
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: '#cbd5e1', marginBottom: 8 }}>
          Any final reflections? (optional)
        </label>
        <textarea
          value={reflection}
          onChange={e => setReflection(e.target.value)}
          rows={4}
          placeholder="What did you learn? What would you do differently?"
          style={{ width: '100%', borderRadius: 10, padding: '12px 16px', fontSize: 14, backgroundColor: '#1e293b', border: '1px solid #334155', color: '#e2e8f0', outline: 'none', resize: 'none', boxSizing: 'border-box' }}
        />
      </div>

      <button
        onClick={handleArchive}
        disabled={archiving}
        style={{ width: '100%', backgroundColor: '#f59e0b', color: '#0f172a', fontWeight: 800, fontSize: 16, padding: '14px', borderRadius: 12, border: 'none', cursor: 'pointer', opacity: archiving ? 0.6 : 1 }}
      >
        {archiving ? 'Archiving...' : 'Archive & return to dashboard →'}
      </button>
    </main>
  )
}
