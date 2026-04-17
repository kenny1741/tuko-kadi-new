import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

function hashIp(ip: string): string {
  let h = 5381
  for (let i = 0; i < ip.length; i++) {
    h = ((h << 5) + h) ^ ip.charCodeAt(i)
    h = h >>> 0
  }
  return h.toString(36)
}

export async function POST(req: Request) {
  try {
    const { county, fingerprint } = await req.json()

    if (!county || !fingerprint) {
      return NextResponse.json({ success: false }, { status: 400 })
    }

    // ─────────────────────────────────────────────
    // STEP 1: GET IP (CRITICAL)
    // ─────────────────────────────────────────────
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown'

    const ipHash = hashIp(ip)

    // ─────────────────────────────────────────────
    // STEP 2: BLOCK IP (24h WINDOW)
    // ─────────────────────────────────────────────
    const windowStart = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

    const { data: ipExisting } = await supabaseAdmin
      .from('registrations')
      .select('id')
      .eq('ip_hash', ipHash)
      .gte('created_at', windowStart)
      .maybeSingle()

    if (ipExisting) {
      return NextResponse.json(
        { success: false, message: 'This network has already voted today.' },
        { status: 409 }
      )
    }

    // ─────────────────────────────────────────────
    // STEP 3: BLOCK FINGERPRINT
    // ─────────────────────────────────────────────
    const { data: existing } = await supabaseAdmin
      .from('registrations')
      .select('id')
      .eq('fingerprint', fingerprint)
      .maybeSingle()

    if (existing) {
      return NextResponse.json(
        { success: false, message: 'This device already voted.' },
        { status: 409 }
      )
    }

    // ─────────────────────────────────────────────
    // STEP 4: INSERT (FINAL)
    // ─────────────────────────────────────────────
    const { error } = await supabaseAdmin
      .from('registrations')
      .insert({
        county,
        fingerprint,
        ip_hash: ipHash,
        device_type: 'web',
      })

    if (error) {
      return NextResponse.json(
        { success: false, message: 'Insert failed.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })

  } catch (err) {
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    )
  }
}

/*import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: NextRequest) {
  try {
    const { county, fingerprint } = await req.json()

    // 1. Get IP
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0] ||
      'unknown'

    // 2. Check daily limit
    const today = new Date().toISOString().split('T')[0]

    const { error: limitError } = await supabase
      .from('vote_limits')
      .insert({ ip_address: ip, vote_date: today })

    if (limitError) {
      return NextResponse.json({
        success: false,
        message: 'You already voted today'
      })
    }

    // 3. Insert vote
    const { error } = await supabase
      .from('registrations')
      .insert({
        county,
        fingerprint,
        ip_address: ip,
        device_type: 'web'
      })

    if (error) {
      return NextResponse.json({
        success: false,
        message: 'Already counted'
      })
    }

    return NextResponse.json({ success: true })

  } catch (err) {
    return NextResponse.json({
      success: false,
      message: 'Server error'
    })
  }
}
  */