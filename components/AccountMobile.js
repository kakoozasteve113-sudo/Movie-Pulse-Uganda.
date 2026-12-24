'use client'
import { useState } from 'react'
import Link from 'next/link'

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://movie-pulse-uganda-j85f.vercel.app'
const WA = 'https://wa.me/256742632575?text=' + encodeURIComponent('Hello Movie Pulse Uganda, I need support.')

function Icon({ type }) {
  const paths = {
    star: <path d="m12 2 3 6 6.5 1-4.7 4.6 1.1 6.4L12 17l-5.9 3 1.1-6.4L2.5 9 9 8z" />,
    help: <><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4.5 1.8c-1.2 1-2 1.4-2 3M12 17.5v.1" /></>,
    share: <><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2" /></>,
    film: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 8h4m-4 8h4m10-8h4m-4 8h4" /></>,
    home: <><path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    list: <><path d="M9 5h12M9 12h12M9 19h12"/><circle cx="4" cy="5" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="19" r="1"/></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5M4 20h16" /></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0" /></>
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[type]}</svg>
}

export default function AccountMobile({ name, email, avatar, plan, isActive }) {
  const [ratingOpen, setRatingOpen] = useState(false)
  const [stars, setStars] = useState(0)
  const [rated, setRated] = useState(false)
  const [shareMsg, setShareMsg] = useState('')
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: 'Movie Pulse Uganda', text: 'Discover and watch movies on Movie Pulse Uganda', url: SITE })
      else { await navigator.clipboard.writeText(SITE); setShareMsg('Website link copied!') }
    } catch (e) { if (e?.name !== 'AbortError') setShareMsg('Copy this link: ' + SITE) }
  }
  return <>
    <section className="acct-profile">
      {avatar ? <img src={avatar} className="acct-avatar" alt="Profile avatar" /> : <div className="acct-avatar acct-avatar-default"><Icon type="user" /></div>}
      <div className="acct-identity"><h1>{name || 'Movie Pulse Member'}</h1><p>{email}</p></div>
    </section>

    <section className="acct-membership">
      <div className="acct-planhead"><span>{plan || 'Free'}</span><b>{isActive ? 'ACTIVE' : 'FREE'}</b></div>
      <p className="acct-benefit">Enjoy Ultra HD 4K streaming, simultaneous viewing, local offline downloads, and zero advertisements.</p>
      <p className="acct-subtext">Subscribe to unlock all movies &amp; series</p>
      <Link href="/#plans" className="acct-activate"><span>♙</span> ACTIVATE SUBSCRIPTION</Link>
    </section>

    <h2 className="acct-more-title">More Options</h2>
    <div className="acct-options">
      <button className="acct-option" onClick={() => { setRatingOpen(true); setStars(0); setRated(false) }}><span className="acct-icon"><Icon type="star" /></span><strong>Rate Us</strong><small>Rate your experience</small></button>
      <a className="acct-option" href={WA} target="_blank" rel="noopener noreferrer"><span className="acct-icon"><Icon type="help" /></span><strong>Contact Us</strong><small>Customer support on WhatsApp</small></a>
      <button className="acct-option" onClick={share}><span className="acct-icon"><Icon type="share" /></span><strong>Share App</strong><small>Invite friends</small></button>
      <Link className="acct-option" href="/request"><span className="acct-icon"><Icon type="film" /></span><strong>Request a Movie</strong><small>Tell us what to add</small></Link>
    </div>
    {shareMsg && <p className="acct-feedback" role="status">{shareMsg}</p>}

    {ratingOpen && <div className="acct-modalback" onClick={() => setRatingOpen(false)}><section className="acct-modal" role="dialog" aria-modal="true" aria-label="Rate Movie Pulse Uganda" onClick={e => e.stopPropagation()}><button className="acct-close" onClick={() => setRatingOpen(false)} aria-label="Close">×</button><h2>Rate Movie Pulse Uganda</h2><p>How is your experience so far?</p><div className="acct-starrow">{[1,2,3,4,5].map(n => <button key={n} aria-label={`${n} stars`} onClick={() => setStars(n)} className={n <= stars ? 'selected' : ''}>★</button>)}</div>{rated ? <p className="acct-feedback">Thanks for sharing your rating!</p> : <button className="acct-activate" disabled={!stars} onClick={() => { setRated(true); try { localStorage.setItem('mpu_site_rating', String(stars)) } catch {} }}>Submit rating</button>}</section></div>}

    <nav className="acct-bottomnav" aria-label="Main navigation">
      <Link href="/" ><Icon type="home"/><span>Home</span></Link>
      <Link href="/browse"><Icon type="grid"/><span>Filter</span></Link>
      <Link href="/favorites"><Icon type="list"/><span>Watchlist</span></Link>
      <Link href="/account#downloads"><Icon type="download"/><span>Downloads</span></Link>
      <Link href="/account" className="current"><Icon type="user"/><span>Account</span></Link>
    </nav>
  </>
}
