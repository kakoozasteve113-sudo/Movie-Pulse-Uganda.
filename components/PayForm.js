'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
export default function PayForm({ plan, price }) {
  const [network, setNetwork] = useState('MTN'), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), router = useRouter()
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMsg('')
    const r = await fetch('/api/pay', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan, network, phone: new FormData(e.target).get('phone') }) })
    const j = await r.json()
    if (!r.ok) { setBusy(false); return setMsg(j.error) }
    setMsg(`Check your phone and approve the UGX ${price.toLocaleString()} payment.`)
    for (let i = 0; i < 45; i++) {
      await new Promise((ok) => setTimeout(ok, 4000))
      const s = await (await fetch('/api/pay/status?ref=' + j.tx_ref)).json()
      if (s.status === 'successful') { setMsg('Payment received. You are now subscribed.'); router.push('/'); router.refresh(); return }
      if (s.status === 'failed') break
    }
    setBusy(false); setMsg('We have not received the payment yet. If money was taken, your access switches on automatically once it is confirmed.')
  }
  return (<form className="stack" onSubmit={submit}>
    <div className="pills">{['MTN', 'AIRTEL'].map((n) => (
      <a key={n} href="#" className={network === n ? 'on' : ''} onClick={(e) => { e.preventDefault(); setNetwork(n) }}>{n === 'MTN' ? 'MTN MoMo' : 'Airtel Money'}</a>))}</div>
    <input name="phone" type="tel" placeholder="Phone number, e.g. 0772 123 456" required />
    <button className="btn" disabled={busy}>{busy ? 'Waiting for approval...' : `Pay UGX ${price.toLocaleString()}`}</button>
    <p className="muted">{msg}</p></form>)
}
