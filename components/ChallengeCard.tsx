import Link from 'next/link'
import HeatmapGrid from './HeatmapGrid'

type Entry = {
  entry_date: string
  photo_url: string | null
  journal_text: string | null
}

type Challenge = {
  id: string
  name: string
  description: string | null
  start_date: string
  duration_days: 7 | 14 | 30
  end_date: string
  reward: string | null
  cover_photo_url: string | null
  status: 'pending' | 'active' | 'complete'
  entries: Entry[]
}

const STATUS_COLORS = {
  pending: { bg: '#1e293b', text: '#64748b', label: 'Pending' },
  active: { bg: '#0c4a6e', text: '#0ea5e9', label: 'Active' },
  complete: { bg: '#451a03', text: '#f59e0b', label: 'Complete' },
}

export default function ChallengeCard({ challenge, today }: { challenge: Challenge; today: string }) {
  const { id, name, description, start_date, duration_days, reward, status, entries } = challenge
  const colors = STATUS_COLORS[status]
  const progress = Math.min(100, Math.round((entries.length / duration_days) * 100))
  const latestPhoto = [...entries].reverse().find(e => e.photo_url)?.photo_url

  return (
    <Link
      href={`/dashboard/${id}`}
      style={{
        display: 'block',
        backgroundColor: '#1e293b',
        borderRadius: 16,
        overflow: 'hidden',
        border: '1px solid #334155',
        textDecoration: 'none',
        transition: 'transform 0.15s, box-shadow 0.15s',
      }}
      className="hover:scale-[1.01] hover:shadow-xl"
    >
      {/* Cover photo or placeholder */}
      <div style={{ height: 80, backgroundColor: '#0f172a', position: 'relative', overflow: 'hidden' }}>
        {latestPhoto && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={latestPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} />
        )}
        <div style={{
          position: 'absolute', top: 8, right: 8,
          backgroundColor: colors.bg,
          color: colors.text,
          fontSize: 11,
          fontWeight: 700,
          padding: '2px 8px',
          borderRadius: 20,
        }}>
          {colors.label}
        </div>
      </div>

      <div style={{ padding: '16px' }}>
        <h3 style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 15, marginBottom: 4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
          {name}
        </h3>
        {description && (
          <p style={{ color: '#64748b', fontSize: 13, marginBottom: 10, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {description}
          </p>
        )}

        {status === 'pending' ? (
          <p style={{ color: '#475569', fontSize: 12, marginBottom: 10 }}>
            🔒 Starts {new Date(start_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
        ) : (
          <>
            {/* Progress bar */}
            <div style={{ marginBottom: 10 }}>
              <div style={{ height: 4, backgroundColor: '#0f172a', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${progress}%`, backgroundColor: '#f59e0b', borderRadius: 2 }} />
              </div>
              <p style={{ color: '#475569', fontSize: 11, marginTop: 2 }}>{progress}% committed</p>
            </div>

            {/* Mini heatmap */}
            <div style={{ marginBottom: 10 }}>
              <HeatmapGrid
                startDate={start_date}
                durationDays={duration_days}
                entries={entries}
                variant="mini"
                today={today}
              />
            </div>
          </>
        )}

        {reward && (
          <p style={{ color: '#78716c', fontSize: 12 }}>
            🎁 {reward}
          </p>
        )}
      </div>
    </Link>
  )
}
