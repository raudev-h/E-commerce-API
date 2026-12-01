import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register as registerRequest, login as loginRequest } from '../api/auth'
import { useAuth } from '../context/AuthContext'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

export default function Register() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    confirm_password: '',
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await registerRequest(form)
      const { access_token } = await loginRequest(form.email, form.password)
      login(access_token)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative isolate flex items-center justify-center min-h-[calc(100vh-100px)] px-6 py-12 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-[10%] left-[15%] w-80 h-80 rounded-full bg-brand/25 blur-[100px] animate-float" />
        <div className="absolute bottom-[5%] right-[12%] w-72 h-72 rounded-full bg-violet/20 blur-[100px] animate-float-slow" />
      </div>
      <div className="w-full max-w-sm bg-surface/70 backdrop-blur-xl border border-line rounded-3xl p-8 shadow-card animate-scale-in">
        <h1 className="font-display text-4xl font-extrabold text-gradient animate-gradient-x mb-8 text-center">
          Register
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="First name"
              type="text"
              name="first_name"
              value={form.first_name}
              onChange={handleChange}
              required
              placeholder="John"
            />
            <Input
              label="Last name"
              type="text"
              name="last_name"
              value={form.last_name}
              onChange={handleChange}
              required
              placeholder="Doe"
            />
          </div>
          <Input
            label="Email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
            placeholder="••••••••"
          />
          <Input
            label="Confirm password"
            type="password"
            name="confirm_password"
            value={form.confirm_password}
            onChange={handleChange}
            required
            placeholder="••••••••"
          />

          {error && <p className="text-danger text-sm bg-danger/10 border border-danger/30 rounded-lg px-3 py-2 animate-fade-in">{error}</p>}

          <Button type="submit" loading={loading} className="mt-2 py-2.5">
            {loading ? 'Creating account…' : 'Create account'}
          </Button>
        </form>

        <p className="text-center text-muted/80 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-cyan font-medium hover:text-white transition-colors">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}
