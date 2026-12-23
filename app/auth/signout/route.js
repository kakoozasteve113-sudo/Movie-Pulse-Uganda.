import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'
export async function GET(req) { await supabaseServer().auth.signOut(); return NextResponse.redirect(new URL('/', req.url)) }
