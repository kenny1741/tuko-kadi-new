'use client'

import type { County } from '@/lib/counties'

interface TopCountiesProps {
  counties: County[]
  votedCounty: string | null
}

export default function TopCounties({ counties, votedCounty }: TopCountiesProps) {
  const sorted = [...counties].sort((a, b) => b.count - a.count).slice(0, 10)
  const max = sorted[0]?.count || 1

  return (
    <div>
      {sorted.map(c => {
        const pct = ((c.count / max) * 100).toFixed(1)
        const isVoted = c.n === votedCounty
        return (
          <div
            key={c.n}
            style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 9 }}
          >
            <span style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 10,
              color: '#c8e6c8',
              width: 66,
              flexShrink: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {c.n}
            </span>
            <div style={{
              flex: 1,
              height: 6,
              background: '#1e3a1e',
              borderRadius: 3,
              overflow: 'hidden',
            }}>
              <div style={{
                height: '100%',
                borderRadius: 3,
                background: isVoted ? '#f5c518' : '#00ff6a',
                width: `${pct}%`,
                transition: 'width 0.7s ease',
              }} />
            </div>
            <span style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 10,
              color: '#4a6b4a',
              width: 34,
              textAlign: 'right',
              flexShrink: 0,
            }}>
              {(c.count / 1000).toFixed(1)}k
            </span>
          </div>
        )
      })}
    </div>
  )
}
