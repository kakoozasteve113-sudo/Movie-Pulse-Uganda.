import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase'
import { PLANS } from '@/lib/access'
import PayForm from '@/components/PayForm'
export const metadata = { title: 'Subscribe', robots: { index: false } }
export default async function Subscribe({ searchParams }) {
  const plan = searchParams.plan, p = PLANS[plan]
  if (!p) redirect('/#plans')
  const { data: { user } } = await supabaseServer().auth.getUser()
  if (!user) redirect('/login?next=' + encodeURIComponent('/subscribe?plan=' + plan))
  return (<div className="stack"><h1>{p.name} plan: UGX {p.price.toLocaleString()}</h1>
    <p className="muted">{p.note}. Choose your network and enter your mobile money number. You will get a prompt on your phone to approve.</p>
    <PayForm plan={plan} price={p.price} /></div>)
}
