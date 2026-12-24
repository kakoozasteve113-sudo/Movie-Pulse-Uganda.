import Link from 'next/link'
import { grad } from '@/lib/util'
export default function MovieCard({ m, rating }) {
  const bg = m.poster_url ? `url(${m.poster_url}) center/cover` : grad(m.title)
  return (<Link className="card" href={`/movies/${m.slug}`}>
    <div className="poster" style={{ background: bg }}>{m.poster_url ? '' : m.title}</div>
    <h3>{m.title}</h3><p className="muted">{m.year}, {m.genre}{rating ? `, ★ ${rating.avg}` : ''}</p></Link>)
}
