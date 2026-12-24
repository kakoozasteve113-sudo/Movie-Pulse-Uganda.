
import './globals.css'
import Link from 'next/link'
import { SITE, WHATSAPP, WHATSAPP_SHOWN } from '@/lib/util'
import { supabaseServer } from '@/lib/supabase'
import { isAdminUser } from '@/lib/admin'

export const metadata = {
  metadataBase: new URL(SITE),

  title: {
    default: 'Movie Pulse Uganda – Stream movies online',
    template: '%s | Movie Pulse Uganda',
  },

  description:
    'Stream action, comedy, drama and horror movies with Movie Pulse Uganda.',

  openGraph: {
    siteName: 'Movie Pulse Uganda',
    type: 'website',
  },

  verification: {
    google: 'kLTCHtf8PcEVVtUNT0TBCyNl5XzFHxUYsw72G3SvfkU',
  },
}

export default async function Layout({ children }) {
  const {
    data: { user },
  } = await supabaseServer().auth.getUser()

  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    'Hello Movie Pulse Uganda, '
  )}`

  return (
    <html lang="en">
      <body>
        {process.env.DEMO_MODE === 'true' && (
          <div className="demo">
            Demo mode: payments are simulated and no money is taken.
          </div>
        )}

        <header>
          <div className="bar">
            <Link className="logo" href="/">
              MOVIE PULSE
              <small>UGANDA</small>
            </Link>

            <form action="/browse">
              <input
                name="q"
                type="search"
                placeholder="Search movies"
                aria-label="Search movies"
              />
            </form>

            <nav>
              <Link href="/#plans">Plans</Link>
              <Link href="/request">Request</Link>
              <Link href="/favorites">Favorites</Link>
              <Link href="/account">Account</Link>

              {isAdminUser(user) && <Link href="/admin">Admin</Link>}

              {user ? (
                <Link href="/auth/signout" prefetch={false}>
                  Sign out
                </Link>
              ) : (
                <Link href="/login">Log in</Link>
              )}
            </nav>
          </div>
        </header>

        <main className="wrap">{children}</main>

        <footer className="foot">
          Questions? WhatsApp us on {WHATSAPP_SHOWN}
        </footer>

        <a
          className="wa"
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
        >
          WhatsApp
        </a>
      </body>
    </html>
  )
}
