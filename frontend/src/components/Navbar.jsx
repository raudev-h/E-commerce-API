import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  function handleLogout() {
    if (!window.confirm('Are you sure you want to log out?')) return
    logout()
    setOpen(false)
    navigate('/login')
  }

  function linkClass(path) {
    const active = location.pathname === path
    return `relative text-sm transition-colors after:absolute after:left-0 after:right-0 after:-bottom-1.5 after:h-0.5 after:rounded-full after:bg-gradient-to-r after:from-brand after:to-cyan after:transition-transform after:duration-300 ${
      active ? 'text-white after:scale-x-100' : 'text-ink/70 hover:text-white after:scale-x-0 hover:after:scale-x-100'
    }`
  }

  function close() {
    setOpen(false)
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-base/70 backdrop-blur-xl border-b border-line/60 shadow-[0_8px_30px_-12px_rgba(6,10,31,0.9)]">
      {/* Barra de anuncios */}
      <div className="h-9 bg-gradient-to-r from-brand via-violet to-brand bg-[length:200%_auto] animate-gradient-x text-white">
        <p className="max-w-6xl mx-auto h-full px-6 flex items-center justify-center gap-2 text-xs font-medium tracking-wide">
          <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_10px_rgba(255,178,36,0.9)]" />
          Free shipping on orders over $50
          <span aria-hidden="true" className="hidden sm:inline text-white/50">·</span>
          <span className="hidden sm:inline">30-day returns</span>
        </p>
      </div>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" onClick={close} className="font-display text-xl font-extrabold tracking-tight text-gradient animate-gradient-x">
          ShopAPI
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/" className={linkClass("/")}>Home</Link>
          <Link to="/products" className={linkClass("/products")}>Products</Link>
          {user && (
            <Link to="/orders" className={linkClass("/orders")}>Orders</Link>
          )}
          {user && (
            <Link to="/cart" className="relative p-2 rounded-xl bg-elevated/60 border border-line/60 text-ink/80 hover:text-white hover:border-brand/50 hover:shadow-glow transition-all">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {itemCount > 0 && (
                <span key={itemCount} className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] bg-accent text-[#1A1200] shadow-[0_0_12px_rgba(255,178,36,0.6)] animate-pop text-[10px] font-bold rounded-full flex items-center justify-center px-1 tabular-nums">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link to="/admin" className="text-sm px-3 py-1 rounded-full border border-violet/40 bg-violet/10 text-violet hover:bg-violet/20 transition-colors font-medium">Admin</Link>
          )}
        </div>

        {/* Desktop auth */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <span className="flex items-center gap-2 text-sm text-muted"><span className="w-7 h-7 rounded-full bg-gradient-to-br from-brand to-cyan flex items-center justify-center text-[11px] font-bold text-white uppercase">{user.first_name?.[0]}</span>{user.first_name}</span>
              <button
                onClick={handleLogout}
                className="text-sm px-4 py-1.5 rounded-lg border border-danger/30 hover:bg-danger/10 text-danger/80 hover:text-danger hover:border-danger/60 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-ink/80 hover:text-white transition-colors">Login</Link>
              <Link to="/register" className="text-sm px-4 py-1.5 rounded-lg btn-primary font-medium">
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile right side: cart badge + hamburger */}
        <div className="flex md:hidden items-center gap-4">
          {user && (
            <Link to="/cart" onClick={close} className="relative p-2 rounded-xl bg-elevated/60 border border-line/60 text-ink/80 hover:text-white hover:border-brand/50 hover:shadow-glow transition-all">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {itemCount > 0 && (
                <span key={itemCount} className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] bg-accent text-[#1A1200] shadow-[0_0_12px_rgba(255,178,36,0.6)] animate-pop text-[10px] font-bold rounded-full flex items-center justify-center px-1 tabular-nums">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </Link>
          )}

          <button
            onClick={() => setOpen((o) => !o)}
            className="text-muted hover:text-white transition-colors p-1"
            aria-label="Toggle menu"
          >
            {open ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-line/60 bg-base/95 backdrop-blur-xl px-6 py-4 animate-fade-in flex flex-col gap-4">
          <Link to="/" onClick={close} className="text-sm text-ink/80 hover:text-white transition-colors py-1">Home</Link>
          <Link to="/products" onClick={close} className="text-sm text-ink/80 hover:text-white transition-colors py-1">Products</Link>
          <Link to="/orders" onClick={close} className="text-sm text-ink/80 hover:text-white transition-colors py-1">Orders</Link>
          {user?.role === 'admin' && (
            <Link to="/admin" onClick={close} className="text-sm text-brand-light/80 hover:text-brand-light transition-colors font-medium py-1">Admin</Link>
          )}

          <div className="border-t border-line pt-4">
            {user ? (
              <div className="flex flex-col gap-3">
                <span className="text-sm text-muted/80">{user.first_name}</span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-left text-danger/70 hover:text-danger transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <Link to="/login" onClick={close} className="text-sm text-ink/80 hover:text-white transition-colors">Login</Link>
                <Link to="/register" onClick={close} className="text-sm text-brand-light hover:text-brand-light/80 transition-colors font-medium">Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
