import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase'
export const metadata = { title: 'Request a movie', robots: { index: false } }
async function send(f) {
  'use server'
  const db = supabaseServer()
  const { data: { user } } = await db.auth.getUser()
  if (!user) redirect('/login?next=/request')
  const title = String(f.get('title') || '').trim().slice(0, 150)
  if (!title) redirect('/request')
  await db.from('requests').insert({ user_id: user.id, email: user.email, title, note: String(f.get('note') || '').slice(0, 500) })
  redirect('/request?sent=1')
}
export default async function Request({ searchParams }) {
  const { data: { user } } = await supabaseServer().auth.getUser()
  if (!user) redirect('/login?next=/request')
  return (<form className="stack" action={send}><h1>Request a movie</h1>
    <p className="muted">Can’t find a movie? Tell us and we will try to add it.</p>
    {searchParams.sent && <p style={{ color: 'var(--teal)' }}>Thanks! We received your request.</p>}
    <input name="title" placeholder="Movie or series name" required maxLength={150} />
    <textarea name="note" rows={3} placeholder="Year, Vj name, language (optional)" />
    <button className="btn">Send request</button></form>)
}
