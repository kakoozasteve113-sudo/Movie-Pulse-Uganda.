import { isAdminUser } from '@/lib/admin'
export const PLANS = {
  daily: { name: 'Daily', price: 600, days: 1, note: 'Watch for 24 hours' },
  weekly: { name: 'Weekly', price: 4000, days: 7, note: 'Watch for 7 days' },
  monthly: { name: 'Monthly', price: 15000, days: 30, note: 'Watch for 30 days' },
  yearly: { name: 'Yearly', price: 180000, days: 365, note: 'Best value: a full year' },
}
export const PREVIEW_SECONDS = 300
export const DAILY_DOWNLOADS = 3
export async function isSubscribed(db, userId) {
  if (!userId) return false
  const { data: { user } } = await db.auth.getUser()
  if (isAdminUser(user)) return true
  const { data } = await db.from('subscriptions').select('expires_at').eq('user_id', userId).maybeSingle()
  return !!data && new Date(data.expires_at) > new Date()
}
