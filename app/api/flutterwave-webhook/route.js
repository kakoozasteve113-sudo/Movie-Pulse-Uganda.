import { supabaseAdmin } from '@/lib/supabase-admin'
import { PLANS } from '@/lib/access'
export async function POST(req) {
  if (req.headers.get('verif-hash') !== process.env.FLW_SECRET_HASH) return new Response('Unauthorized', { status: 401 })
  const d = (await req.json()).data || {}
  if (!d.id || !d.tx_ref) return new Response('ok')
  const v = await fetch(`https://api.flutterwave.com/v3/transactions/${d.id}/verify`,
    { headers: { Authorization: `Bearer ${process.env.FLW_SECRET_KEY}` } }).then((r) => r.json())
  const t = v.data, admin = supabaseAdmin()
  const { data: pay } = await admin.from('payments').select('*').eq('tx_ref', d.tx_ref).maybeSingle()
  if (!pay || pay.status !== 'pending') return new Response('ok')
  if (t && t.status === 'successful' && t.tx_ref === pay.tx_ref && t.currency === 'UGX' && t.amount >= pay.amount) {
    const { data: claimed } = await admin.from('payments').update({ status: 'successful' }).eq('tx_ref', pay.tx_ref).eq('status', 'pending').select()
    if (claimed?.length) {
      const { data: sub } = await admin.from('subscriptions').select('expires_at').eq('user_id', pay.user_id).maybeSingle()
      const base = sub && new Date(sub.expires_at) > new Date() ? new Date(sub.expires_at) : new Date()
      const expires_at = new Date(base.getTime() + PLANS[pay.plan].days * 86400000).toISOString()
      await admin.from('subscriptions').upsert({ user_id: pay.user_id, plan: pay.plan, expires_at })
    }
  } else if (d.status === 'failed') {
    await admin.from('payments').update({ status: 'failed' }).eq('tx_ref', pay.tx_ref)
  }
  return new Response('ok')
}
