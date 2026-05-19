type Entry = { entry_date: string }

export function getCurrentStreak(entries: Entry[], today: string): number {
  const dates = new Set(entries.map(e => e.entry_date))
  let streak = 0
  let cursor = new Date(today + 'T00:00:00')

  while (true) {
    const dateStr = cursor.toISOString().split('T')[0]
    if (!dates.has(dateStr)) break
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }

  return streak
}

export function getLongestStreak(entries: Entry[]): number {
  if (entries.length === 0) return 0

  const sorted = [...entries]
    .map(e => e.entry_date)
    .sort()

  let longest = 1
  let current = 1

  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1] + 'T00:00:00')
    const curr = new Date(sorted[i] + 'T00:00:00')
    const diffDays = (curr.getTime() - prev.getTime()) / 86400000

    if (diffDays === 1) {
      current++
      longest = Math.max(longest, current)
    } else {
      current = 1
    }
  }

  return longest
}
