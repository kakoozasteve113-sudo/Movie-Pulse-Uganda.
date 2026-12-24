import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { isSubscribed, DAILY_DOWNLOADS } from '@/lib/access'
import { grad, SITE } from '@/lib/util'
import MovieCard from '@/components/MovieCard'
import FavoriteButton from '@/components/FavoriteButton'
import VideoPlayer from '@/components/VideoPlayer'
import StarRating from '@/components/StarRating'
import ShareButton from '@/components/ShareButton'
const get = (db, slug) => db.from('movies').select('*').eq('slug', slug).maybeSingle()
export async function generateMetadata({ params }) {
  const { data: m } = await get(supabaseServer(), params.slug)
  if (!m) return {}
  return { title: `${m.title} (${m.year})`, description: m.summary, alternates: { canonical: `/movies/${m.slug}` },
    openGraph: { title: m.title, description: m.summary, images: m.poster_url ? [m.poster_url] : [] } }
}
export default async function Movie({ params, searchParams }) {
  const db = supabaseServer()
  const { data: m } = await get(db, params.slug)
  if (!m) notFound()
  const { data: { user } } = await db.auth.getUser()
  const { data: fav } = user ? await db.from('favorites').select('movie_id').match({ user_id: user.id, movie_id: m.id }).maybeSingle() : { data: null }
  const { data: similar } = await db.from('movies').select('*').eq('genre', m.genre).neq('id', m.id).limit(4)
  const subscribed = await isSubscribed(db, user?.id)
  const { data: rs } = await db.from('ratings').select('stars,user_id').eq('movie_id', m.id)
  const votes = rs?.length || 0, avg = votes ? (rs.reduce((a, r) => a + r.stars, 0) / votes).toFixed(1) : null
  const mine = rs?.find((r) => r.user_id === user?.id)?.stars || 0
  const { data: wp } = user ? await db.from('watch_progress').select('position,duration').match({ user_id: user.id, movie_id: m.id }).maybeSingle() : { data: null }
  const start = wp && wp.duration && wp.position < wp.duration * 0.95 ? wp.position : 0
  let src = m.preview_url, left = DAILY_DOWNLOADS
  if (subscribed) {
    const admin = supabaseAdmin()
    const { data: vid } = await admin.from('movie_videos').select('file_path').eq('movie_id', m.id).maybeSingle()
    if (vid) src = vid.file_path.startsWith('http') ? vid.file_path : (await admin.storage.from('movies').createSignedUrl(vid.file_path, 4 * 3600)).data?.signedUrl || src
    const { data: recent } = await admin.from('downloads').select('movie_id').eq('user_id', user.id).gte('created_at', new Date(Date.now() - 86400000).toISOString())
    left = Math.max(0, DAILY_DOWNLOADS - new Set((recent || []).map((r) => r.movie_id)).size)
  }
  const ld = { '@context': 'https://schema.org', '@type': 'Movie', name: m.title, description: m.summary, genre: m.genre,
    dateCreated: String(m.year), url: `${SITE}/movies/${m.slug}`, image: m.poster_url || undefined,
    actor: (m.cast_list || []).map((n) => ({ '@type': 'Person', name: n })) }
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Link href="/" className="muted">Back to movies</Link>
    <div style={{ marginTop: 12 }}><VideoPlayer src={src} full={subscribed} title={m.title} movieId={m.id} userId={user?.id} startAt={start} subtitle={m.subtitle_url} /></div>
    {!subscribed && <p className="muted">Free preview: first 5 minutes. <Link href="/#plans" style={{ color: 'var(--teal)' }}>Subscribe</Link> to watch in full and download.</p>}
    <article className="info">
      <div className="poster" style={{ background: m.poster_url ? `url(${m.poster_url}) center/cover` : grad(m.title) }}>{m.poster_url ? '' : m.title}</div>
      <div><h1>{m.title}</h1><p className="muted">{m.year}, {m.genre}, {m.language}, {m.runtime} min, {m.vj}</p>
        <StarRating movieId={m.id} userId={user?.id} mine={mine} avg={avg} votes={votes} />
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <FavoriteButton movieId={m.id} userId={user?.id} initial={!!fav} />
          <ShareButton title={m.title} />
          {subscribed
            ? <><a className="btn play" href={`/api/download/${m.id}`}>Download</a><span className="muted">{left} of {DAILY_DOWNLOADS} downloads left today</span></>
            : <Link className="btn play" href="/#plans">Subscribe to download</Link>}</div>
        {searchParams.dl === 'limit' && <p style={{ color: 'var(--orange)' }}>You have used your {DAILY_DOWNLOADS} downloads for today. Try again tomorrow.</p>}
        <h2 style={{ marginTop: 20 }}>Summary</h2><p>{m.summary}</p>
        <h2>Cast</h2><ul className="chips">{(m.cast_list || []).map((c) => <li key={c}>{c}</li>)}</ul>
        {m.trailer_url?.startsWith('https://') && <><h2 style={{ marginTop: 20 }}>Trailer</h2><div className="video"><iframe src={m.trailer_url} style={{ width: '100%', height: '100%', border: 0 }} allowFullScreen title={`${m.title} trailer`} /></div></>}</div></article>
    {similar?.length > 0 && <><h2>Similar movies</h2><div className="grid">{similar.map((s) => <MovieCard key={s.id} m={s} />)}</div></>}</>)
}
