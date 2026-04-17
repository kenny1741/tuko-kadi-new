'use client'

import { useEffect, useRef } from 'react'

interface ShareBadgeProps {
  isOpen: boolean
  onClose: () => void
  total: number
  county: string | null
}

export default function ShareBadge({ isOpen, onClose, total, county }: ShareBadgeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (isOpen && canvasRef.current) drawBadge()
  }, [isOpen, total, county])

  function drawBadge() {
    const bc = canvasRef.current!
    const bw = bc.offsetWidth || 400
    bc.width = bw; bc.height = 220
    const bx = bc.getContext('2d')!

    // Background
    bx.fillStyle = '#0a0e0a'
    bx.fillRect(0, 0, bw, 220)

    // Border
    bx.strokeStyle = '#00ff6a'
    bx.lineWidth = 1.5
    bx.strokeRect(8, 8, bw - 16, 204)

    // Scanlines
    for (let y = 0; y < 220; y += 4) {
      bx.fillStyle = 'rgba(0,255,106,0.012)'
      bx.fillRect(0, y, bw, 2)
    }

    bx.textAlign = 'center'

    // Tag
    bx.font = 'bold 9px "Space Mono", monospace'
    bx.fillStyle = '#00ff6a'
    bx.fillText('TUKO KADI · 2026', bw / 2, 36)

    // Main headline
    bx.font = `bold 36px "Syne", sans-serif`
    bx.fillStyle = '#ffffff'
    bx.fillText('NIKO COUNTED.', bw / 2, 80)

    bx.font = `bold 28px "Syne", sans-serif`
    bx.fillStyle = '#00ff6a'
    bx.fillText('I SHALL VOTE.', bw / 2, 116)

    // County
    if (county) {
      bx.font = '700 13px "Space Mono", monospace'
      bx.fillStyle = '#f5c518'
      bx.fillText(county.toUpperCase() + ' COUNTY', bw / 2, 146)
    }

    // Voter number
    bx.font = '700 12px "Space Mono", monospace'
    bx.fillStyle = '#4a6b4a'
    bx.fillText(
      `Voter #${total.toLocaleString()} · ${new Date().toLocaleDateString('en-KE', {
        day: '2-digit', month: 'short', year: 'numeric'
      })}`,
      bw / 2, 170
    )

    // Hashtags
    bx.font = '700 12px "Space Mono", monospace'
    bx.fillStyle = '#00ff6a'
    bx.fillText('#TukoKadi #RegisterToVote #Kenya2026', bw / 2, 194)

    // Footer
    bx.font = '400 9px "Space Mono", monospace'
    bx.fillStyle = '#1e3a1e'
    bx.fillText('tukokadi.co.ke · Verified by Layered Security Mesh', bw / 2, 210)
  }

  function shareToX() {
    const c = county ? ` from ${county}` : ''
    const text = `Niko Counted${c}. I Shall Vote. Voter #${total.toLocaleString()} 👊 #TukoKadi #RegisterToVote #Kenya2026 tukokadi.co.ke`
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank')
  }

  function downloadBadge() {
    const bc = canvasRef.current!
    const a = document.createElement('a')
    a.download = 'tukokadi-badge.png'
    a.href = bc.toDataURL()
    a.click()
  }

  async function copyBadge() {
    const bc = canvasRef.current!
    bc.toBlob(async (blob) => {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob! })])
        alert('Badge copied to clipboard!')
      } catch {
        alert('Use the Download button instead.')
      }
    })
  }

  if (!isOpen) return null

  const btnBase: React.CSSProperties = {
    flex: 1,
    fontFamily: "'Space Mono', monospace",
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    padding: 10,
    borderRadius: 4,
    cursor: 'pointer',
    border: '1px solid #004d1f',
    background: 'transparent',
    color: '#00ff6a',
    transition: 'background 0.15s',
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.88)',
      zIndex: 200,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    }}>
      <div style={{
        background: '#0f1a0f',
        border: '1px solid #004d1f',
        borderRadius: 12,
        padding: 24,
        maxWidth: 440,
        width: '100%',
        position: 'relative',
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: 12, right: 14,
            background: 'none', border: 'none',
            color: '#4a6b4a', fontSize: 18, cursor: 'pointer', lineHeight: 1,
          }}
        >
          ✕
        </button>

        <canvas
          ref={canvasRef}
          style={{ width: '100%', borderRadius: 8, display: 'block', marginBottom: 16 }}
        />

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={shareToX} style={{ ...btnBase, border: '1px solid #f5c518', color: '#f5c518' }}>
            Post to X
          </button>
          <button onClick={downloadBadge} style={btnBase}>Download</button>
          <button onClick={copyBadge} style={btnBase}>Copy</button>
        </div>
      </div>
    </div>
  )
}
