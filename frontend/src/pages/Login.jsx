import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login as loginRequest } from '../api/auth'
import { useAuth } from '../context/AuthContext'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const data = await loginRequest(email, password)
      login(data.access_token)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials')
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
          Login
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
          />

          {error && <p className="text-danger text-sm bg-danger/10 border border-danger/30 rounded-lg px-3 py-2 animate-fade-in">{error}</p>}

          <Button type="submit" loading={loading} className="mt-2 py-2.5">
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <p className="text-center text-muted/80 text-sm mt-6">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-cyan font-medium hover:text-white transition-colors">
            Register
          </Link>
        </p>
      </div>
    </div>
  )
}
