import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { PLANS } from '@/lib/access'
export async function POST(req) {
  const { data: { user } } = await supabaseServer().auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in first.' }, { status: 401 })
  const { plan, phone, network } = await req.json()
  const p = PLANS[plan]
  if (!p || !['MTN', 'AIRTEL'].includes(network)) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  let n = String(phone).replace(/\D/g, '')
  if (n.startsWith('0')) n = '256' + n.slice(1)
  if (!/^256\d{9}$/.test(n)) return NextResponse.json({ error: 'Enter a valid Uganda number, like 0772 123 456.' }, { status: 400 })
  const tx_ref = 'mp-' + crypto.randomUUID(), admin = supabaseAdmin()
  await admin.from('payments').insert({ tx_ref, user_id: user.id, plan, amount: p.price, network, phone: n })
  if (process.env.DEMO_MODE === 'true') {
    const { data: sub } = await admin.from('subscriptions').select('expires_at').eq('user_id', user.id).maybeSingle()
    const base = sub && new Date(sub.expires_at) > new Date() ? new Date(sub.expires_at) : new Date()
    await admin.from('subscriptions').upsert({ user_id: user.id, plan, expires_at: new Date(base.getTime() + p.days * 86400000).toISOString() })
    await admin.from('payments').update({ status: 'successful' }).eq('tx_ref', tx_ref)
    return NextResponse.json({ tx_ref })
  }
  const r = await fetch('https://api.flutterwave.com/v3/charges?type=mobile_money_uganda', {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.FLW_SECRET_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ tx_ref, amount: p.price, currency: 'UGX', email: user.email, phone_number: n, network, fullname: user.email }) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok || j.status !== 'success') {
    await admin.from('payments').update({ status: 'failed' }).eq('tx_ref', tx_ref)
    return NextResponse.json({ error: j.message || 'Could not start the payment. Try again.' }, { status: 502 })
  }
  return NextResponse.json({ tx_ref })
}
