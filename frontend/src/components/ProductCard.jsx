import { useState } from 'react'
import { Link } from 'react-router-dom'

export function SkeletonCard() {
  return (
    <div className="bg-surface/80 rounded-2xl overflow-hidden border border-line/60">
      <div className="aspect-[4/3] skeleton" />
      <div className="p-5 flex flex-col gap-3">
        <div className="h-3 skeleton rounded-full w-1/4" />
        <div className="h-5 skeleton rounded-full w-3/4" />
        <div className="h-3 skeleton rounded-full w-full" />
        <div className="h-3 skeleton rounded-full w-2/3" />
        <div className="flex items-center justify-between mt-2 pt-4 border-t border-line/60">
          <div className="h-6 skeleton rounded-full w-16" />
          <div className="h-7 skeleton rounded-lg w-20" />
        </div>
      </div>
    </div>
  )
}

/**
 * Tarjeta de producto.
 * Estructura: <article> con un único enlace principal en el título que se
 * extiende sobre toda la tarjeta (stretched link) y el botón de carrito como
 * control independiente por encima del enlace.
 *
 * `imageLoading`: 'lazy' (por defecto) para tarjetas bajo el pliegue,
 * 'eager' para las primeras visibles.
 */
export default function ProductCard({ product, onAddToCart, imageLoading = 'lazy' }) {
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)

  async function handleAdd(e) {
    e.preventDefault()
    e.stopPropagation()
    if (adding || product.stock === 0) return
    setAdding(true)
    try {
      await onAddToCart(product.id)
      setAdded(true)
      setTimeout(() => setAdded(false), 2200)
    } catch {
      // onAddToCart handles errors externally
    } finally {
      setAdding(false)
    }
  }

  const outOfStock = product.stock === 0
  const lowStock = product.stock !== undefined && product.stock > 0 && product.stock <= 5

  return (
    <article className="group relative bg-surface/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-line/60 card-hover animate-fade-up flex flex-col has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-cyan has-[a:focus-visible]:outline-offset-2">
      {/* Media */}
      <div className="aspect-[4/3] bg-gradient-to-br from-brand/20 via-elevated to-violet/20 relative overflow-hidden">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            width="800"
            height="600"
            loading={imageLoading === 'lazy' ? 'lazy' : undefined}
            className="w-full h-full object-cover group-hover:scale-[1.07] transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-10 h-10 text-muted/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
            </svg>
          </div>
        )}

        {/* Brillo inferior para separar la imagen del contenido */}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-surface/80 to-transparent pointer-events-none" />

        {outOfStock && (
          <div className="absolute inset-0 bg-base/75 flex items-center justify-center backdrop-blur-[1px]">
            <span className="text-[10px] font-semibold text-muted/80 tracking-[0.2em] uppercase">
              Out of stock
            </span>
          </div>
        )}

        {lowStock && (
          <div className="absolute top-3 right-3">
            <span className="text-[10px] font-semibold text-accent bg-base/80 backdrop-blur border border-accent/40 px-2.5 py-1 shadow-[0_0_14px_-2px_rgba(255,178,36,0.5)] rounded-full tracking-wide">
              {product.stock} left
            </span>
          </div>
        )}
      </div>

      {/* Header + content */}
      <div className="p-5 flex flex-col gap-2.5 flex-1">
        {product.category && (
          <span className="text-[11px] font-semibold text-cyan tracking-[0.15em] uppercase">
            {product.category.name}
          </span>
        )}

        <h3 className="font-display font-semibold text-white text-[15px] leading-snug group-hover:text-brand-light transition-colors duration-200 line-clamp-2">
          <Link
            to={`/products/${product.id}`}
            className="focus-visible:outline-none after:absolute after:inset-0 after:content-['']"
          >
            {product.name}
          </Link>
        </h3>

        {product.description && (
          <p className="text-muted/75 text-sm leading-relaxed line-clamp-2 flex-1">
            {product.description}
          </p>
        )}

        {/* Footer: acción independiente por encima del enlace extendido */}
        <footer className="flex items-center justify-between mt-auto pt-4 border-t border-line/60">
          <span className="font-display text-xl font-extrabold text-white tabular-nums">
            ${Number(product.price).toFixed(2)}
          </span>

          <button
            type="button"
            onClick={handleAdd}
            disabled={adding || outOfStock}
            aria-label={added ? `${product.name} added to cart` : `Add ${product.name} to cart`}
            className={`
              relative z-10 text-xs px-3.5 py-1.5 rounded-lg font-medium border transition-all duration-200 touch-manipulation
              ${added
                ? 'bg-success/15 text-success border-success/40 scale-95'
                : outOfStock
                  ? 'text-muted/50 border-line/60 cursor-not-allowed'
                  : 'text-brand-light bg-brand/10 border-brand/40 hover:bg-brand hover:text-white hover:border-brand hover:shadow-glow hover:scale-105 active:scale-95'
              }
              disabled:opacity-50
            `}
          >
            {adding ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
              </span>
            ) : added ? (
              '✓ Added'
            ) : (
              '+ Cart'
            )}
          </button>
        </footer>
      </div>
    </article>
  )
}
