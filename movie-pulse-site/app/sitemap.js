import { createClient } from '@supabase/supabase-js'
import { SITE } from '@/lib/util'
export const revalidate = 3600
export default async function sitemap() {
  const base = [{ url: SITE, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE}/browse`, changeFrequency: 'daily', priority: 0.9 }]
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return base
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  const { data, error } = await db.from('movies').select('slug,created_at').not('slug', 'is', null)
  if (error || !data) return base
  return [...base, ...data.filter((m) => m.slug).map((m) => ({
    url: `${SITE}/movies/${encodeURIComponent(m.slug)}`,
    ...(m.created_at ? { lastModified: new Date(m.created_at) } : {}), priority: 0.8
  }))]
}
