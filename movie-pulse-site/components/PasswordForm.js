'use client'
import { useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase-browser'
export default function PasswordForm({ title }) {
  const [msg, setMsg] = useState('')
  async function submit(e) {
    e.preventDefault()
    const { error } = await supabaseBrowser().auth.updateUser({ password: new FormData(e.target).get('password') })
    setMsg(error ? error.message : 'Password updated.')
    if (!error) e.target.reset()
  }
  return (<form className="stack" onSubmit={submit}><h2>{title}</h2>
    <input name="password" type="password" minLength={6} placeholder="New password" required />
    <button className="btn">Save password</button><p className="muted">{msg}</p></form>)
}
