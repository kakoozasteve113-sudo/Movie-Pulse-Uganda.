import Link from 'next/link'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { supabaseServer } from '@/lib/supabase'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { isSubscribed } from '@/lib/access'
import { byIds } from '@/lib/rows'
import MovieCard from '@/components/MovieCard'
import PasswordForm from '@/components/PasswordForm'
export const metadata = { title: 'My account', robots: { index: false } }
async function save(f) {
  'use server'
  const db = supabaseServer(), { data: { user } } = await db.auth.getUser()
  if (!user) redirect('/login')
  const row = { user_id: user.id, display_name: String(f.get('name') || '').slice(0, 60) }
  const file = f.get('avatar')
  if (file && file.size > 0 && file.size < 2e6 && ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    const admin = supabaseAdmin(), path = `${user.id}/${Date.now()}.${file.type.split('/')[1].replace('jpeg', 'jpg')}`
    await admin.storage.from('avatars').upload(path, file, { contentType: file.type })
    row.avatar_url = admin.storage.from('avatars').getPublicUrl(path).data.publicUrl
  }
  await db.from('profiles').upsert(row)
  revalidatePath('/account')
}
export default async function Account() {
  const db = supabaseServer(), { data: { user } } = await db.auth.getUser()
  if (!user) redirect('/login?next=/account')
  const [{ data: p }, { data: sub }, { data: wp }, active] = await Promise.all([
    db.from('profiles').select('*').eq('user_id', user.id).maybeSingle(),
    db.from('subscriptions').select('*').eq('user_id', user.id).maybeSingle(),
    db.from('watch_progress').select('movie_id').eq('user_id', user.id).order('updated_at', { ascending: false }).limit(12),
    isSubscribed(db, user.id)])
  const history = await byIds(db, (wp || []).map((w) => w.movie_id))
  const status = sub && active ? `${sub.plan} plan, active until ${new Date(sub.expires_at).toLocaleDateString()}` : active ? 'Admin access' : sub ? 'Your plan has expired' : 'Free account'
  return (<><h1 style={{ margin: '20px 0' }}>My account</h1>
    <form className="stack" action={save}>
      {p?.avatar_url ? <img className="avatar" src={p.avatar_url} alt="Your profile picture" /> : <div className="avatar" />}
      <input name="name" defaultValue={p?.display_name || ''} placeholder="Your name" />
      <input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" />
      <p className="muted">{user.email}</p><button className="btn">Save profile</button></form>
    <div className="plan" style={{ maxWidth: 520 }}><h3>Membership</h3><b style={{ fontSize: 22 }}>{status}</b>
      {!active && <Link className="btn" href="/#plans">See plans</Link>}</div>
    <p style={{ marginTop: 20 }}><Link href="/favorites" style={{ color: 'var(--teal)', fontWeight: 700 }}>My watchlist</Link></p>
    {history.length > 0 && <><h2>Watch history</h2><div className="grid">{history.map((m) => <MovieCard key={m.id} m={m} />)}</div></>}
    <PasswordForm title="Change password" /></>)
}
