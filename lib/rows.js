export async function byIds(db, ids) {
  const list = [...new Set(ids)].filter(Boolean)
  if (!list.length) return []
  const { data } = await db.from('movies').select('*').in('id', list)
  return list.map((id) => (data || []).find((m) => m.id === id)).filter(Boolean)
}
export async function homeData(db, user) {
  const stat = (days) => db.rpc('movie_stats', { days })
  const [recent, feat, trend, most, ug, intl, rs] = await Promise.all([
    db.from('movies').select('*').order('created_at', { ascending: false }).limit(12),
    db.from('movies').select('*').eq('featured', true).limit(1),
    stat(7), stat(36500),
    db.from('movies').select('*').eq('origin', 'Ugandan').order('created_at', { ascending: false }).limit(12),
    db.from('movies').select('*').eq('origin', 'International').order('created_at', { ascending: false }).limit(12),
    db.from('movie_ratings').select('*')])
  const top = (r) => (r.data || []).slice(0, 12).map((x) => x.movie_id)
  const [trending, mostWatched] = await Promise.all([byIds(db, top(trend)), byIds(db, top(most))])
  const out = { hero: feat.data?.[0] || recent.data?.[0], recent: recent.data || [], trending, mostWatched,
    ug: ug.data || [], intl: intl.data || [], rmap: Object.fromEntries((rs.data || []).map((r) => [r.movie_id, r])),
    keep: [], history: [], recommended: [], progress: {} }
  if (user) {
    const { data: wp } = await db.from('watch_progress').select('*').eq('user_id', user.id).order('updated_at', { ascending: false }).limit(20)
    const movies = await byIds(db, (wp || []).map((w) => w.movie_id))
    const pr = Object.fromEntries((wp || []).map((w) => [w.movie_id, w.duration ? w.position / w.duration : 0]))
    out.history = movies
    out.keep = movies.filter((m) => pr[m.id] > 0.02 && pr[m.id] < 0.95)
    out.progress = Object.fromEntries(out.keep.map((m) => [m.id, pr[m.id]]))
    const count = {}
    movies.forEach((m) => { count[m.genre] = (count[m.genre] || 0) + 1 })
    const genres = Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, 2)
    if (genres.length) {
      const { data } = await db.from('movies').select('*').in('genre', genres).limit(24)
      const seen = new Set(movies.map((m) => m.id))
      out.recommended = (data || []).filter((m) => !seen.has(m.id)).slice(0, 12)
    }
  }
  return out
}
