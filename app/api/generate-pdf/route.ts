import { NextResponse } from 'next/server'
import React from 'react'
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from '@react-pdf/renderer'

const NAVY = '#0f172a'
const GOLD = '#f59e0b'
const BLUE = '#0ea5e9'
const SLATE = '#475569'

const styles = StyleSheet.create({
  page: {
    backgroundColor: NAVY,
    padding: 40,
    fontFamily: 'Helvetica',
  },
  wordmark: {
    fontSize: 32,
    fontFamily: 'Helvetica-Bold',
    color: GOLD,
    letterSpacing: -1,
    marginBottom: 4,
  },
  challengeName: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#e2e8f0',
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  metaItem: {
    fontSize: 9,
    color: SLATE,
  },
  metaValue: {
    fontSize: 9,
    color: BLUE,
    fontFamily: 'Helvetica-Bold',
  },
  description: {
    fontSize: 10,
    color: '#94a3b8',
    marginBottom: 20,
    lineHeight: 1.5,
  },
  sectionLabel: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: GOLD,
    letterSpacing: 2,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  heatmapGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 24,
  },
  cell: {
    width: 22,
    height: 22,
    borderRadius: 3,
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellNum: {
    fontSize: 6,
    color: SLATE,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottom: '0.5px solid #1e293b',
  },
  logDate: {
    fontSize: 8,
    color: SLATE,
    width: 70,
    paddingTop: 2,
  },
  checkbox: {
    width: 10,
    height: 10,
    border: '1px solid #334155',
    borderRadius: 2,
    marginRight: 8,
    marginTop: 2,
  },
  logLines: {
    flex: 1,
  },
  logLine: {
    borderBottom: '0.5px solid #1e293b',
    marginBottom: 8,
    paddingBottom: 4,
    height: 14,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    fontSize: 8,
    color: SLATE,
    textAlign: 'center',
    borderTop: '0.5px solid #1e293b',
    paddingTop: 8,
  },
})

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function buildPdf(name: string, description: string, startDate: string, duration: number, reward: string) {
  const endDate = addDays(startDate, duration)
  const days = Array.from({ length: duration }, (_, i) => addDays(startDate, i))
  const isLandscape = duration === 30

  return React.createElement(
    Document,
    null,
    React.createElement(
      Page,
      { size: 'A4', orientation: isLandscape ? 'landscape' : 'portrait', style: styles.page },
      // Header
      React.createElement(Text, { style: styles.wordmark }, 'commit.'),
      React.createElement(Text, { style: styles.challengeName }, name),

      // Meta row
      React.createElement(
        View,
        { style: styles.metaRow },
        React.createElement(
          View,
          null,
          React.createElement(Text, { style: styles.metaItem }, 'START'),
          React.createElement(Text, { style: styles.metaValue }, formatDate(startDate))
        ),
        React.createElement(
          View,
          null,
          React.createElement(Text, { style: styles.metaItem }, 'END'),
          React.createElement(Text, { style: styles.metaValue }, formatDate(endDate))
        ),
        React.createElement(
          View,
          null,
          React.createElement(Text, { style: styles.metaItem }, 'DURATION'),
          React.createElement(Text, { style: styles.metaValue }, `${duration} days`)
        ),
        reward
          ? React.createElement(
              View,
              null,
              React.createElement(Text, { style: styles.metaItem }, 'REWARD'),
              React.createElement(Text, { style: styles.metaValue }, reward)
            )
          : null
      ),

      // Description
      description
        ? React.createElement(Text, { style: styles.description }, description)
        : null,

      // Heatmap grid
      React.createElement(Text, { style: styles.sectionLabel }, 'Heatmap'),
      React.createElement(
        View,
        { style: styles.heatmapGrid },
        ...days.map((_, i) =>
          React.createElement(
            View,
            { key: i, style: styles.cell },
            React.createElement(Text, { style: styles.cellNum }, String(i + 1))
          )
        )
      ),

      // Daily log
      React.createElement(Text, { style: styles.sectionLabel }, 'Daily log'),
      ...days.map((date, i) =>
        React.createElement(
          View,
          { key: i, style: styles.logRow },
          React.createElement(Text, { style: styles.logDate }, `${i + 1}. ${formatDate(date)}`),
          React.createElement(View, { style: styles.checkbox }),
          React.createElement(
            View,
            { style: styles.logLines },
            React.createElement(View, { style: styles.logLine }),
            React.createElement(View, { style: styles.logLine })
          )
        )
      ),

      // Footer
      React.createElement(
        Text,
        { style: styles.footer },
        'commit. — your glow-up, documented.'
      )
    )
  )
}

export async function POST(request: Request) {
  const { name, description, startDate, duration, reward } = await request.json()

  if (!name || !startDate || !duration) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const durationNum = parseInt(duration)
  if (![7, 14, 30].includes(durationNum)) {
    return NextResponse.json({ error: 'Invalid duration' }, { status: 400 })
  }

  const doc = buildPdf(name, description ?? '', startDate, durationNum, reward ?? '')
  const buffer = await renderToBuffer(doc)

  const safeName = (name as string).replace(/[^a-z0-9]/gi, '-').toLowerCase()

  return new Response(buffer as unknown as BodyInit, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="commit-${safeName}.pdf"`,
    },
  })
}
