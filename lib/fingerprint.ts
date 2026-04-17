'use client'

// Lightweight hardware fingerprint that survives browser switches
// Uses canvas, audio, and WebGL — all tied to physical hardware
export async function getFingerprint(): Promise<string> {
  const parts: string[] = []

  // 1. Canvas fingerprint (GPU rendering)
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 200; canvas.height = 50
    const ctx = canvas.getContext('2d')!
    ctx.textBaseline = 'top'
    ctx.font = "14px 'Arial'"
    ctx.fillStyle = '#f60'
    ctx.fillRect(125, 1, 62, 20)
    ctx.fillStyle = '#069'
    ctx.fillText('TukoKadi2026🗳', 2, 15)
    ctx.fillStyle = 'rgba(102,204,0,0.7)'
    ctx.fillText('TukoKadi2026🗳', 4, 17)
    parts.push(canvas.toDataURL().slice(-50))
  } catch {}

  // 2. WebGL renderer (GPU model)
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') as WebGLRenderingContext | null
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      if (ext) {
        parts.push(gl.getParameter(ext.UNMASKED_VENDOR_WEBGL))
        parts.push(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
      }
    }
  } catch {}

  // 3. Audio fingerprint (audio chip)
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const analyser = ctx.createAnalyser()
    const gain = ctx.createGain()
    gain.gain.value = 0
    osc.connect(analyser)
    analyser.connect(gain)
    gain.connect(ctx.destination)
    osc.start(0)
    const data = new Float32Array(analyser.frequencyBinCount)
    analyser.getFloatFrequencyData(data)
    osc.stop()
    ctx.close()
    parts.push(data.slice(0, 10).join(','))
  } catch {}

  // 4. Hardware concurrency + memory
  parts.push(String(navigator.hardwareConcurrency || ''))
  parts.push(String((navigator as any).deviceMemory || ''))

  // 5. Screen resolution (physical pixels)
  parts.push(`${screen.width}x${screen.height}x${screen.colorDepth}`)

  // 6. Timezone
  parts.push(Intl.DateTimeFormat().resolvedOptions().timeZone)

  // Hash the combined string
  const raw = parts.join('|||')
  const encoded = new TextEncoder().encode(raw)
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

// Check if this device has already voted (localStorage fallback)
export function hasVotedLocally(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem('tuko_kadi_voted') === 'true'
}

export function markVotedLocally(): void {
  if (typeof window === 'undefined') return
  localStorage.setItem('tuko_kadi_voted', 'true')
}
