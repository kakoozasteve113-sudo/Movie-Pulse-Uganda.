'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabaseBrowser } from '@/lib/supabase-browser'
export default function FavoriteButton({ movieId, userId, initial }) {
  const [on, setOn] = useState(initial), router = useRouter()
  async function toggle() {
    if (!userId) return router.push('/login')
    const db = supabaseBrowser()
    const { error } = on ? await db.from('favorites').delete().match({ user_id: userId, movie_id: movieId })
      : await db.from('favorites').insert({ user_id: userId, movie_id: movieId })
    if (!error) { setOn(!on); router.refresh() }
  }
  return <button className="btn" onClick={toggle}>{on ? 'In favorites' : '+ Save to favorites'}</button>
}
