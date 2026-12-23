import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { isSubscribed, DAILY_DOWNLOADS } from '@/lib/access'
export async function GET(req, { params }) {
  const db = supabaseServer(), go = (p) => NextResponse.redirect(new URL(p, req.url))
  const { data: { user } } = await db.auth.getUser()
  if (!user) return go('/login')
  if (!(await isSubscribed(db, user.id))) return go('/#plans')
  const admin = supabaseAdmin()
  const { data: movie } = await admin.from('movies').select('slug').eq('id', params.id).maybeSingle()
  const { data: vid } = await admin.from('movie_videos').select('file_path').eq('movie_id', params.id).maybeSingle()
  if (!movie || !vid) return go('/')
  const since = new Date(Date.now() - 86400000).toISOString()
  const { data: recent } = await admin.from('downloads').select('movie_id').eq('user_id', user.id).gte('created_at', since)
  const ids = new Set((recent || []).map((r) => r.movie_id))
  if (!ids.has(params.id)) {
    if (ids.size >= DAILY_DOWNLOADS) return go(`/movies/${movie.slug}?dl=limit`)
    await admin.from('downloads').insert({ user_id: user.id, movie_id: params.id })
  }
  if (vid.file_path.startsWith('http')) return NextResponse.redirect(vid.file_path)
  const { data: s } = await admin.storage.from('movies').createSignedUrl(vid.file_path, 600, { download: true })
  return s ? NextResponse.redirect(s.signedUrl) : go(`/movies/${movie.slug}`)
}
