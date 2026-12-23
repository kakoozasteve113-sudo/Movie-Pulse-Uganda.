import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'
export async function GET(req) {
  const ref = new URL(req.url).searchParams.get('ref')
  const { data } = await supabaseServer().from('payments').select('status').eq('tx_ref', ref).maybeSingle()
  return NextResponse.json({ status: data?.status || 'unknown' })
}
