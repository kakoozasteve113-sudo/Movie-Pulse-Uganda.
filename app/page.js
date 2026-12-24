import { supabaseServer } from '@/lib/supabase'
import HomeMobile from '@/components/HomeMobile'
import { SITE } from '@/lib/util'
export const metadata = { title: 'Movie Pulse Uganda | Movies & Series', description: 'Discover and watch movies and series on Movie Pulse Uganda.', openGraph: { title: 'Movie Pulse Uganda', description: 'Discover movies and series.', siteName: 'Movie Pulse Uganda', type: 'website' } }
export default async function Home(){
 let movies=[]
 try { const db=supabaseServer(); const {data}=await db.from('movies').select('*').order('created_at',{ascending:false}).limit(80); movies=data||[] } catch(e) { movies=[] }
 return <HomeMobile movies={movies} site={SITE}/>
}
