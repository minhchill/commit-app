'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Challenge = { id: string; name: string; status: string }

export default function Sidebar({ challenges }: { challenges: Challenge[] }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  const active = challenges.filter(c => c.status === 'active')

  return (
    <aside
      style={{
        width: 220,
        minHeight: '100vh',
        backgroundColor: '#0f172a',
        borderRight: '1px solid #1e293b',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 16px',
        flexShrink: 0,
      }}
    >
      <Link href="/dashboard" style={{ textDecoration: 'none' }}>
        <h1 style={{ fontSize: 28, fontWeight: 900, letterSpacing: -1, color: '#f59e0b', marginBottom: 24 }}>
          commit.
        </h1>
      </Link>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 24 }}>
        <SidebarLink href="/dashboard" active={pathname === '/dashboard'} label="Home" icon="⚡" />
        <SidebarLink href="/dashboard/new" active={pathname === '/dashboard/new'} label="New challenge" icon="+" />
      </nav>

      {active.length > 0 && (
        <div style={{ marginBottom: 'auto' }}>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, color: '#334155', marginBottom: 8, textTransform: 'uppercase' }}>
            Active
          </p>
          {active.map(c => (
            <Link
              key={c.id}
              href={`/dashboard/${c.id}`}
              style={{
                display: 'block',
                padding: '6px 10px',
                borderRadius: 8,
                fontSize: 13,
                color: pathname === `/dashboard/${c.id}` ? '#f59e0b' : '#64748b',
                backgroundColor: pathname === `/dashboard/${c.id}` ? '#1e293b' : 'transparent',
                textDecoration: 'none',
                marginBottom: 2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <button
        onClick={handleSignOut}
        style={{
          marginTop: 'auto',
          padding: '8px 10px',
          borderRadius: 8,
          fontSize: 13,
          color: '#475569',
          backgroundColor: 'transparent',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        Sign out
      </button>
    </aside>
  )
}

function SidebarLink({ href, active, label, icon }: { href: string; active: boolean; label: string; icon: string }) {
  return (
    <Link
      href={href}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 10px',
        borderRadius: 8,
        fontSize: 14,
        fontWeight: active ? 700 : 400,
        color: active ? '#f59e0b' : '#64748b',
        backgroundColor: active ? '#1e293b' : 'transparent',
        textDecoration: 'none',
      }}
    >
      <span>{icon}</span>
      <span>{label}</span>
    </Link>
  )
}
