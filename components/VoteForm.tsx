'use client'

import { useState } from 'react'
import { COUNTY_NAMES } from '@/lib/counties'

interface VoteFormProps {
  onVote: (county: string) => Promise<{ success: boolean; message: string }>
}

export default function VoteForm({ onVote }: VoteFormProps) {
  const [county, setCounty] = useState('')
  const [voted, setVoted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [shake, setShake] = useState(false)
  const [showBadge, setShowBadge] = useState(false)

  const handleClick = async () => {
    if (!county) {
      setShake(true)
      setTimeout(() => setShake(false), 600)
      return
    }
    if (voted || loading) return
    setLoading(true)
    const result = await onVote(county)
    setLoading(false)
    if (result.success) {
      setVoted(true)
      setMessage(result.message)
    } else {
      setMessage(result.message)
    }
  }

  return (
    <div style={{
      background: '#0f1a0f',
      border: '1px solid #1e3a1e',
      borderRadius: 10,
      padding: '20px 20px 22px',
      margin: '20px 0',
      textAlign: 'center',
    }}>
      <p style={{
        fontFamily: "'Space Mono', monospace",
        fontSize: 10,
        letterSpacing: '2.5px',
        textTransform: 'uppercase',
        color: '#4a6b4a',
        marginBottom: 14,
      }}>
        Declare yourself — select your county and be counted
      </p>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        {/* County dropdown */}
        <select
          value={county}
          onChange={e => setCounty(e.target.value)}
          disabled={voted || loading}
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 12,
            background: '#131f13',
            color: '#c8e6c8',
            border: `1px solid ${shake ? '#f5c518' : '#1e3a1e'}`,
            borderRadius: 6,
            padding: '0 14px',
            height: 48,
            minWidth: 200,
            flex: 1,
            maxWidth: 300,
            appearance: 'none',
            cursor: voted ? 'not-allowed' : 'pointer',
            outline: 'none',
            opacity: voted ? 0.5 : 1,
            transition: 'border-color 0.2s',
          }}
        >
          <option value="">— Select your county —</option>
          {COUNTY_NAMES.map(n => (
            <option key={n} value={n} style={{ background: '#0f1a0f' }}>{n}</option>
          ))}
        </select>

        {/* Vote button */}
        <button
          onClick={handleClick}
          disabled={voted || loading}
          style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            background: voted ? '#1e3a1e' : '#00ff6a',
            color: voted ? '#4a6b4a' : '#0a0e0a',
            border: 'none',
            padding: '0 28px',
            height: 48,
            borderRadius: 6,
            cursor: voted ? 'not-allowed' : 'pointer',
            whiteSpace: 'nowrap',
            transition: 'all 0.2s',
            minWidth: 160,
          }}
        >
          {loading ? 'Verifying...' : voted ? 'Counted ✓' : 'Niko Counted ✊'}
        </button>
      </div>

      {/* Confirmation message */}
      {message && (
        <div className="slide-in" style={{ marginTop: 14 }}>
          <p style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 11,
            color: voted ? '#00ff6a' : '#f5c518',
            letterSpacing: 1,
          }}>
            {message}{' '}
            {voted && county && (
              <span style={{
                display: 'inline-block',
                background: '#004d1f',
                color: '#00ff6a',
                borderRadius: 3,
                padding: '2px 8px',
                fontSize: 10,
                letterSpacing: '1.5px',
                marginLeft: 4,
              }}>
                {county}
              </span>
            )}
          </p>

          {/* Badge button appears after voting */}
          {voted && (
            <button
              onClick={() => {
                // Dispatch event that page.tsx listens to
                window.dispatchEvent(new CustomEvent('open-badge'))
              }}
              style={{
                marginTop: 12,
                fontFamily: "'Syne', sans-serif",
                fontSize: 12,
                fontWeight: 800,
                background: 'transparent',
                border: '1px solid #00ff6a',
                color: '#00ff6a',
                padding: '0 22px',
                height: 40,
                borderRadius: 6,
                cursor: 'pointer',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
              }}
            >
              Get My Badge →
            </button>
          )}
        </div>
      )}
    </div>
  )
}
