import { Link } from 'react-router-dom'

const SHOP_LINKS = [
  { to: '/products', label: 'All products' },
  { to: '/cart', label: 'Cart' },
  { to: '/orders', label: 'My orders' },
]

const ACCOUNT_LINKS = [
  { to: '/login', label: 'Sign in' },
  { to: '/register', label: 'Create account' },
]

const PERKS = [
  'Free shipping over $50',
  '30-day returns',
  'Secure checkout',
]

export default function Footer() {
  return (
    <footer className="relative isolate mt-24 border-t border-line/60 bg-surface/40 backdrop-blur-sm overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -z-10 left-1/2 -translate-x-1/2 -top-40 w-[40rem] h-80 rounded-full bg-brand/15 blur-[120px]" />

      <div className="max-w-6xl mx-auto px-6 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        {/* Marca */}
        <div className="flex flex-col gap-4">
          <Link to="/" className="font-display text-2xl font-extrabold tracking-tight text-gradient animate-gradient-x self-start">
            ShopAPI
          </Link>
          <p className="text-sm text-muted leading-relaxed max-w-xs">
            Tech, gaming and home gear, picked for people who like their setup to look as good as it works.
          </p>
          <div className="flex gap-2">
            {['X', 'IG', 'YT'].map((s) => (
              <span
                key={s}
                aria-hidden="true"
                className="w-9 h-9 rounded-xl bg-elevated/60 border border-line flex items-center justify-center text-[11px] font-bold text-ink/80"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <nav aria-label="Shop" className="flex flex-col gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">Shop</h2>
          {SHOP_LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="text-sm text-muted hover:text-white transition-colors self-start">
              {l.label}
            </Link>
          ))}
        </nav>

        <nav aria-label="Account" className="flex flex-col gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">Account</h2>
          {ACCOUNT_LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="text-sm text-muted hover:text-white transition-colors self-start">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">Why ShopAPI</h2>
          <ul className="flex flex-col gap-3">
            {PERKS.map((p) => (
              <li key={p} className="flex items-center gap-2 text-sm text-muted">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-cyan shadow-glow-cyan" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-line/60">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted/70">
          <span>© {new Date().getFullYear()} ShopAPI. All rights reserved.</span>
          <span>Built with FastAPI + React</span>
        </div>
      </div>
    </footer>
  )
}
