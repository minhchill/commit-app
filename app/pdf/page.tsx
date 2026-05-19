'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function PdfPage() {
  const [showNudge, setShowNudge] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    description: '',
    startDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    duration: '30',
    reward: '',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error('PDF generation failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `commit-${form.name.replace(/\s+/g, '-').toLowerCase()}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      setShowNudge(true)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen px-6 py-12" style={{ backgroundColor: '#0f172a' }}>
      <div className="max-w-lg mx-auto">
        <Link href="/" className="text-sm mb-8 inline-block" style={{ color: '#64748b' }}>
          ← Back
        </Link>

        <h1 className="text-4xl font-black tracking-tighter mb-2" style={{ color: '#f59e0b' }}>
          commit.
        </h1>
        <p className="text-lg mb-8" style={{ color: '#94a3b8' }}>
          Generate a printable habit tracker PDF — no account needed.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: '#cbd5e1' }}>
              Challenge name *
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="e.g. 30-day no-sugar challenge"
              className="w-full rounded-lg px-4 py-3 text-sm outline-none focus:ring-2"
              style={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                color: '#e2e8f0',
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: '#cbd5e1' }}>
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="What are you committing to?"
              className="w-full rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 resize-none"
              style={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                color: '#e2e8f0',
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: '#cbd5e1' }}>
              Start date
            </label>
            <input
              name="startDate"
              type="date"
              value={form.startDate}
              onChange={handleChange}
              required
              className="w-full rounded-lg px-4 py-3 text-sm outline-none focus:ring-2"
              style={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                color: '#e2e8f0',
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: '#cbd5e1' }}>
              Duration
            </label>
            <div className="flex gap-3">
              {(['7', '14', '30'] as const).map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, duration: d }))}
                  className="flex-1 py-2 rounded-lg text-sm font-bold transition-colors"
                  style={{
                    backgroundColor: form.duration === d ? '#f59e0b' : '#1e293b',
                    color: form.duration === d ? '#0f172a' : '#94a3b8',
                    border: `1px solid ${form.duration === d ? '#f59e0b' : '#334155'}`,
                  }}
                >
                  {d} days
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: '#cbd5e1' }}>
              Reward (when you finish)
            </label>
            <input
              name="reward"
              value={form.reward}
              onChange={handleChange}
              placeholder="e.g. New running shoes"
              className="w-full rounded-lg px-4 py-3 text-sm outline-none focus:ring-2"
              style={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                color: '#e2e8f0',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading || !form.name}
            className="w-full py-3 rounded-lg font-bold text-sm transition-opacity disabled:opacity-50"
            style={{ backgroundColor: '#f59e0b', color: '#0f172a' }}
          >
            {loading ? 'Generating...' : 'Download PDF'}
          </button>
        </form>

        {showNudge && (
          <div
            className="mt-8 rounded-xl p-6 text-center"
            style={{ backgroundColor: '#1e293b', border: '1px solid #0ea5e9' }}
          >
            <p className="text-sm mb-3" style={{ color: '#94a3b8' }}>
              Want to track this digitally? Get streaks, heatmaps, and daily photo logs.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
              style={{ backgroundColor: '#0ea5e9', color: '#0f172a' }}
            >
              Create a free account →
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
