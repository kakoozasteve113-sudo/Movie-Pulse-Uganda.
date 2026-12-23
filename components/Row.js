import Link from 'next/link'
import MovieCard from '@/components/MovieCard'
export default function Row({ title, movies, rmap, progress, href }) {
  if (!movies?.length) return null
  return (<section><div className="rowhead"><h2>{title}</h2>{href && <Link href={href}>See all</Link>}</div>
    <div className="row">{movies.map((m) => (<div className="rcard" key={m.id}>
      <MovieCard m={m} rating={rmap?.[m.id]} />
      {progress?.[m.id] > 0 && <div className="pg"><i style={{ width: `${Math.round(progress[m.id] * 100)}%` }} /></div>}</div>))}</div></section>)
}
