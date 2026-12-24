import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase'
import MovieCard from '@/components/MovieCard'
export const metadata = { title: 'My favorites', robots: { index: false } }
export default async function Favorites() {
  const db = supabaseServer()
  const { data: { user } } = await db.auth.getUser()
  if (!user) redirect('/login')
  const { data = [] } = await db.from('favorites').select('movies(*)').eq('user_id', user.id)
  const movies = data.map((r) => r.movies).filter(Boolean)
  return (<><h1 style={{ margin: '20px 0' }}>My favorites</h1>
    {movies.length ? <div className="grid">{movies.map((m) => <MovieCard key={m.id} m={m} />)}</div> : <p className="muted">No favorites yet. Open a movie and tap Save to favorites.</p>}</>)
}
