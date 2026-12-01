export default function Button({ children, type = 'button', disabled, loading, variant = 'primary', className = '', ...props }) {
  const base = 'flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed'

  const variants = {
    primary: 'btn-primary text-white',
    secondary: 'border border-line bg-elevated/40 text-ink/80 hover:text-white hover:border-brand/60 hover:bg-brand/10',
    ghost: 'text-muted hover:text-white',
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
      )}
      {children}
    </button>
  )
}
