import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getProduct, getProducts } from '../api/products'
import { getCategory } from '../api/categories'
import ProductCard from '../components/ProductCard'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function ProductDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { addItem } = useCart()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const [category, setCategory] = useState(null)
  const [related, setRelated] = useState([])

  useEffect(() => {
    setLoading(true)
    setError(null)
    getProduct(id)
      .then(setProduct)
      .catch(() => setError('Product not found.'))
      .finally(() => setLoading(false))
  }, [id])

  // Datos de presentación: nombre de la categoría y productos relacionados
  useEffect(() => {
    const categoryId = product?.category_id
    setCategory(null)
    setRelated([])
    if (!categoryId) return
    let cancelled = false
    getCategory(categoryId)
      .then((cat) => { if (!cancelled) setCategory(cat) })
      .catch(() => {})
    getProducts({ category_id: categoryId, limit: 5 })
      .then((data) => {
        if (cancelled || !Array.isArray(data)) return
        setRelated(data.filter((p) => p.id !== product.id).slice(0, 4))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [product?.id, product?.category_id])

  async function handleAddRelated(productId) {
    if (!user) {
      navigate('/login')
      return
    }
    await addItem(productId, 1)
  }

  async function handleAddToCart() {
    if (!user) {
      navigate('/login')
      return
    }
    if (adding) return
    setAdding(true)
    try {
      await addItem(product.id, quantity)
      setAdded(true)
      setTimeout(() => setAdded(false), 2500)
    } finally {
      setAdding(false)
    }
  }

  function changeQty(delta) {
    setQuantity((q) => {
      const next = q + delta
      const max = product?.stock ?? 99
      return Math.min(Math.max(1, next), max)
    })
  }

  // --- Loading skeleton ---
  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-12 animate-pulse">
        <div className="h-4 bg-elevated/60 rounded-full w-32 mb-10" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="aspect-square bg-surface rounded-2xl" />
          <div className="flex flex-col gap-4 py-2">
            <div className="h-3 bg-elevated/60 rounded-full w-20" />
            <div className="h-8 bg-elevated/60 rounded-full w-3/4" />
            <div className="h-3 bg-elevated/60 rounded-full w-full mt-2" />
            <div className="h-3 bg-elevated/60 rounded-full w-5/6" />
            <div className="h-3 bg-elevated/60 rounded-full w-4/6" />
            <div className="h-10 bg-elevated/60 rounded-xl w-28 mt-4" />
            <div className="h-12 bg-elevated/60 rounded-xl w-full mt-2" />
          </div>
        </div>
      </div>
    )
  }

  // --- Error ---
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-100px)] gap-4">
        <p className="text-muted/70 font-display text-xl">{error}</p>
        <Link to="/products" className="text-sm text-brand-light/60 hover:text-brand-light transition-colors">
          ← Back to products
        </Link>
      </div>
    )
  }

  const productCategory = product.category ?? category
  const outOfStock = product.stock === 0
  const lowStock = product.stock > 0 && product.stock <= 5

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 animate-fade-up">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted/70 mb-10">
        <Link to="/products" className="hover:text-muted transition-colors">
          Products
        </Link>
        <span>/</span>
        {productCategory && (
          <>
            <span className="text-muted/70">{productCategory.name}</span>
            <span>/</span>
          </>
        )}
        <span className="text-muted truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">

        {/* Image */}
        <div className="aspect-square bg-gradient-to-br from-brand/20 via-surface to-violet/20 rounded-3xl border border-line overflow-hidden relative shadow-card ring-1 ring-brand/10 animate-scale-in">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg className="w-16 h-16 text-muted/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
              </svg>
            </div>
          )}

          {outOfStock && (
            <div className="absolute inset-0 bg-base/75 flex items-center justify-center backdrop-blur-[1px]">
              <span className="text-xs font-semibold text-muted/80 tracking-[0.2em] uppercase">
                Out of stock
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">

          {/* Category + badges */}
          <div className="flex items-center gap-3 mb-3">
            {productCategory && (
              <span className="text-[11px] font-semibold text-cyan tracking-[0.15em] uppercase">
                {productCategory.name}
              </span>
            )}
            {lowStock && (
              <span className="text-[10px] font-semibold text-accent bg-accent/10 border border-accent/40 px-2 py-0.5 rounded-full">
                Only {product.stock} left
              </span>
            )}
          </div>

          {/* Name */}
          <h1 className="font-display text-3xl lg:text-5xl font-extrabold text-white leading-[1.05] tracking-tight mb-4">
            {product.name}
          </h1>

          {/* Price */}
          <div className="mb-6">
            <span className="font-display text-5xl font-extrabold text-gradient tabular-nums">
              ${Number(product.price).toFixed(2)}
            </span>
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-muted/80 leading-relaxed text-[15px] mb-8">
              {product.description}
            </p>
          )}

          {/* Divider */}
          <div className="border-t border-line/60 mb-8" />

          {/* Quantity + Add to cart */}
          {!outOfStock ? (
            <div className="flex items-center gap-4">

              {/* Qty selector */}
              <div className="flex items-center gap-1 bg-surface border border-line rounded-xl overflow-hidden focus-within:border-brand/60">
                <button
                  onClick={() => changeQty(-1)}
                  disabled={quantity <= 1}
                  className="w-10 h-10 flex items-center justify-center text-muted/80 hover:text-white hover:bg-elevated/60 transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" />
                  </svg>
                </button>
                <span className="w-10 text-center font-display font-semibold text-white text-sm tabular-nums">
                  {quantity}
                </span>
                <button
                  onClick={() => changeQty(1)}
                  disabled={quantity >= (product.stock ?? 99)}
                  className="w-10 h-10 flex items-center justify-center text-muted/80 hover:text-white hover:bg-elevated/60 transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>

              {/* Add to cart button */}
              <button
                onClick={handleAddToCart}
                disabled={adding}
                className={`flex-1 h-11 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2
                  ${added
                    ? 'bg-success/15 text-success border border-success/40'
                    : 'btn-primary text-white'
                  } disabled:opacity-60`}
              >
                {adding ? (
                  <>
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Adding…
                  </>
                ) : added ? (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                    Added to cart
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Add to cart
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 py-3 px-4 bg-elevated/40 border border-line/60 rounded-xl">
              <span className="text-muted/70 text-sm">This product is currently unavailable.</span>
            </div>
          )}

          {/* Stock info */}
          {!outOfStock && product.stock !== undefined && (
            <p className="text-xs text-muted/50 mt-4">
              {product.stock} unit{product.stock !== 1 ? 's' : ''} in stock
            </p>
          )}

          {/* Insignias de confianza */}
          <ul className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: 'Free shipping', sub: 'Over $50', d: 'M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0' },
              { label: '30-day returns', sub: 'Easy & free', d: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15' },
              { label: 'Secure checkout', sub: 'Protected data', d: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' },
            ].map((b) => (
              <li key={b.label} className="flex items-center gap-3 p-3 rounded-xl bg-surface/60 border border-line/60">
                <span className="shrink-0 w-9 h-9 rounded-lg bg-brand/15 border border-brand/30 text-cyan flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={b.d} />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white">{b.label}</p>
                  <p className="text-[11px] text-muted">{b.sub}</p>
                </div>
              </li>
            ))}
          </ul>

          {/* View cart shortcut — shown after adding */}
          {added && (
            <Link
              to="/cart"
              className="mt-3 text-sm text-cyan hover:text-white transition-colors self-start"
            >
              View cart →
            </Link>
          )}
        </div>
      </div>

      {/* Productos relacionados */}
      {related.length > 0 && (
        <section className="mt-24">
          <div className="reveal flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan mb-2">You may also like</p>
              <h2 className="font-display text-3xl font-extrabold text-white tracking-tight">
                More from {productCategory?.name ?? 'this category'}
              </h2>
            </div>
            <Link
              to={`/products?category=${product.category_id}`}
              className="shrink-0 text-sm font-medium text-brand-light hover:text-white transition-colors"
            >
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <div key={p.id} className="reveal flex [&>article]:w-full">
                <ProductCard product={{ ...p, category: p.category ?? productCategory }} onAddToCart={handleAddRelated} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
