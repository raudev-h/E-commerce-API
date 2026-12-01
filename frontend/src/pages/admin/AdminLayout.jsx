import { NavLink, Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function AdminLayout() {
  const { user } = useAuth()

  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 flex gap-8 animate-fade-up">
      <aside className="w-52 shrink-0 self-start sticky top-[116px] bg-surface/70 backdrop-blur-xl border border-line rounded-2xl p-4 shadow-card">
        <p className="text-xs font-semibold uppercase tracking-widest text-gradient mb-4 px-3">
          Admin
        </p>
        <nav className="flex flex-col gap-1">
          <NavLink
            to="/admin/products"
            className={({ isActive }) =>
              `px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-brand/30 to-brand/5 text-white font-medium shadow-glow ring-1 ring-brand/40'
                  : 'text-muted hover:text-white hover:bg-elevated/60 hover:translate-x-0.5'
              }`
            }
          >
            Products
          </NavLink>
          <NavLink
            to="/admin/users"
            className={({ isActive }) =>
              `px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-brand/30 to-brand/5 text-white font-medium shadow-glow ring-1 ring-brand/40'
                  : 'text-muted hover:text-white hover:bg-elevated/60 hover:translate-x-0.5'
              }`
            }
          >
            Users
          </NavLink>
          <NavLink
            to="/admin/categories"
            className={({ isActive }) =>
              `px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-brand/30 to-brand/5 text-white font-medium shadow-glow ring-1 ring-brand/40'
                  : 'text-muted hover:text-white hover:bg-elevated/60 hover:translate-x-0.5'
              }`
            }
          >
            Categories
          </NavLink>
          <NavLink
            to="/admin/reports"
            className={({ isActive }) =>
              `px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-brand/30 to-brand/5 text-white font-medium shadow-glow ring-1 ring-brand/40'
                  : 'text-muted hover:text-white hover:bg-elevated/60 hover:translate-x-0.5'
              }`
            }
          >
            Reports
          </NavLink>
        </nav>
      </aside>

      <div className="flex-1 min-w-0">
        <Outlet />
      </div>
    </div>
  )
}
