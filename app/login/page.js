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
  return (<section className="auth-card">
    <h1>Welcome to Movie Pulse Uganda</h1>
    <div className="auth-tabs" role="tablist" aria-label="Account access">
      <button type="button" role="tab" aria-selected={mode === 'in'} className={mode === 'in' ? 'active' : ''} onClick={() => {setMode('in');setMsg('')}}>Sign In</button>
      <button type="button" role="tab" aria-selected={mode === 'up'} className={mode === 'up' ? 'active' : ''} onClick={() => {setMode('up');setMsg('')}}>Create Account</button>
    </div>
    <form className="stack" onSubmit={submit}>
    <input name="email" type="email" placeholder="Email address" required />
    <input name="password" type="password" placeholder="Password" minLength={6} required />
    <button className="btn">{mode === 'in' ? 'Sign In' : 'Create Account'}</button>
    <p className="muted">{msg}</p>
    <a href="/forgot-password">Forgot password?</a>
    <a href="#" onClick={(e) => { e.preventDefault(); setMode(mode === 'in' ? 'up' : 'in') }}>
      {mode === 'in' ? 'New to Movie Pulse? Create an account' : 'Already registered? Sign in'}</a></form></section>)
}
