import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { supabaseServer } from '@/lib/supabase'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { isSubscribed } from '@/lib/access'
import AccountMobile from '@/components/AccountMobile'
import PasswordForm from '@/components/PasswordForm'
export const metadata = { title: 'My account', robots: { index: false } }

async function saveProfile(f) {
  'use server'
  const db = supabaseServer(), { data: { user } } = await db.auth.getUser()
  if (!user) redirect('/login')
  const row = { user_id: user.id, display_name: String(f.get('name') || '').slice(0, 60) }
  const file = f.get('avatar')
  if (file && file.size > 0 && file.size < 2e6 && ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    const admin = supabaseAdmin(), path = `${user.id}/${Date.now()}.${file.type.split('/')[1].replace('jpeg', 'jpg')}`
    const { error } = await admin.storage.from('avatars').upload(path, file, { contentType: file.type, upsert: true })
    if (!error) row.avatar_url = admin.storage.from('avatars').getPublicUrl(path).data.publicUrl
  }
  await db.from('profiles').upsert(row)
  revalidatePath('/account')
}

export default async function Account() {
  const db = supabaseServer(), { data: { user } } = await db.auth.getUser()
  if (!user) redirect('/login?next=/account')
  const [{ data: p }, { data: sub }, active] = await Promise.all([
    db.from('profiles').select('display_name,avatar_url').eq('user_id', user.id).maybeSingle(),
    db.from('subscriptions').select('plan,expires_at').eq('user_id', user.id).maybeSingle(),
    isSubscribed(db, user.id)
  ])
  const plan = sub && active ? `${sub.plan} Membership` : active ? 'Premium' : 'Free'
  return <div className="acct-page">
    <AccountMobile name={p?.display_name || user.user_metadata?.full_name || user.email?.split('@')[0]} email={user.email || ''} avatar={p?.avatar_url || user.user_metadata?.avatar_url || ''} plan={plan} isActive={!!active} />
    <details className="acct-edit"><summary>Edit profile &amp; password</summary>
      <form className="stack" action={saveProfile}>
        <label>Name<input name="name" defaultValue={p?.display_name || ''} placeholder="Your display name" maxLength={60} /></label>
        <label>Profile picture<input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" /></label>
        <p className="muted">Profile photo must be JPG, PNG or WebP and under 2 MB.</p>
        <button className="btn">Save profile</button>
      </form>
      <PasswordForm title="Change password" />
    </details>
  </div>
}
