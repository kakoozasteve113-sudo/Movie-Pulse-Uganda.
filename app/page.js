import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase'
import { homeData } from '@/lib/rows'
import { grad, SITE } from '@/lib/util'
import Row from '@/components/Row'
import Plans from '@/components/Plans'
export default async function Home() {
  const db = supabaseServer(), { data: { user } } = await db.auth.getUser()
  const d = await homeData(db, user), h = d.hero
  const ld = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Movie Pulse Uganda', url: SITE,
    potentialAction: { '@type': 'SearchAction', target: `${SITE}/browse?q={q}`, 'query-input': 'required name=q' } }
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    {h && <section className="hero" style={{ background: h.poster_url ? `linear-gradient(transparent,#0c0a24),url(${h.poster_url}) center/cover` : grad(h.title) }}>
      <div><h1>{h.title}</h1><p className="muted">{h.genre}, {h.year}, {h.language}</p>
        <p className="sum">{h.summary}</p><Link className="btn play" href={`/movies/${h.slug}`}>Play</Link></div></section>}
    <Row title="Continue watching" movies={d.keep} rmap={d.rmap} progress={d.progress} />
    <Row title="Trending now" movies={d.trending} rmap={d.rmap} />
    <Row title="Recently added" movies={d.recent} rmap={d.rmap} href="/browse" />
    <Row title="Most watched" movies={d.mostWatched} rmap={d.rmap} />
    <Row title="Recommended for you" movies={d.recommended} rmap={d.rmap} />
    <section><h2>Popular categories</h2><div className="cats">{['Action', 'Comedy', 'Drama', 'Horror'].map((g) => (
      <Link key={g} className="cat" href={`/browse?genre=${g}`} style={{ background: grad(g) }}>{g}</Link>))}</div></section>
    <Row title="Ugandan movies" movies={d.ug} rmap={d.rmap} href="/browse?origin=Ugandan" />
    <Row title="International movies" movies={d.intl} rmap={d.rmap} href="/browse?origin=International" />
    <Row title="Recently watched" movies={d.history} rmap={d.rmap} />
    {!d.recent.length && <p className="muted">No movies yet. Add some in the admin dashboard.</p>}
    <Plans /></>)
}
