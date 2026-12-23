'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabaseBrowser } from '@/lib/supabase-browser'
export default function StarRating({ movieId, userId, mine, avg, votes }) {
  const [my, setMy] = useState(mine), router = useRouter()
  async function rate(n) {
    if (!userId) return router.push('/login')
    const { error } = await supabaseBrowser().from('ratings').upsert({ user_id: userId, movie_id: movieId, stars: n })
    if (!error) { setMy(n); router.refresh() }
  }
  return (<div className="stars"><span>{[1, 2, 3, 4, 5].map((n) => (
    <button key={n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => rate(n)} className={n <= my ? 'on' : ''}>★</button>))}</span>
    <span className="muted">{votes ? `${avg} / 5 from ${votes} rating${votes > 1 ? 's' : ''}` : 'No ratings yet'}{my ? `. You rated ${my}.` : '. Tap a star to rate.'}</span></div>)
}
