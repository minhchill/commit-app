'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

type Props = {
  challengeId: string
  today: string
  onSuccess: () => void
  onClose: () => void
}

export default function CheckInModal({ challengeId, today, onSuccess, onClose }: Props) {
  const [journal, setJournal] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (!file || !file.type.startsWith('image/')) return
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!photoFile && !journal.trim()) {
      setError('Add a photo or journal entry to check in.')
      return
    }
    setSubmitting(true)
    setError(null)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      let photo_url: string | null = null

      if (photoFile) {
        const path = `entries/${challengeId}/${today}/photo.jpg`
        const { error: uploadError } = await supabase.storage
          .from('entries')
          .upload(path, photoFile, { upsert: true })

        if (!uploadError) {
          const { data } = supabase.storage.from('entries').getPublicUrl(path)
          photo_url = data.publicUrl
        }
      }

      const { error: insertError } = await supabase.from('entries').insert({
        challenge_id: challengeId,
        user_id: user.id,
        entry_date: today,
        photo_url,
        journal_text: journal.trim() || null,
      })

      if (insertError) throw insertError

      onSuccess()
    } catch (err) {
      console.error(err)
      setError('Failed to save check-in. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        backgroundColor: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 50, padding: 20,
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{
        backgroundColor: '#1e293b',
        borderRadius: 16,
        padding: 28,
        width: '100%',
        maxWidth: 480,
        border: '1px solid #334155',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontWeight: 800, fontSize: 18, color: '#f1f5f9' }}>Log today</h3>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 20 }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Photo upload */}
          <div
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
            style={{
              height: 160,
              borderRadius: 10,
              border: '1.5px dashed #334155',
              backgroundColor: '#0f172a',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {photoPreview
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={photoPreview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : (
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 28, marginBottom: 6 }}>📸</p>
                  <p style={{ color: '#475569', fontSize: 13 }}>Drop a photo or click to upload</p>
                </div>
              )}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />

          {/* Journal */}
          <textarea
            value={journal}
            onChange={e => setJournal(e.target.value)}
            rows={4}
            placeholder="How did today go? What did you notice?"
            style={{
              width: '100%',
              borderRadius: 8,
              padding: '10px 14px',
              fontSize: 14,
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              color: '#e2e8f0',
              outline: 'none',
              resize: 'none',
              boxSizing: 'border-box',
            }}
          />

          {error && (
            <p style={{ color: '#f87171', fontSize: 13 }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              backgroundColor: '#f59e0b',
              color: '#0f172a',
              fontWeight: 700,
              fontSize: 15,
              padding: '12px',
              borderRadius: 10,
              border: 'none',
              cursor: 'pointer',
              opacity: submitting ? 0.6 : 1,
            }}
          >
            {submitting ? 'Saving...' : 'Log check-in ✓'}
          </button>
        </form>
      </div>
    </div>
  )
}
