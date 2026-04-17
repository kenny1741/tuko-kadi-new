'use client'

import { useEffect, useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { initCounties, type County } from '@/lib/counties'
import { supabase, SUPABASE_CONFIGURED } from '@/lib/supabase'
import { getFingerprint, hasVotedLocally, markVotedLocally } from '@/lib/fingerprint'

// Components
import VoteForm from '@/components/VoteForm'
import Odometer from '@/components/Odometer'
import TopCounties from '@/components/TopCounties'
import ShareBadge from '@/components/ShareBadge'

// KenyaMap uses D3 DOM manipulation — load client-only
const KenyaMap = dynamic(() => import('@/components/KenyaMap'), { ssr: false })

export default function Home() {
  const [counties, setCounties] = useState<County[]>([])
  const [total, setTotal] = useState(0)
  const [votedCounty, setVotedCounty] = useState<string | null>(null)
  const [badgeOpen, setBadgeOpen] = useState(false)
  const [stats, setStats] = useState({
    countiesActive: 0,
    lastHour: '+0',
    targetPct: '0%',
    dedupRate: '99.2%',
  })

  // 1. Initialise with Seed Data (keeps the UI looking full on first paint)
  useEffect(() => {
    const data = initCounties()
    setCounties(data)
    setTotal(data.reduce((s, c) => s + c.count, 0))
    updateStats(data)
  }, [])

  // 2. Supabase Integration (Authoritative Data)
  useEffect(() => {
    if (!SUPABASE_CONFIGURED || !supabase) return

    async function loadAuthoritativeData() {
      try {
        const { data: registrations, count, error } = await supabase!
  .from('registrations')
  .select('county', { count: 'exact' })
        /*
        const { data: registrations, count, error } = await supabase
          .from('registrations')
          .select('county', { count: 'exact' })
*/
        if (error) throw error

        const dbTotal = count ?? registrations?.length ?? 0
        const countyMap: Record<string, number> = {}
        
        registrations?.forEach((r) => {
          countyMap[r.county] = (countyMap[r.county] || 0) + 1
        })

        setCounties(prev => {
          const updated = prev.map(c => ({
            ...c,
            count: countyMap[c.n] || 0, // Fallback to 0 for counties with no votes
          }))
          updateStats(updated)
          return updated
        })
        setTotal(dbTotal)
      } catch (err) {
        console.error('Supabase load error:', err)
      }
    }

    loadAuthoritativeData()

    // Realtime Listener
    const channel = supabase
      .channel('registrations-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'registrations' },
        (payload) => {
          const newCounty = payload.new.county
          setTotal(prev => prev + 1)
          setCounties(prev => prev.map(c => 
            c.n === newCounty ? { ...c, count: c.count + 1 } : c
          ))
        }
      )
      .subscribe()

    return () => { supabase!.removeChannel(channel) }
  }, [])

  // 3. Stats Calculator
  function updateStats(data: County[]) {
    const active = data.filter(c => c.count > 0).length
    const tot = data.reduce((s, c) => s + c.count, 0)
    setStats(s => ({
      ...s,
      countiesActive: active,
      targetPct: `${Math.round((tot / 500000) * 100)}%`, // Target 500k
    }))
  }

  // 4. Demo Simulation (Fallback only)
  useEffect(() => {
    if (SUPABASE_CONFIGURED) return
    const interval = setInterval(() => {
      setCounties(prev => {
        const updated = [...prev]
        const idx = Math.floor(Math.random() * updated.length)
        updated[idx] = { ...updated[idx], count: updated[idx].count + 1 }
        const nt = updated.reduce((s, c) => s + c.count, 0)
        setTotal(nt)
        updateStats(updated)
        return updated
      })
    }, 2500)
    return () => clearInterval(interval)
  }, [])

  // 5. Vote Handler
  const handleVote = useCallback(async (county: string) => {
    if (hasVotedLocally()) {
      return { success: false, message: 'Relax,you already a member of TUKO KADI.' }
    }

    try {
      const fingerprint = await getFingerprint()

      if (SUPABASE_CONFIGURED && supabase) {
        // Check for fingerprint existence
        const { data: existing } = await supabase!
          .from('registrations')
          .select('id')
          .eq('fingerprint', fingerprint)
          .maybeSingle()

        if (existing) {
          return { success: false, message: 'Device already registered.' }
        }

        // Call API route to handle insertion & validation
        const res = await fetch('/api/vote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ county, fingerprint }),
        })

        const result = await res.json()
        if (!result.success) return result

      } else {
        // Pure Local Demo increment
        setCounties(prev => prev.map(c => c.n === county ? { ...c, count: c.count + 1 } : c))
        setTotal(t => t + 1)
      }

      markVotedLocally()
      setVotedCounty(county)
      return { success: true, message: 'Your vote is recorded.' }
    } catch (err) {
      console.error('Vote submission error:', err)
      return { success: false, message: 'Network error. Try again.' }
    }
  }, [])

  // UI Styles
  const S = {
    wrapper: { maxWidth: 860, margin: '0 auto', padding: '20px 16px 40px' } as React.CSSProperties,
    panel: { background: '#0f1a0f', border: '1px solid #1e3a1e', borderRadius: 10, padding: 16 } as React.CSSProperties,
    statCard: { background: '#0f1a0f', border: '1px solid #1e3a1e', borderRadius: 8, padding: '12px 10px', textAlign: 'center' as const },
    statVal: { fontFamily: "'Space Mono', monospace", fontSize: 'clamp(14px, 2.5vw, 20px)', fontWeight: 700, color: '#00ff6a' },
    statLbl: { fontSize: 10, letterSpacing: '1.5px', textTransform: 'uppercase' as const, color: '#4a6b4a', marginTop: 4 },
  }

  return (
    <div style={S.wrapper}>
      {/* Header */}
      <header style={{ textAlign: 'center', padding: '28px 0 20px' }}>
        <div className="status-badge">
          <span className="dot-pulse" /> Live · Tuko Kadi 2026
        </div>
        <h1 className="main-title">
          We Are <span style={{ color: '#00ff6a' }}>Counted.</span><br />We Shall Vote.
        </h1>
        <p className="sub-title">
          // Real-time youth voter registration tracker · Kenya 2026
        </p>
      </header>

      {/* Primary Tracker */}
      <section style={{ margin: '24px 0' }}>
        <Odometer value={total} />
      </section>

      <VoteForm onVote={handleVote} />

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 20 }}>
        <div style={S.statCard}>
          <div style={S.statVal}>{stats.countiesActive}</div>
          <div style={S.statLbl}>Active Counties</div>
        </div>
        <div style={S.statCard}>
          <div style={S.statVal}>{stats.lastHour}</div>
          <div style={S.statLbl}>Last Hour</div>
        </div>
        <div style={S.statCard}>
          <div style={S.statVal}>{stats.targetPct}</div>
          <div style={S.statLbl}>Target Progress</div>
        </div>
      </div>

      {/* Data Visualization Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }} className="map-grid">
        <div style={S.panel}>
          <div className="panel-title">Kenya Heatmap</div>
          <KenyaMap counties={counties} votedCounty={votedCounty} />
        </div>
        <div style={S.panel}>
          <div className="panel-title">Top Counties</div>
          <TopCounties counties={counties} votedCounty={votedCounty} />
        </div>
      </div>

      <ShareBadge isOpen={badgeOpen} onClose={() => setBadgeOpen(false)} total={total} county={votedCounty} />

      <style jsx>{`
        .status-badge {
          display: inline-block;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          letter-spacing: 3px;
          text-transform: uppercase;
          color: #00ff6a;
          border: 1px solid #004d1f;
          padding: 4px 12px;
          border-radius: 2px;
          margin-bottom: 14px;
          position: relative;
        }
        .dot-pulse {
          position: absolute;
          top: 50%;
          left: -8px;
          width: 6px;
          height: 6px;
          background: #00ff6a;
          border-radius: 50%;
          transform: translateY(-50%);
          animation: pulse 1.2s infinite;
        }
        .main-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(26px, 5.5vw, 48px);
          font-weight: 800;
          line-height: 1.05;
          color: #fff;
          letter-spacing: -1px;
        }
        .sub-title {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          color: #4a6b4a;
          margin-top: 8px;
          letter-spacing: 1px;
        }
        .panel-title {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          color: #4a6b4a;
          margin-bottom: 12px;
        }
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.3; }
          100% { opacity: 1; }
        }
        @media (max-width: 560px) {
          .map-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}