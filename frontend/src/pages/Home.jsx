import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getProducts } from '../api/products'
import { getCategories } from '../api/categories'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import ProductCard, { SkeletonCard } from '../components/ProductCard'

const PERKS = [
  {
    title: 'Free shipping',
    text: 'On orders over $50',
    icon: 'M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0',
  },
  {
    title: '30-day returns',
    text: 'Changed your mind? No problem',
    icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
  },
  {
    title: 'Secure checkout',
    text: 'Your data stays protected',
    icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
  },
  {
    title: 'Track your orders',
    text: 'Follow every step from your account',
    icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
  },
]

function Icon({ d, className = 'w-5 h-5' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={d} />
    </svg>
  )
}

function ArrowIcon({ className = 'w-4 h-4' }) {
  return <Icon className={className} d="M13 7l5 5m0 0l-5 5m5-5H6" />
}

function SectionHeader({ eyebrow, title, linkTo, linkLabel }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan mb-2">{eyebrow}</p>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight [text-wrap:balance]">{title}</h2>
      </div>
      {linkTo && (
        <Link to={linkTo} className="group shrink-0 inline-flex items-center gap-1.5 text-sm font-medium text-brand-light hover:text-white transition-colors">
          {linkLabel}
          <ArrowIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  )
}

function ProductImage({ product, className = '', priority = false }) {
  if (!product?.image_url) {
    return <div className={`bg-gradient-to-br from-brand/40 via-elevated to-violet/40 ${className}`} />
  }
  return (
    <img
      src={product.image_url}
      alt={product.name}
      width="800"
      height="600"
      fetchpriority={priority ? 'high' : undefined}
      className={`object-cover ${className}`}
    />
  )
}

export default function Home() {
  const { user } = useAuth()
  const { addItem } = useCart()
  const navigate = useNavigate()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    Promise.all([
      getProducts({ limit: 48 }).catch(() => []),
      getCategories().catch(() => []),
    ])
      .then(([prods, cats]) => {
        const catList = Array.isArray(cats) ? cats : []
        const byId = Object.fromEntries(catList.map((c) => [c.id, c]))
        // La API solo devuelve category_id: se adjunta la categoría para mostrar su nombre
        setProducts((Array.isArray(prods) ? prods : []).map((p) => ({ ...p, category: p.category ?? byId[p.category_id] })))
        setCategories(catList)
      })
      .finally(() => setLoading(false))
  }, [])

  async function handleAddToCart(productId) {
    if (!user) {
      navigate('/login')
      return
    }
    await addItem(productId, 1)
    setToast('Added to cart')
    setTimeout(() => setToast(null), 2500)
  }

  const inStock = products.filter((p) => p.stock > 0)
  const withImage = inStock.filter((p) => p.image_url)
  const heroProducts = (withImage.length >= 3 ? withImage : inStock).slice(0, 3)
  const trending = inStock.slice(0, 8)
  const almostGone = inStock.filter((p) => p.stock <= 5).slice(0, 4)

  const categoryCards = categories
    .map((cat) => {
      const items = products.filter((p) => (p.category?.id ?? p.category_id) === cat.id)
      return { ...cat, count: items.length, cover: items.find((p) => p.image_url) }
    })
    .filter((cat) => cat.count > 0)

  const spotlight = [...categoryCards].sort((a, b) => b.count - a.count)[0]

  return (
    <div className="relative isolate overflow-hidden">

      {/* Decoración de fondo */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[900px] -z-10">
        <div className="absolute -top-32 right-[5%] w-[30rem] h-[30rem] rounded-full bg-brand/30 blur-[120px] animate-float" />
        <div className="absolute top-[30%] left-[-6rem] w-[24rem] h-[24rem] rounded-full bg-violet/25 blur-[110px] animate-float-slow" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(91,140,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(91,140,255,0.06)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
      </div>

      {/* ─── Hero ─────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 pt-14 pb-16 lg:pt-20 grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-10 items-center">
        <div className="flex flex-col items-start">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-cyan bg-cyan/10 border border-cyan/30 px-3 py-1.5 rounded-full mb-6 animate-fade-up">
            <span className="relative flex w-2 h-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-cyan opacity-75 animate-ping" />
              <span className="relative inline-flex w-2 h-2 rounded-full bg-cyan" />
            </span>
            New arrivals every week
          </span>

          <h1 className="font-display text-5xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.02] mb-6 [text-wrap:balance] animate-fade-up [animation-delay:80ms]">
            Upgrade your setup with{' '}
            <span className="text-gradient animate-gradient-x drop-shadow-[0_0_30px_rgba(46,91,255,0.45)]">ShopAPI</span>
          </h1>

          <p className="text-muted text-lg max-w-md mb-9 animate-fade-up [animation-delay:160ms]">
            Browse our catalog, add items to your cart, and track your orders.
          </p>

          <div className="flex flex-wrap gap-3 animate-fade-up [animation-delay:240ms]">
            <Link to="/products" className="group inline-flex items-center gap-2 px-7 py-3.5 btn-primary font-semibold rounded-xl">
              Browse Products
              <ArrowIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <a href="#categories" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold border border-line bg-elevated/40 text-ink hover:border-brand/60 hover:bg-brand/10 transition-colors">
              Shop by category
            </a>
          </div>

          {/* Cifras reales del catálogo */}
          <dl className="mt-12 grid grid-cols-3 gap-6 sm:gap-10 animate-fade-up [animation-delay:320ms]">
            {[
              { label: 'Products', value: loading ? '—' : `${products.length}${products.length === 48 ? '+' : ''}` },
              { label: 'Categories', value: loading ? '—' : categories.length },
              { label: 'In stock now', value: loading ? '—' : inStock.length },
            ].map((s) => (
              <div key={s.label} className="flex flex-col-reverse gap-1">
                <dt className="text-xs uppercase tracking-wider text-muted">{s.label}</dt>
                <dd className="font-display text-3xl font-extrabold text-white tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Collage de productos */}
        <div className="relative h-[420px] sm:h-[480px] animate-scale-in [animation-delay:150ms]">
          {loading ? (
            <div className="absolute inset-0 rounded-[2rem] skeleton" />
          ) : heroProducts.length === 0 ? (
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-brand/40 via-elevated to-violet/40 border border-line" />
          ) : (
            <>
              {/* Principal (imagen LCP) */}
              <Link
                to={`/products/${heroProducts[0].id}`}
                className="group absolute left-0 top-0 w-[72%] h-[78%] rounded-[2rem] overflow-hidden border border-brand/30 shadow-card ring-1 ring-white/5"
              >
                <ProductImage product={heroProducts[0]} priority className="w-full h-full transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-base/90 via-base/10 to-transparent" />
                <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-accent text-[#1A1200] text-sm font-bold tabular-nums shadow-[0_0_20px_rgba(255,178,36,0.5)]">
                  ${Number(heroProducts[0].price).toFixed(2)}
                </span>
                <div className="absolute left-5 right-[40%] bottom-5">
                  <div className="min-w-0">
                    {heroProducts[0].category && (
                      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-cyan">{heroProducts[0].category.name}</p>
                    )}
                    <p className="font-display text-lg font-bold text-white truncate">{heroProducts[0].name}</p>
                  </div>
                </div>
              </Link>

              {/* Secundarias */}
              {heroProducts[1] && (
                <Link
                  to={`/products/${heroProducts[1].id}`}
                  className="group absolute right-0 top-[8%] w-[38%] aspect-[4/5] rounded-3xl overflow-hidden border border-line shadow-card animate-float-slow"
                >
                  <ProductImage product={heroProducts[1]} className="w-full h-full transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-base/80 to-transparent" />
                  <p className="absolute left-3 right-3 bottom-3 text-xs font-semibold text-white truncate">{heroProducts[1].name}</p>
                </Link>
              )}
              {heroProducts[2] && (
                <Link
                  to={`/products/${heroProducts[2].id}`}
                  className="group absolute right-[6%] bottom-0 w-[46%] aspect-[4/3] rounded-3xl overflow-hidden border border-line shadow-card"
                >
                  <ProductImage product={heroProducts[2]} className="w-full h-full transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-base/80 to-transparent" />
                  <p className="absolute left-3 right-3 bottom-3 text-xs font-semibold text-white truncate">{heroProducts[2].name}</p>
                </Link>
              )}

              {/* Chip flotante con stock real */}
              <div className="absolute left-0 -bottom-4 flex items-center gap-3 px-4 py-3 rounded-2xl bg-surface/90 backdrop-blur-xl border border-line shadow-card animate-float">
                <span className="w-9 h-9 rounded-xl bg-success/15 text-success flex items-center justify-center">
                  <Icon className="w-5 h-5" d="M5 13l4 4L19 7" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{inStock.length} in stock</p>
                  <p className="text-xs text-muted">Ready to ship</p>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ─── Ventajas ─────────────────────────────────────────── */}
      <section aria-label="Why shop with us" className="max-w-6xl mx-auto px-6 reveal">
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-3 rounded-3xl border border-line bg-surface/60 backdrop-blur-sm">
          {PERKS.map((perk) => (
            <li key={perk.title} className="flex items-center gap-3 p-4 rounded-2xl hover:bg-elevated/50 transition-colors">
              <span className="shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br from-brand/30 to-cyan/20 border border-brand/30 text-cyan flex items-center justify-center">
                <Icon d={perk.icon} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">{perk.title}</p>
                <p className="text-xs text-muted">{perk.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ─── Categorías ───────────────────────────────────────── */}
      {(loading || categoryCards.length > 0) && (
        <section id="categories" className="max-w-6xl mx-auto px-6 pt-24 scroll-mt-28">
          <div className="reveal">
            <SectionHeader eyebrow="Explore" title="Shop by category" linkTo="/products" linkLabel="All products" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="aspect-[4/5] rounded-3xl skeleton" />)
              : categoryCards.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/products?category=${cat.id}`}
                    className="reveal group relative aspect-[4/5] rounded-3xl overflow-hidden border border-line card-hover"
                  >
                    {cat.cover ? (
                      <img
                        src={cat.cover.image_url}
                        alt=""
                        width="800"
                        height="600"
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-brand/40 via-elevated to-violet/40" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-base via-base/40 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-bold text-white truncate">{cat.name}</h3>
                        <p className="text-xs text-ink/80 mt-0.5">
                          {cat.count} product{cat.count !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <span className="shrink-0 w-9 h-9 rounded-full bg-white/10 backdrop-blur border border-white/20 text-white flex items-center justify-center transition-all duration-300 group-hover:bg-brand group-hover:border-brand group-hover:shadow-glow">
                        <ArrowIcon />
                      </span>
                    </div>
                  </Link>
                ))}
          </div>
        </section>
      )}

      {/* ─── Tendencias ───────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 pt-24">
        <div className="reveal">
          <SectionHeader eyebrow="Trending now" title="Picked for you" linkTo="/products" linkLabel="View all" />
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : trending.length === 0 ? (
          <p className="text-muted">New products are on their way. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {trending.map((product) => (
              <div key={product.id} className="reveal flex [&>article]:w-full">
                <ProductCard product={product} onAddToCart={handleAddToCart} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ─── Banner de la categoría con más productos ─────────── */}
      {!loading && spotlight && (
        <section className="max-w-6xl mx-auto px-6 pt-24">
          <div className="reveal relative isolate overflow-hidden rounded-[2rem] border border-brand/30 bg-gradient-to-br from-brand via-[#3a4fe0] to-violet p-8 sm:p-12 grid md:grid-cols-[1.2fr_1fr] gap-8 items-center shadow-glow-lg">
            <div aria-hidden="true" className="pointer-events-none absolute -z-10 -right-20 -top-20 w-80 h-80 rounded-full bg-cyan/40 blur-[90px] animate-float" />
            <div aria-hidden="true" className="pointer-events-none absolute -z-10 inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.18)_1px,transparent_0)] bg-[size:22px_22px] [mask-image:linear-gradient(to_right,transparent,black)]" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80 mb-3">Collection spotlight</p>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.05] mb-4 [text-wrap:balance]">
                Discover {spotlight.name}
              </h2>
              <p className="text-white/85 max-w-md mb-7">
                {spotlight.description || `Our biggest collection right now, with ${spotlight.count} products to choose from.`}
              </p>
              <Link
                to={`/products?category=${spotlight.id}`}
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#0D1433] font-semibold shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] hover:-translate-y-0.5 transition-transform"
              >
                Shop {spotlight.name}
                <ArrowIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            {spotlight.cover && (
              <div className="relative hidden md:block">
                <img
                  src={spotlight.cover.image_url}
                  alt=""
                  width="800"
                  height="600"
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover rounded-3xl border border-white/20 shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500"
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* ─── Últimas unidades ─────────────────────────────────── */}
      {!loading && almostGone.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 pt-24">
          <div className="reveal">
            <SectionHeader eyebrow="Almost gone" title="Last units in stock" linkTo="/products" linkLabel="See more" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {almostGone.map((product) => (
              <div key={product.id} className="reveal flex [&>article]:w-full">
                <ProductCard product={product} onAddToCart={handleAddToCart} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── Llamada final (solo sin sesión) ──────────────────── */}
      {!user && (
        <section className="max-w-6xl mx-auto px-6 pt-24">
          <div className="reveal relative isolate overflow-hidden rounded-[2rem] border border-line bg-surface/70 backdrop-blur-xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div aria-hidden="true" className="pointer-events-none absolute -z-10 left-1/3 -bottom-24 w-96 h-60 rounded-full bg-brand/30 blur-[100px]" />
            <div>
              <h2 className="font-display text-3xl font-extrabold text-white tracking-tight mb-2">Create your free account</h2>
              <p className="text-muted max-w-lg">Save your cart, place orders and follow every shipment from one place.</p>
            </div>
            <div className="flex gap-3 shrink-0">
              <Link to="/register" className="px-6 py-3 btn-primary font-semibold rounded-xl">Register</Link>
              <Link to="/login" className="px-6 py-3 rounded-xl font-semibold border border-line text-ink hover:border-brand/60 hover:bg-brand/10 transition-colors">Login</Link>
            </div>
          </div>
        </section>
      )}

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
          toast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-2.5 bg-surface/90 backdrop-blur-xl border border-success/30 text-white text-sm px-5 py-3 rounded-full shadow-2xl shadow-black/50">
          <span className="w-5 h-5 rounded-full bg-success/20 flex items-center justify-center shrink-0">
            <svg className="w-3 h-3 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </span>
          {toast}
        </div>
      </div>
    </div>
  )
}
