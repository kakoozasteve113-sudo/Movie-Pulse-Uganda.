import Link from 'next/link'
import { PLANS } from '@/lib/access'
export default function Plans() {
  return (<section id="plans"><h2>Subscription plans</h2>
    <p className="muted">Pay with MTN Mobile Money or Airtel Money. Subscribers watch full movies and download 3 a day.</p>
    <div className="plans">{Object.entries(PLANS).map(([k, p]) => (
      <div key={k} className={'plan' + (k === 'yearly' ? ' best' : '')}>
        <h3>{p.name}</h3><b>UGX {p.price.toLocaleString()}</b><span className="muted">{p.note}</span>
        <Link className="btn" href={`/subscribe?plan=${k}`}>Choose {p.name.toLowerCase()}</Link></div>))}</div></section>)
}
