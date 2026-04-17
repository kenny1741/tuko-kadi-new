'use client'

import { useEffect, useRef, useState } from 'react'
import type { County } from '@/lib/counties'
import { KENYA_BORDER, VORONOI_GHOSTS } from '@/lib/counties'

interface KenyaMapProps {
  counties: County[]
  votedCounty: string | null
}

interface TooltipState {
  visible: boolean
  x: number
  y: number
  text: string
}

export default function KenyaMap({ counties, votedCounty }: KenyaMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, x: 0, y: 0, text: '' })
  const [mapSize, setMapSize] = useState({ w: 300, h: 354 })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => {
      const w = el.clientWidth || 300
      setMapSize({ w, h: Math.round(w * 1.18) })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!svgRef.current || counties.length === 0) return
    drawMap()
  }, [counties, votedCounty, mapSize])

  async function drawMap() {
    // Dynamic import of D3 (client-side only)
    const d3 = await import('d3')
    const svg = svgRef.current!
    const { w, h } = mapSize

    svg.setAttribute('width', String(w))
    svg.setAttribute('height', String(h))
    svg.innerHTML = ''

    const ns = 'http://www.w3.org/2000/svg'

    // Kenya border as GeoJSON feature
    const kenyaFeature = {
      type: 'Feature' as const,
      geometry: { type: 'Polygon' as const, coordinates: [KENYA_BORDER] },
      properties: {}
    }

    const projection = d3.geoMercator().fitSize([w, h], kenyaFeature as any)
    const pathGen = d3.geoPath().projection(projection)
    const kenyaPath = pathGen(kenyaFeature as any)!

    // ── defs + clipPath ──
    const defs = document.createElementNS(ns, 'defs')
    const clip = document.createElementNS(ns, 'clipPath')
    clip.setAttribute('id', 'kenya-clip')
    const clipPath = document.createElementNS(ns, 'path')
    clipPath.setAttribute('d', kenyaPath)
    clip.appendChild(clipPath)
    defs.appendChild(clip)
    svg.appendChild(defs)

    // ── background fill ──
    const bg = document.createElementNS(ns, 'path')
    bg.setAttribute('d', kenyaPath)
    bg.setAttribute('fill', '#0d1a0d')
    svg.appendChild(bg)

    // ── project county centroids ──
    const countyPts = counties.map(c => projection([c.lng, c.lat]) as [number, number])
    const ghostPts = VORONOI_GHOSTS.map(g => projection(g) as [number, number])
    const allPts = [...countyPts, ...ghostPts]

    // ── Voronoi tessellation ──
    const delaunay = d3.Delaunay.from(allPts)
    const voronoi = delaunay.voronoi([-10, -10, w + 10, h + 10])

    // ── color scale: red → amber → green ──
    const counts = counties.map(c => c.count)
    const mn = Math.min(...counts)
    const mx = Math.max(...counts)
    const q25 = d3.quantile(counts.slice().sort(d3.ascending), 0.25) ?? mn
    const q75 = d3.quantile(counts.slice().sort(d3.ascending), 0.75) ?? mx

    const colorScale = d3.scaleLinear<string>()
      .domain([mn, q25, q75, mx])
      .range(['#8b1a1a', '#c97010', '#c9a018', '#00cc55'])
      .clamp(true)

    // ── group with clip ──
    const g = document.createElementNS(ns, 'g')
    g.setAttribute('clip-path', 'url(#kenya-clip)')

    counties.forEach((county, i) => {
      const cellPath = document.createElementNS(ns, 'path')
      const cellD = voronoi.renderCell(i)
      if (!cellD) return

      const isVoted = votedCounty && county.n === votedCounty
      cellPath.setAttribute('d', cellD)
      cellPath.setAttribute('fill', colorScale(county.count))
      cellPath.setAttribute('stroke', isVoted ? '#f5c518' : '#0a0e0a')
      cellPath.setAttribute('stroke-width', isVoted ? '2.5' : '0.7')
      cellPath.setAttribute('class', 'county-cell')
      cellPath.setAttribute('data-name', county.n)
      cellPath.setAttribute('data-count', String(county.count))

      cellPath.addEventListener('mousemove', (e: MouseEvent) => {
        const rect = svg.getBoundingClientRect()
        setTooltip({
          visible: true,
          x: e.clientX - rect.left + 10,
          y: e.clientY - rect.top - 28,
          text: `${county.n} · ${county.count.toLocaleString()}`,
        })
      })
      cellPath.addEventListener('mouseleave', () =>
        setTooltip(t => ({ ...t, visible: false }))
      )
      g.appendChild(cellPath)
    })

    svg.appendChild(g)

    // ── Kenya border on top ──
    const border = document.createElementNS(ns, 'path')
    border.setAttribute('d', kenyaPath)
    border.setAttribute('fill', 'none')
    border.setAttribute('stroke', '#2a5e2a')
    border.setAttribute('stroke-width', '1.8')
    svg.appendChild(border)
  }

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <svg ref={svgRef} style={{ width: '100%', display: 'block', overflow: 'visible' }} />

      {/* Tooltip */}
      {tooltip.visible && (
        <div
          style={{
            position: 'absolute',
            left: tooltip.x,
            top: tooltip.y,
            background: '#131f13',
            border: '1px solid #004d1f',
            borderRadius: 6,
            padding: '5px 10px',
            fontFamily: "'Space Mono', monospace",
            fontSize: 11,
            color: '#00ff6a',
            pointerEvents: 'none',
            zIndex: 100,
            whiteSpace: 'nowrap',
          }}
        >
          {tooltip.text}
        </div>
      )}

      {/* Legend */}
      <div style={{ marginTop: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: '#4a6b4a', letterSpacing: 1 }}>
            Low registrations
          </span>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: '#4a6b4a', letterSpacing: 1 }}>
            High
          </span>
        </div>
        <div style={{
          height: 5,
          borderRadius: 3,
          background: 'linear-gradient(90deg, #8b1a1a, #c97010, #c9a018, #00cc55)'
        }} />
      </div>
    </div>
  )
}
