import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getOrders, cancelOrder } from '../api/orders'

const STATUS_CONFIG = {
  pending:    { label: 'Pending',    color: 'text-accent',  bg: 'bg-accent/10',  border: 'border-accent/30' },
  confirmed:  { label: 'Confirmed',  color: 'text-brand-light',   bg: 'bg-brand-light/10',   border: 'border-brand-light/30' },
  shipped:    { label: 'Shipped',    color: 'text-violet', bg: 'bg-violet/10', border: 'border-violet/30' },
  delivered:  { label: 'Delivered',  color: 'text-success',     bg: 'bg-success/10',    border: 'border-success/30' },
  canceled:   { label: 'Cancelled',  color: 'text-danger',   bg: 'bg-danger/10',   border: 'border-danger/30' },
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending
  return (
    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${cfg.color} ${cfg.bg} ${cfg.border} tracking-wide inline-flex items-center gap-1.5`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]" />
      {cfg.label}
    </span>
  )
}

function SkeletonOrder() {
  return (
    <div className="bg-surface border border-line/60 rounded-2xl p-5 animate-pulse flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="h-4 bg-elevated/60 rounded-full w-28" />
        <div className="h-6 bg-elevated/60 rounded-full w-20" />
      </div>
      <div className="h-3 bg-elevated/60 rounded-full w-40" />
      <div className="border-t border-line/60 pt-4 flex flex-col gap-2">
        <div className="h-3 bg-elevated/60 rounded-full w-full" />
        <div className="h-3 bg-elevated/60 rounded-full w-3/4" />
      </div>
    </div>
  )
}

function OrderCard({ order, onCancel }) {
  const [expanded, setExpanded] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  const canCancel = order.status === 'pending'
  const items = order.items ?? []
  const total = items.reduce(
    (sum, item) => sum + Number(item.unit_price ?? item.product?.price ?? 0) * item.quantity,
    0
  )

  async function handleCancel() {
    setCancelling(true)
    try {
      await onCancel(order.id)
    } finally {
      setCancelling(false)
    }
  }

  function formatDate(iso) {
    if (!iso) return ''
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  return (
    <div className="bg-surface/80 backdrop-blur-sm border border-line/60 rounded-2xl overflow-hidden transition-all duration-300 hover:border-brand/40 hover:shadow-card animate-fade-up">

      {/* Header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full text-left p-5 flex items-start sm:items-center justify-between gap-4 hover:bg-elevated/30 transition-colors"
      >
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-white text-sm">
              Order #{order.id.slice(0, 8).toUpperCase()}
            </span>
            <StatusBadge status={order.status} />
          </div>
          <span className="text-xs text-muted/60">{formatDate(order.created_at)}</span>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span className="font-display font-bold text-brand-light tabular-nums">
            ${total.toFixed(2)}
          </span>
          <svg
            className={`w-4 h-4 text-muted/60 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {/* Expanded items */}
      {expanded && (
        <div className="border-t border-line/60 px-5 pb-5 pt-4 flex flex-col gap-3 bg-elevated/20 animate-fade-in">

          {items.length === 0 ? (
            <p className="text-muted/60 text-sm">No item details available.</p>
          ) : (
            items.map((item, i) => (
              <div key={item.id ?? i} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-elevated/50 border border-line/60 overflow-hidden shrink-0">
                  {item.product?.image_url ? (
                    <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-muted/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-ink/90 truncate">
                    {item.product?.name ?? `Item #${item.product_id}`}
                  </p>
                  <p className="text-xs text-muted/60 tabular-nums">
                    {item.quantity} × ${Number(item.unit_price ?? item.product?.price ?? 0).toFixed(2)}
                  </p>
                </div>
                <span className="text-sm font-semibold text-muted tabular-nums shrink-0">
                  ${(Number(item.unit_price ?? item.product?.price ?? 0) * item.quantity).toFixed(2)}
                </span>
              </div>
            ))
          )}

          {canCancel && (
            <div className="pt-3 border-t border-line/60">
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="text-xs text-danger/60 hover:text-danger transition-colors disabled:opacity-40"
              >
                {cancelling ? 'Cancelling…' : 'Cancel order'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getOrders()
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setError('Could not load your orders.'))
      .finally(() => setLoading(false))
  }, [])

  async function handleCancel(orderId) {
    const updated = await cancelOrder(orderId)
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...updated } : o)))
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-4">
        <div className="h-8 bg-elevated/60 rounded-full w-24 mb-6 animate-pulse" />
        {Array.from({ length: 3 }).map((_, i) => <SkeletonOrder key={i} />)}
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-100px)] gap-3">
        <p className="text-muted/70 text-sm">{error}</p>
        <button onClick={() => window.location.reload()} className="text-xs text-brand-light/50 hover:text-brand-light transition-colors">
          Retry
        </button>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-100px)] gap-5">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-brand/25 to-violet/20 border border-brand/30 shadow-glow animate-float flex items-center justify-center">
          <svg className="w-8 h-8 text-muted/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <div className="text-center">
          <p className="font-display text-xl font-semibold text-muted/50 mb-1">No orders yet</p>
          <p className="text-muted/50 text-sm">Your order history will appear here.</p>
        </div>
        <Link
          to="/products"
          className="mt-2 px-5 py-2.5 btn-primary text-sm font-semibold rounded-xl"
        >
          Start shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12 animate-fade-up">
      <div className="mb-10">
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight">Orders</h1>
        <p className="text-muted/70 text-sm mt-1.5">
          {orders.length} order{orders.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="stagger flex flex-col gap-3">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} onCancel={handleCancel} />
        ))}
      </div>
    </div>
  )
}
