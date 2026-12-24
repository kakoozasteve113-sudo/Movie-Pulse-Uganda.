import Link from 'next/link'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { supabaseServer } from '@/lib/supabase'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { isAdminUser } from '@/lib/admin'
import { PLANS } from '@/lib/access'
import { byIds } from '@/lib/rows'
import { slugify } from '@/lib/util'
export const metadata = { title: 'Admin', robots: { index: false } }
const size = (b) => (b >= 1073741824 ? (b / 1073741824).toFixed(2) + ' GB' : (b / 1048576).toFixed(1) + ' MB')
const list = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean)
async function guard() {
  const { data: { user } } = await supabaseServer().auth.getUser()
  if (!isAdminUser(user)) throw new Error('Not allowed')
}
async function saveMovie(f) {
  'use server'
  await guard()
  const admin = supabaseAdmin(), t = String(f.get('title')).trim(), id = String(f.get('id') || '')
  const row = { title: t, media_type: f.get('media_type') === 'series' ? 'series' : 'movie', year: +f.get('year') || null, genre: f.get('genre'), language: f.get('language') || 'English', origin: f.get('origin'),
    vj: f.get('vj'), runtime: +f.get('runtime') || null, summary: f.get('summary'), cast_list: list(f.get('cast')),
    preview_url: f.get('preview_url') || null, trailer_url: f.get('trailer_url') || null, subtitle_url: f.get('subtitle_url') || null, featured: f.get('featured') === 'on' }
  const poster = f.get('poster'), url = String(f.get('poster_url') || '').trim()
  if (url) row.poster_url = url
  if (poster && poster.size > 0 && poster.size < 4e6 && ['image/jpeg', 'image/png', 'image/webp'].includes(poster.type)) {
    const path = `${slugify(t)}-${Date.now()}.${poster.type.split('/')[1].replace('jpeg', 'jpg')}`
    await admin.storage.from('posters').upload(path, poster, { contentType: poster.type })
    row.poster_url = admin.storage.from('posters').getPublicUrl(path).data.publicUrl
  }
  let movieId = id
  if (id) { const { error } = await admin.from('movies').update(row).eq('id', id); if (error) throw new Error(error.message) }
  else { const { data, error } = await admin.from('movies').insert({ ...row, slug: slugify(t) }).select('id').single(); if (error) throw new Error(error.message); movieId = data.id }
  const path = String(f.get('file_path') || '').trim()
  if (path) await admin.from('movie_videos').upsert({ movie_id: movieId, file_path: path })
  revalidatePath('/'); redirect('/admin?tab=movies&saved=1')
}
async function deleteMovie(f) {
  'use server'
  await guard()
  await supabaseAdmin().from('movies').delete().eq('id', f.get('id'))
  revalidatePath('/'); redirect('/admin?tab=movies')
}
async function grant(f) {
  'use server'
  await guard()
  const p = PLANS[f.get('plan')], admin = supabaseAdmin(), uid = f.get('uid')
  if (!p) return
  const { data: s } = await admin.from('subscriptions').select('expires_at').eq('user_id', uid).maybeSingle()
  const base = s && new Date(s.expires_at) > new Date() ? new Date(s.expires_at) : new Date()
  await admin.from('subscriptions').upsert({ user_id: uid, plan: f.get('plan'), expires_at: new Date(base.getTime() + p.days * 864e5).toISOString() })
  revalidatePath('/admin')
}
async function revoke(f) {
  'use server'
  await guard()
  await supabaseAdmin().from('subscriptions').delete().eq('user_id', f.get('uid'))
  revalidatePath('/admin')
}
async function removeRequest(f) {
  'use server'
  await guard()
  await supabaseAdmin().from('requests').delete().eq('id', f.get('id'))
  revalidatePath('/admin')
}
export default async function Admin({ searchParams }) {
  const { data: { user } } = await supabaseServer().auth.getUser()
  if (!user) redirect('/login?next=/admin')
  if (!isAdminUser(user)) return <p className="muted" style={{ margin: 24 }}>This account is not an admin. Put your email in ADMIN_EMAILS.</p>
  const tab = searchParams.tab || 'overview', admin = supabaseAdmin()
  const tabs = [['overview', 'Overview'], ['movies', 'Movies'], ['add', searchParams.edit ? 'Edit movie' : 'Add movie'], ['users', 'Users'], ['requests', 'Requests']]
  let body = null
  if (tab === 'overview') {
    const cnt = async (t, fn) => { let q = admin.from(t).select('*', { count: 'exact', head: true }); if (fn) q = fn(q); return (await q).count || 0 }
    const day = new Date(Date.now() - 864e5).toISOString(), week = new Date(Date.now() - 7 * 864e5).toISOString()
    const [movies, subs, vDay, vWeek, dls, reqs, pays, users, most, usage] = await Promise.all([
      cnt('movies'), cnt('subscriptions', (q) => q.gt('expires_at', new Date().toISOString())),
      cnt('movie_views', (q) => q.gte('created_at', day)), cnt('movie_views', (q) => q.gte('created_at', week)),
      cnt('downloads', (q) => q.gte('created_at', day)), cnt('requests'),
      admin.from('payments').select('amount').eq('status', 'successful'), admin.auth.admin.listUsers({ perPage: 1000 }),
      admin.rpc('movie_stats', { days: 36500 }), admin.rpc('storage_usage')])
    const revenue = (pays.data || []).reduce((a, p) => a + p.amount, 0)
    const top = await byIds(admin, (most.data || []).slice(0, 8).map((r) => r.movie_id))
    const vmap = Object.fromEntries((most.data || []).map((r) => [r.movie_id, r.total]))
    body = (<><div className="plans">{[['Users', users.data?.users?.length || 0], ['Movies', movies], ['Active subscriptions', subs],
      ['Revenue (UGX)', revenue.toLocaleString()], ['Views, 24 hours', vDay], ['Views, 7 days', vWeek], ['Downloads, 24 hours', dls], ['Movie requests', reqs]]
      .map(([l, v]) => <div className="plan" key={l}><span className="muted">{l}</span><b>{v}</b></div>)}</div>
      <h2>Most watched</h2><div className="tbl">{top.length ? top.map((m) => <div key={m.id}><span>{m.title}</span><b>{vmap[m.id]} views</b></div>) : <p className="muted">No views yet.</p>}</div>
      <h2>Storage usage</h2><div className="tbl">{(usage.data || []).map((u) => <div key={u.bucket}><span>{u.bucket}</span><span>{u.files} files, <b>{size(+u.bytes)}</b></span></div>)}</div></>)
  } else if (tab === 'movies') {
    const { data: ms } = await admin.from('movies').select('*').order('created_at', { ascending: false })
    body = (<><Link className="btn" href="/admin?tab=add">Add a movie</Link>{searchParams.saved && <p style={{ color: 'var(--teal)' }}>Saved.</p>}
      <div className="tbl">{(ms || []).map((m) => (<div key={m.id}><span><b>{m.title}</b> <span className="muted">{m.year}, {m.genre}, {m.media_type || 'movie'}, {m.origin}</span></span>
        <form action={deleteMovie}><Link className="btn" href={`/admin?tab=add&edit=${m.id}`}>Edit</Link>
          <label className="muted"><input type="checkbox" required style={{ width: 'auto' }} /> sure</label>
          <input type="hidden" name="id" value={m.id} /><button className="btn danger">Delete</button></form></div>))}</div></>)
  } else if (tab === 'add') {
    const { data: ed } = searchParams.edit ? await admin.from('movies').select('*, movie_videos(file_path)').eq('id', searchParams.edit).maybeSingle() : { data: null }
    const fp = [].concat(ed?.movie_videos || [])[0]?.file_path || ''
    body = (<form className="stack" action={saveMovie}><h1>{ed ? 'Edit movie' : 'Add a movie'}</h1>
      <input type="hidden" name="id" defaultValue={ed?.id || ''} />
      <input name="title" defaultValue={ed?.title} placeholder="Title" required />
      <input name="year" type="number" defaultValue={ed?.year} placeholder="Release year" />
      <label>Content type<select name="media_type" defaultValue={ed?.media_type || 'movie'}><option value="movie">Movie</option><option value="series">Series</option></select></label>
      <label>Genre<select name="genre" defaultValue={ed?.genre || 'Action'}>{['Action','Comedy','Drama','Horror','Romance','Thriller','Animation','Science Fiction','Adventure','Documentary'].map((g) => <option key={g}>{g}</option>)}</select></label>
      <select name="origin" defaultValue={ed?.origin || 'Ugandan'}><option>Ugandan</option><option>International</option></select>
      <input name="language" defaultValue={ed?.language || 'English'} placeholder="Language" />
      <input name="vj" defaultValue={ed?.vj} placeholder="Vj name (optional)" /><input name="runtime" type="number" defaultValue={ed?.runtime} placeholder="Runtime in minutes" />
      <textarea name="summary" rows={4} defaultValue={ed?.summary} placeholder="Summary" />
      <input name="cast" defaultValue={(ed?.cast_list || []).join(', ')} placeholder="Cast, separated by commas" />
      <label className="muted">Poster image (under 4 MB)<input name="poster" type="file" accept="image/jpeg,image/png,image/webp" /></label>
      <input name="poster_url" defaultValue={ed?.poster_url} placeholder="...or a poster image link" />
      <input name="preview_url" defaultValue={ed?.preview_url} placeholder="Preview clip link (5 minutes or less)" />
      <input name="trailer_url" defaultValue={ed?.trailer_url} placeholder="Trailer embed link, e.g. https://www.youtube.com/embed/..." />
      <input name="subtitle_url" defaultValue={ed?.subtitle_url} placeholder="Subtitles file link (.vtt)" />
      <input name="file_path" defaultValue={fp} placeholder="Full movie: file path in the movies bucket, or a video link" />
      <label><input type="checkbox" name="featured" defaultChecked={ed?.featured} style={{ width: 'auto' }} /> Feature on homepage</label>
      <button className="btn">{ed ? 'Save changes' : 'Add movie'}</button></form>)
  } else if (tab === 'users') {
    const [{ data: ud }, { data: subs }] = await Promise.all([admin.auth.admin.listUsers({ perPage: 1000 }), admin.from('subscriptions').select('*')])
    const smap = Object.fromEntries((subs || []).map((s) => [s.user_id, s]))
    body = (<div className="tbl">{(ud?.users || []).map((u) => { const s = smap[u.id], on = s && new Date(s.expires_at) > new Date()
      return (<div key={u.id}><span><b>{u.email}</b><br /><span className="muted">{on ? `${s.plan}, until ${new Date(s.expires_at).toLocaleDateString()}` : 'No active plan'}</span></span>
        <form action={grant}><input type="hidden" name="uid" value={u.id} />
          <select name="plan">{Object.entries(PLANS).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}</select><button className="btn">Grant</button></form>
        {s && <form action={revoke}><input type="hidden" name="uid" value={u.id} /><button className="btn danger">Revoke</button></form>}</div>) })}</div>)
  } else {
    const { data: reqs } = await admin.from('requests').select('*').order('created_at', { ascending: false })
    body = (<><h2>Movie requests ({reqs?.length || 0})</h2><div style={{ display: 'grid', gap: 10, margin: '14px 0 40px', maxWidth: 520 }}>{(reqs || []).map((r) => (
      <form key={r.id} action={removeRequest} className="plan"><b style={{ fontSize: 20 }}>{r.title}</b>
        {r.note && <span>{r.note}</span>}<span className="muted">{r.email}, {new Date(r.created_at).toLocaleDateString()}</span>
        <input type="hidden" name="id" value={r.id} /><button className="btn">Done, remove</button></form>))}</div></>)
  }
  return (<><h1 style={{ margin: '20px 0 12px' }}>Admin dashboard</h1>
    <div className="pills">{tabs.map(([k, l]) => <Link key={k} href={`/admin?tab=${k}`} className={tab === k ? 'on' : ''}>{l}</Link>)}</div>{body}</>)
}
