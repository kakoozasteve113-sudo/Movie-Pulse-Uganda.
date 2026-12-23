export const isAdminUser = (u) => !!u?.email && !!u.email_confirmed_at &&
  (process.env.ADMIN_EMAILS || '').toLowerCase().split(',').map((s) => s.trim()).includes(u.email.toLowerCase())
