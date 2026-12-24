import { SITE } from '@/lib/util'

export default function robots() {
  return {
    rules: [{
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/login', '/favorites', '/auth/', '/account', '/subscribe', '/request', '/api/'],
    }],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  }
}
