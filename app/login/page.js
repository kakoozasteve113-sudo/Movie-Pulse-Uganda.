'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabaseBrowser } from '@/lib/supabase-browser'
export default function Login() {
  const [mode, setMode] = useState('in'), [msg, setMsg] = useState(''), router = useRouter()
  async function submit(e) {
    e.preventDefault()
    const f = new FormData(e.target), cred = { email: f.get('email'), password: f.get('password') }, db = supabaseBrowser()
    const { data, error } = mode === 'in' ? await db.auth.signInWithPassword(cred) : await db.auth.signUp(cred)
    if (error) return setMsg(error.message)
    if (mode === 'up' && !data.session) return setMsg('Check your email to confirm your account, then log in.')
    const n = new URLSearchParams(location.search).get('next')
    router.push(n && n.startsWith('/') && !n.startsWith('//') ? n : '/'); router.refresh()
  }
  return (<form className="stack" onSubmit={submit}>
    <h1>{mode === 'in' ? 'Log in' : 'Create account'}</h1>
    <input name="email" type="email" placeholder="Email address" required />
    <input name="password" type="password" placeholder="Password" minLength={6} required />
    <button className="btn">{mode === 'in' ? 'Log in' : 'Sign up'}</button>
    <p className="muted">{msg}</p>
    <a href="/forgot-password">Forgot password?</a>
    <a href="#" onClick={(e) => { e.preventDefault(); setMode(mode === 'in' ? 'up' : 'in') }}>
      {mode === 'in' ? 'No account yet? Sign up' : 'Have an account? Log in'}</a></form>)
}
