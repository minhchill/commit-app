import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { runStatusTransitions } from '@/lib/utils/challenge-status'
import { MOCK_CHALLENGES } from '@/lib/mock-data'
import Sidebar from '@/components/Sidebar'

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === 'true'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let challenges: { id: string; name: string; status: string }[]

  if (MOCK_MODE) {
    challenges = MOCK_CHALLENGES.map(c => ({ id: c.id, name: c.name, status: c.status }))
  } else {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/')

    await runStatusTransitions(user.id)

    const { data } = await supabase
      .from('challenges')
      .select('id, name, status')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    challenges = data ?? []
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0f172a' }}>
      <Sidebar challenges={challenges} />
      <div style={{ flex: 1, overflow: 'auto' }}>
        {children}
      </div>
    </div>
  )
}
