import { SITE } from '@/lib/util'
export const revalidate = 3600

export default async function sitemap() {
  // Always return the main page URL so the build succeeds even before
  // Supabase environment variables are configured or the movies table exists.
  const base = [{ url: SITE, changeFrequency: 'daily', priority: 1 }]
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return base

  try {
    const { createClient } = await import('@supabase/supabase-js')
    const db = createClient(url, key)
    const { data, error } = await db.from('movies').select('slug,created_at').eq('published', true)
    if (error || !Array.isArray(data)) return base
    return [...base, ...data.filter((m) => m?.slug).map((m) => ({
      url: `${SITE}/movies/${m.slug}`,
      ...(m.created_at ? { lastModified: m.created_at } : {}),
      priority: 0.8,
    }))]
  } catch (err) {
    console.error('Sitemap movie lookup skipped:', err?.message || err)
    return base
  }
}
