export const MOCK_USER = {
  id: 'mock-user-id',
  email: 'you@example.com',
}

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

function daysFromNow(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

// Generate entries for the last N days, skipping some to simulate gaps
function makeEntries(challengeId: string, startDaysAgo: number, count: number) {
  const entries = []
  let skipped = 0
  for (let i = startDaysAgo; i >= 0 && entries.length < count; i--) {
    // Skip a couple of days to make the heatmap look realistic
    if (i === 5 || i === 12) { skipped++; continue }
    const hasPhoto = i % 3 !== 0
    const hasJournal = i % 4 !== 1
    if (!hasPhoto && !hasJournal) continue
    entries.push({
      id: `entry-${challengeId}-${i}`,
      challenge_id: challengeId,
      user_id: MOCK_USER.id,
      entry_date: daysAgo(i),
      photo_url: hasPhoto ? `https://picsum.photos/seed/${challengeId}-${i}/400/300` : null,
      journal_text: hasJournal
        ? [
            'Felt strong today. Pushed through even when I didn\'t feel like it.',
            'Tough day but I showed up. That\'s what matters.',
            'Really getting into the groove now. Body is adapting.',
            'Rest day tomorrow but still logged a short session.',
            'Personal best! So glad I started this challenge.',
          ][i % 5]
        : null,
      created_at: new Date(daysAgo(i)).toISOString(),
    })
  }
  return entries
}

export const MOCK_CHALLENGES = [
  {
    id: 'challenge-1',
    user_id: MOCK_USER.id,
    name: '30-day morning workout',
    description: 'Wake up at 6am and do at least 20 minutes of movement every single day.',
    start_date: daysAgo(20),
    duration_days: 30 as const,
    end_date: daysFromNow(10),
    reward: 'New wireless headphones',
    cover_photo_url: 'https://picsum.photos/seed/workout/800/400',
    status: 'active' as const,
    entries: makeEntries('challenge-1', 20, 18),
  },
  {
    id: 'challenge-2',
    user_id: MOCK_USER.id,
    name: 'No sugar for 14 days',
    description: 'Cut out all added sugars — no sodas, candy, pastries, or sweetened drinks.',
    start_date: daysAgo(7),
    duration_days: 14 as const,
    end_date: daysFromNow(7),
    reward: 'Fancy dinner out',
    cover_photo_url: null,
    status: 'active' as const,
    entries: makeEntries('challenge-2', 7, 6),
  },
  {
    id: 'challenge-3',
    user_id: MOCK_USER.id,
    name: 'Read every night',
    description: 'At least 20 pages before bed. No phones in bed.',
    start_date: daysFromNow(2),
    duration_days: 7 as const,
    end_date: daysFromNow(9),
    reward: 'A new book of my choice',
    cover_photo_url: null,
    status: 'pending' as const,
    entries: [],
  },
  {
    id: 'challenge-4',
    user_id: MOCK_USER.id,
    name: 'Cold shower streak',
    description: '30 seconds of cold water at the end of every shower.',
    start_date: daysAgo(32),
    duration_days: 30 as const,
    end_date: daysAgo(2),
    reward: 'Spa day',
    cover_photo_url: 'https://picsum.photos/seed/cold/800/400',
    status: 'complete' as const,
    entries: makeEntries('challenge-4', 32, 27),
  },
]

export function getMockChallenge(id: string) {
  return MOCK_CHALLENGES.find(c => c.id === id) ?? null
}
