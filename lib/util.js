export const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const grad = (t) => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 360
  return `linear-gradient(160deg,hsl(${h} 70% 30%),hsl(${(h + 50) % 360} 80% 50%))` }
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://movie-pulse-uganda-j85f.vercel.app').replace(/\/$/, '')
export const WHATSAPP = '256742632575'
export const WHATSAPP_SHOWN = '0742 632 575'
