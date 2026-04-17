'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'

// Height of ONE digit slot — must match .odo-digit height in globals.css
const CELL_H = 80

interface OdometerProps {
  value: number
}

export default function Odometer({ value }: OdometerProps) {
  const reelsRef = useRef<(HTMLDivElement | null)[]>([])
  const mountedRef = useRef(false)

  // Reel order top→bottom: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
  // To show digit d: move reel UP by d * CELL_H  →  translateY(-d * CELL_H)
  function positionReel(reel: HTMLDivElement, digit: number, animate: boolean) {
    reel.style.transition = animate
      ? 'transform 0.5s cubic-bezier(0.23, 1.02, 0.32, 1)'
      : 'none'
    reel.style.transform = `translateY(-${digit * CELL_H}px)`
  }

  // useLayoutEffect fires BEFORE first paint — digits are correct from frame 1
  useLayoutEffect(() => {
    const str = String(value).padStart(7, '0')
    reelsRef.current.forEach((reel, i) => {
      if (!reel) return
      positionReel(reel, parseInt(str[i], 10), false)
    })
    mountedRef.current = true
  }, [])

  // Subsequent changes animate
  useEffect(() => {
    if (!mountedRef.current) return
    const str = String(value).padStart(7, '0')
    reelsRef.current.forEach((reel, i) => {
      if (!reel) return
      positionReel(reel, parseInt(str[i], 10), true)
    })
  }, [value])

  const digits = String(value).padStart(7, '0').split('')

  // Build flat array of elements so commas sit correctly between digit boxes
  const elements: React.ReactNode[] = []
  digits.forEach((_, i) => {
    if (i === 1 || i === 4) {
      elements.push(<span key={`sep-${i}`} className="odo-sep">,</span>)
    }
    elements.push(
      <div key={`digit-${i}`} className="odo-wrap">
        <div
          className="odo-reel"
          ref={el => { reelsRef.current[i] = el }}
          style={{ transform: 'translateY(0px)', transition: 'none' }}
        >
          {/* 0 at top → 9 at bottom matches translateY(-digit * CELL_H) */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => (
            <span key={d} className="odo-digit">{d}</span>
          ))}
        </div>
      </div>
    )
  })

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 3 }}>
      {elements}
    </div>
  )
}