import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { authApi } from '@/api/services'
import { useAuthStore } from '@/context/authStore'
import { getErrorMessage } from '@/utils'
import toast from 'react-hot-toast'
import './AuthPages.css'

export function LoginPage() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const { setAuth } = useAuthStore()
  const from      = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/'

  const [form, setForm]     = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await authApi.login(form)
      setAuth(res.user, res.token)
      toast.success(`Welcome back, ${res.user.fullName.split(' ')[0]}`)
      navigate(from, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-page__panel">
        <Link to="/" className="auth-page__logo">Estatly<span className="auth-page__logo-dot" /></Link>
        <h1 className="auth-page__title">Welcome back</h1>
        <p className="auth-page__sub">Sign in to your account to continue</p>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-form__error">{error}</div>}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" required autoComplete="email"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" required autoComplete="current-password"
              value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? <><span className="spinner" />Signing in...</> : 'Sign In'}
          </button>
        </form>

        <p className="auth-page__switch">
          Don't have an account? <Link to="/register">Create one</Link>
        </p>
      </div>
      <div className="auth-page__visual" />
    </div>
  )
}

export function RegisterPage() {
  const navigate    = useNavigate()
  const { setAuth } = useAuthStore()

  const [form, setForm]     = useState({ email: '', fullName: '', password: '', role: 'Buyer', countryCode: 'GB', phone: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await authApi.register(form)
      setAuth(res.user, res.token)
      toast.success(`Welcome to Estatly, ${res.user.fullName.split(' ')[0]}!`)
      navigate('/')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-page__panel">
        <Link to="/" className="auth-page__logo">Estatly<span className="auth-page__logo-dot" /></Link>
        <h1 className="auth-page__title">Create your account</h1>
        <p className="auth-page__sub">Join London's premium property marketplace</p>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-form__error">{error}</div>}

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" type="text" required autoComplete="name"
              value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" required autoComplete="email"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" required minLength={8} autoComplete="new-password"
              value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            <span className="form-hint">Minimum 8 characters</span>
          </div>

          <div className="form-group">
            <label className="form-label">Phone (optional)</label>
            <input className="form-input" type="tel" autoComplete="tel"
              value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>

          <div className="form-group">
            <label className="form-label">I want to</label>
            <div className="auth-form__role-group">
              {['Buyer', 'Seller', 'Both'].map(role => (
                <button
                  key={role} type="button"
                  className={`auth-form__role-btn ${form.role === role ? 'auth-form__role-btn--active' : ''}`}
                  onClick={() => setForm(f => ({ ...f, role }))}
                >
                  {role === 'Both' ? 'Buy & Sell' : role}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? <><span className="spinner" />Creating account...</> : 'Create Account'}
          </button>
        </form>

        <p className="auth-page__switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
      <div className="auth-page__visual" />
    </div>
  )
}
