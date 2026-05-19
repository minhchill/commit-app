import { createClient } from '@/lib/supabase/server'

export async function runStatusTransitions(userId: string) {
  const supabase = await createClient()
  const today = new Date().toISOString().split('T')[0]

  await supabase
    .from('challenges')
    .update({ status: 'active' })
    .eq('user_id', userId)
    .eq('status', 'pending')
    .lte('start_date', today)

  await supabase
    .from('challenges')
    .update({ status: 'complete' })
    .eq('user_id', userId)
    .eq('status', 'active')
    .lt('end_date', today)
}
