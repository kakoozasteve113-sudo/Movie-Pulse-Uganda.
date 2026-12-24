'use client'
import { useState } from 'react'
export default function ShareButton({ title }) {
  const [message, setMessage] = useState('')
  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title, text: `Watch ${title} on Movie Pulse Uganda`, url })
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); setMessage('Link copied') }
      else { window.prompt('Copy this movie link:', url) }
    } catch (e) { if (e?.name !== 'AbortError') setMessage('Unable to share. Copy the page link from your browser.') }
  }
  return <span><button type="button" className="btn share-btn" onClick={share}>↗ Share movie</button>{message && <small className="share-note" role="status">{message}</small>}</span>
}
