'use client'

type Entry = {
  entry_date: string
  photo_url: string | null
  journal_text: string | null
}

type HeatmapGridProps = {
  startDate: string
  durationDays: 7 | 14 | 30
  entries: Entry[]
  variant: 'mini' | 'full'
  today?: string
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

function getCellColor(entry: Entry | undefined, isToday: boolean): string {
  if (!entry) return isToday ? 'transparent' : '#0f172a'
  if (entry.photo_url && entry.journal_text) return '#f59e0b'
  if (entry.photo_url) return '#0369a1'
  return '#0c4a6e'
}

export default function HeatmapGrid({ startDate, durationDays, entries, variant, today }: HeatmapGridProps) {
  const entryMap = new Map(entries.map(e => [e.entry_date, e]))
  const cellSize = variant === 'mini' ? 8 : 14
  const gap = variant === 'mini' ? 2 : 3

  let days: string[]
  if (variant === 'mini') {
    const t = today ?? new Date().toISOString().split('T')[0]
    days = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13))
  } else {
    days = Array.from({ length: durationDays }, (_, i) => addDays(startDate, i))
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(7, ${cellSize}px)`,
        gap: `${gap}px`,
      }}
    >
      {days.map(date => {
        const entry = entryMap.get(date)
        const isToday = date === today
        const color = getCellColor(entry, isToday)

        const cell = (
          <div
            key={date}
            title={variant === 'full' ? `${date}${entry ? (entry.photo_url && entry.journal_text ? ' · photo + journal' : entry.photo_url ? ' · photo' : ' · journal') : ''}` : undefined}
            style={{
              width: cellSize,
              height: cellSize,
              borderRadius: 2,
              backgroundColor: color,
              border: isToday && !entry ? '1.5px dashed #f59e0b' : '1px solid #1e293b',
              boxSizing: 'border-box',
              flexShrink: 0,
            }}
          />
        )

        return cell
      })}
    </div>
  )
}
