'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const tomorrow = () => new Date(Date.now() + 86400000).toISOString().split('T')[0]

export default function NewChallengePage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({
    name: '',
    description: '',
    startDate: tomorrow(),
    duration: '30',
    reward: '',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name) return
    setSaving(true)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/'); return }

      let cover_photo_url: string | null = null

      const { data: challenge, error } = await supabase
        .from('challenges')
        .insert({
          user_id: user.id,
          name: form.name,
          description: form.description || null,
          start_date: form.startDate,
          duration_days: parseInt(form.duration),
          reward: form.reward || null,
        })
        .select()
        .single()

      if (error || !challenge) throw error

      if (coverFile) {
        const path = `covers/${challenge.id}/cover.jpg`
        const { error: uploadError } = await supabase.storage
          .from('covers')
          .upload(path, coverFile, { upsert: true })

        if (!uploadError) {
          const { data: urlData } = supabase.storage.from('covers').getPublicUrl(path)
          cover_photo_url = urlData.publicUrl
          await supabase.from('challenges').update({ cover_photo_url }).eq('id', challenge.id)
        }
      }

      router.push('/dashboard')
    } catch (err) {
      console.error(err)
      setSaving(false)
    }
  }

  const endDate = (() => {
    const d = new Date(form.startDate + 'T00:00:00')
    d.setDate(d.getDate() + parseInt(form.duration))
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  })()

  return (
    <main style={{ padding: '32px', maxWidth: 900, margin: '0 auto' }}>
      <h2 style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9', marginBottom: 32 }}>New challenge</h2>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
        {/* Left: Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Field label="Challenge name *">
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="e.g. 30-day workout streak"
              style={inputStyle}
            />
          </Field>

          <Field label="Description">
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="What are you committing to?"
              style={{ ...inputStyle, resize: 'none' }}
            />
          </Field>

          <Field label="Start date">
            <input
              name="startDate"
              type="date"
              value={form.startDate}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </Field>

          <Field label="Duration">
            <div style={{ display: 'flex', gap: 10 }}>
              {(['7', '14', '30'] as const).map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, duration: d }))}
                  style={{
                    flex: 1,
                    padding: '10px 0',
                    borderRadius: 8,
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: 'pointer',
                    border: `1px solid ${form.duration === d ? '#f59e0b' : '#334155'}`,
                    backgroundColor: form.duration === d ? '#f59e0b' : '#1e293b',
                    color: form.duration === d ? '#0f172a' : '#64748b',
                  }}
                >
                  {d} days
                </button>
              ))}
            </div>
          </Field>

          <Field label="Reward">
            <input
              name="reward"
              value={form.reward}
              onChange={handleChange}
              placeholder="e.g. New running shoes"
              style={inputStyle}
            />
          </Field>

          <Field label="Cover photo">
            <div
              onClick={() => fileInputRef.current?.click()}
              style={{
                height: 80,
                borderRadius: 10,
                border: '1px dashed #334155',
                backgroundColor: '#1e293b',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              {coverPreview
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={coverPreview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <span style={{ color: '#475569', fontSize: 13 }}>Click to upload cover photo</span>}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleCoverChange} style={{ display: 'none' }} />
          </Field>

          <button
            type="submit"
            disabled={saving || !form.name}
            style={{
              backgroundColor: '#f59e0b',
              color: '#0f172a',
              fontWeight: 700,
              fontSize: 15,
              padding: '12px',
              borderRadius: 10,
              border: 'none',
              cursor: 'pointer',
              opacity: saving || !form.name ? 0.5 : 1,
            }}
          >
            {saving ? 'Creating...' : 'Create challenge'}
          </button>
        </div>

        {/* Right: Preview card */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#334155', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>
            Preview
          </p>
          <div style={{
            backgroundColor: '#1e293b',
            borderRadius: 16,
            overflow: 'hidden',
            border: '1px solid #334155',
          }}>
            <div style={{ height: 80, backgroundColor: '#0f172a', overflow: 'hidden' }}>
              {coverPreview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={coverPreview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} />
              )}
            </div>
            <div style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <h3 style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 15 }}>
                  {form.name || 'Challenge name'}
                </h3>
                <span style={{ backgroundColor: '#1e293b', color: '#64748b', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20, border: '1px solid #334155' }}>
                  Pending
                </span>
              </div>
              {form.description && (
                <p style={{ color: '#64748b', fontSize: 13, marginBottom: 10 }}>{form.description}</p>
              )}
              <p style={{ color: '#475569', fontSize: 12, marginBottom: 6 }}>
                🗓 Starts {new Date(form.startDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ends {endDate}
              </p>
              <p style={{ color: '#475569', fontSize: 12, marginBottom: 6 }}>⏱ {form.duration} days</p>
              {form.reward && <p style={{ color: '#78716c', fontSize: 12 }}>🎁 {form.reward}</p>}
            </div>
          </div>
        </div>
      </form>
    </main>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#cbd5e1', marginBottom: 6 }}>
        {label}
      </label>
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  borderRadius: 8,
  padding: '10px 14px',
  fontSize: 14,
  backgroundColor: '#1e293b',
  border: '1px solid #334155',
  color: '#e2e8f0',
  outline: 'none',
  boxSizing: 'border-box',
}
