import { supabaseServer } from '@/lib/supabase'
import MovieCard from '@/components/MovieCard'
export const metadata = { title: 'Browse movies' }
export default async function Browse({ searchParams }) {
  const q = String(searchParams.q || '').replace(/[,()%*\\]/g, ' ').trim()
  const { genre = '', year = '', language = '', origin = '', type = '', vj = '' } = searchParams
  const db = supabaseServer()
  let query = db.from('movies').select('*').order('created_at', { ascending: false })
  if (q) query = query.or(`title.ilike.%${q}%,cast_text.ilike.%${q}%`)
  if (genre) query = query.eq('genre', genre)
  if (year) query = query.eq('year', +year)
  if (language) query = query.eq('language', language)
  if (origin) query = query.eq('origin', origin)
  if (type) query = query.eq('media_type', type)
  if (vj === 'translated') query = query.not('vj', 'is', null)
  const [{ data: movies }, { data: facets }, { data: rs }] = await Promise.all([query, db.from('movies').select('year,language'), db.from('movie_ratings').select('*')])
  const rmap = Object.fromEntries((rs || []).map((r) => [r.movie_id, r]))
  const years = [...new Set((facets || []).map((f) => f.year).filter(Boolean))].sort((a, b) => b - a)
  const langs = [...new Set((facets || []).map((f) => f.language).filter(Boolean))].sort()
  const sel = (name, val, label, opts) => (<select name={name} defaultValue={val} aria-label={label}><option value="">{label}</option>{opts.map((o) => <option key={o}>{o}</option>)}</select>)
  return (<><form className="filters" action="/browse">
    <input name="q" defaultValue={q} placeholder="Title or actor" aria-label="Title or actor" />
    {sel('genre', genre, 'All genres', ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Thriller', 'Animation'])}
    {sel('year', year, 'Any year', years)}{sel('language', language, 'Any language', langs)}
    {sel('origin', origin, 'Ugandan and international', ['Ugandan', 'International'])}
    <button className="btn">Search</button></form>
    <h2>{movies?.length || 0} movie{movies?.length === 1 ? '' : 's'} found</h2>
    {movies?.length ? <div className="grid">{movies.map((m) => <MovieCard key={m.id} m={m} rating={rmap[m.id]} />)}</div> : <p className="muted">No movies match. Try fewer filters.</p>}</>)
}
