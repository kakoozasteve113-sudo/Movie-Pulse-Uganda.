'use client'
import { useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase-browser'
export default function Forgot() {
  const [msg, setMsg] = useState('')
  async function submit(e) {
    e.preventDefault()
    const { error } = await supabaseBrowser().auth.resetPasswordForEmail(new FormData(e.target).get('email'), { redirectTo: `${location.origin}/reset-password` })
    setMsg(error ? error.message : 'Check your email for a reset link.')
  }
  return (<form className="stack" onSubmit={submit}><h1>Forgot password</h1>
    <input name="email" type="email" placeholder="Email address" required /><button className="btn">Send reset link</button><p className="muted">{msg}</p></form>)
}
