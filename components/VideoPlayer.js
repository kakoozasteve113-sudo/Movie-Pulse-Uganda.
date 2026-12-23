'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { supabaseBrowser } from '@/lib/supabase-browser'
const LIMIT = 300 // free preview stops at 5 minutes
export default function VideoPlayer({ src, full, title, movieId, userId, startAt = 0, subtitle }) {
  const ref = useRef(null), last = useRef(0), logged = useRef(false)
  const [locked, setLocked] = useState(false), [playing, setPlaying] = useState(false)
  if (locked || !src) return (<div className="video lock"><div>
    <h3>{locked ? 'Your free preview has ended' : 'No preview available yet'}</h3>
    <p>Watch full video after subscription.</p>
    <Link className="btn play" href="/#plans">Subscribe now</Link></div></div>)
  const save = () => {
    const v = ref.current
    if (!full || !userId || !v || !v.duration) return
    supabaseBrowser().from('watch_progress').upsert({ user_id: userId, movie_id: movieId, position: Math.floor(v.currentTime),
      duration: Math.floor(v.duration), updated_at: new Date().toISOString() }).then(() => {})
  }
  const toggle = () => { const v = ref.current; v.paused ? v.play() : v.pause() }
  return (<div className="player">
    <video ref={ref} className="video" src={src} title={title} controls={full} playsInline controlsList="nodownload"
      crossOrigin={subtitle ? 'anonymous' : undefined} onContextMenu={(e) => e.preventDefault()}
      onLoadedMetadata={(e) => { if (full && startAt) e.currentTarget.currentTime = startAt }}
      onPlay={() => { setPlaying(true)
        if (!logged.current) { logged.current = true; supabaseBrowser().from('movie_views').insert({ movie_id: movieId, user_id: userId || null }).then(() => {}) } }}
      onPause={() => { setPlaying(false); save() }} onEnded={save}
      onTimeUpdate={(e) => { const v = e.currentTarget
        if (!full && v.currentTime >= LIMIT) { v.pause(); if (document.fullscreenElement) document.exitFullscreen(); setLocked(true) }
        if (full && Date.now() - last.current > 15000) { last.current = Date.now(); save() } }}
      onSeeking={(e) => { const v = e.currentTarget; if (!full && v.currentTime > LIMIT) v.currentTime = LIMIT }}>
      {subtitle && <track kind="subtitles" src={subtitle} srcLang="en" label="Subtitles" />}</video>
    {!full && <button className="tap" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '' : '\u25B6'}</button>}</div>)
}
