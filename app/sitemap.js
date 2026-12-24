import { createClient } from '@supabase/supabase-js'
import { SITE } from '@/lib/util'

export const revalidate = 3600

export default async function sitemap() {
  const base = [
    { url: SITE, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE}/browse`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE}/faq`, changeFrequency: 'monthly', priority: 0.4 },
  ]
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return base
  const db = createClient(url, key)
  const { data } = await db.from('movies').select('slug,created_at').order('created_at', { ascending: false })
  return [...base, ...(data || []).map((m) => ({
    url: `${SITE}/movies/${m.slug}`,
    lastModified: m.created_at ? new Date(m.created_at) : new Date(),
    changeFrequency: 'weekly',
    priority: 0.7,
  }))]
}
