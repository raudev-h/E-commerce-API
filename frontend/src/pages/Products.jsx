import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import ProductCard, { SkeletonCard } from '../components/ProductCard'
import { getProducts } from '../api/products'
import { getCategories } from '../api/categories'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

function EmptyState({ hasFilters, onClear }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-28 gap-4">
      <div className="w-16 h-16 rounded-2xl bg-elevated/40 border border-line/60 flex items-center justify-center mb-2">
        <svg className="w-7 h-7 text-muted/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <p className="font-display text-xl font-semibold text-muted/50">
        {hasFilters ? 'No results found' : 'No products yet'}
      </p>
      {hasFilters && (
        <button
          onClick={onClear}
          className="text-sm text-brand-light/50 hover:text-brand-light transition-colors"
        >
          Clear filters
        </button>
      )}
    </div>
  )
}

const LIMIT = 10

export default function Products() {
  const { user } = useAuth()
  const { addItem } = useCart()
  const navigate = useNavigate()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [skip, setSkip] = useState(0)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [searchParams] = useSearchParams()
  const [selectedCategory, setSelectedCategory] = useState(() => searchParams.get('category'))
  const [toast, setToast] = useState(null)

  const debouncedSearch = useDebounce(search, 380)

  useEffect(() => {
    getCategories()
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => {})
  }, [])

  // Reset when filters change
  useEffect(() => {
    setProducts([])
    setSkip(0)
    setHasMore(false)
  }, [debouncedSearch, selectedCategory])

  // Fetch when skip or filters change
  useEffect(() => {
    const isLoadMore = skip > 0
    isLoadMore ? setLoadingMore(true) : setLoading(true)
    setError(null)

    const params = { skip, limit: LIMIT }
    if (debouncedSearch) params.search = debouncedSearch
    if (selectedCategory) params.category_id = selectedCategory

    getProducts(params)
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('Unexpected response')
        setProducts((prev) => isLoadMore ? [...prev, ...data] : data)
        setHasMore(data.length === LIMIT)
      })
      .catch(() => setError('Could not load products. Please try again.'))
      .finally(() => isLoadMore ? setLoadingMore(false) : setLoading(false))
  }, [skip, debouncedSearch, selectedCategory])

  async function handleAddToCart(productId) {
    if (!user) {
      navigate('/login')
      return
    }
    await addItem(productId, 1)
    setToast('Added to cart')
    setTimeout(() => setToast(null), 2500)
  }

  function clearFilters() {
    setSearch('')
    setSelectedCategory(null)
  }

  const hasFilters = !!search || !!selectedCategory

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 animate-fade-up">

      {/* Header */}
      <div className="relative isolate overflow-hidden mb-10 rounded-3xl border border-line bg-gradient-to-br from-brand/25 via-surface to-violet/20 px-6 py-10 sm:px-10 sm:py-12 shadow-card">
        <div aria-hidden="true" className="pointer-events-none absolute -z-10 -right-16 -top-24 w-72 h-72 rounded-full bg-cyan/20 blur-[90px] animate-float" />
        <div aria-hidden="true" className="pointer-events-none absolute -z-10 inset-0 bg-[linear-gradient(rgba(91,140,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(91,140,255,0.08)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:linear-gradient(to_left,black,transparent_70%)]" />
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan mb-2">Catalog</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          Products
        </h1>
        <p className="text-ink/80 text-sm mt-2">
          {loading
            ? 'Loading…'
            : `${products.length}${hasMore ? '+' : ''} item${products.length !== 1 ? 's' : ''}${hasFilters ? ' found' : ''}`
          }
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">

        {/* Search */}
        <div className="relative">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted/60 pointer-events-none"
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="w-full sm:w-72 bg-surface/80 border border-line rounded-xl pl-9 pr-9 py-2.5 text-white text-sm placeholder-muted/50 focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/20 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted/60 hover:text-muted transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Category pills */}
        {categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none flex-1">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`shrink-0 text-xs px-3.5 py-1.5 rounded-full border font-medium transition-all duration-150 ${
                !selectedCategory
                  ? 'bg-brand text-white border-brand shadow-glow'
                  : 'border-line text-muted/80 hover:text-white hover:border-brand/50 hover:bg-brand/10'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                className={`shrink-0 text-xs px-3.5 py-1.5 rounded-full border font-medium transition-all duration-150 ${
                  selectedCategory === cat.id
                    ? 'bg-brand text-white border-brand shadow-glow'
                    : 'border-line text-muted/80 hover:text-white hover:border-brand/50 hover:bg-brand/10'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex flex-col items-center py-24 gap-3">
          <p className="text-danger/80 text-sm">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-xs text-muted/70 hover:text-muted transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Grid */}
      {!error && (
        <>
          <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {loading
              ? Array.from({ length: LIMIT }).map((_, i) => <SkeletonCard key={i} />)
              : products.length === 0
                ? <EmptyState hasFilters={hasFilters} onClear={clearFilters} />
                : products.map((product, i) => (
                    <ProductCard
                      key={product.id}
                      product={product.category ? product : { ...product, category: categories.find((c) => c.id === product.category_id) }}
                      onAddToCart={handleAddToCart}
                      imageLoading={i < 3 ? 'eager' : 'lazy'}
                    />
                  ))
            }
            {loadingMore && Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={`more-${i}`} />)}
          </div>

          {hasMore && !loading && (
            <div className="flex justify-center mt-10">
              <button
                onClick={() => setSkip((s) => s + LIMIT)}
                disabled={loadingMore}
                className="px-6 py-2.5 text-sm font-medium border border-brand/40 bg-brand/10 text-brand-light rounded-xl hover:bg-brand hover:text-white hover:shadow-glow transition-all duration-150 disabled:opacity-40"
              >
                {loadingMore ? 'Loading…' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}

      {/* Toast notification */}
      <div
        className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
          toast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-2.5 bg-surface/90 backdrop-blur-xl border border-success/30 text-white text-sm px-5 py-3 rounded-full shadow-2xl shadow-black/50">
          <span className="w-5 h-5 rounded-full bg-success/20 flex items-center justify-center shrink-0">
            <svg className="w-3 h-3 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </span>
          {toast}
        </div>
      </div>
    </div>
  )
}
