import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../api/client'
import { useAuthStore } from '../store/auth'
import s from './Auth.module.css'

export default function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((st) => st.setAuth)
  const [form, setForm] = useState({ email: 'test@example.com', password: 'password123' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await login(form)
      setAuth(data.user, data.token)
      navigate('/projects')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={s.wrap}>
      <div className={s.left}>
        <div className={s.brand}>
          <div className={s.brandIcon}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="#fff">
              <path d="M2 2h5v5H2zm7 0h5v5H9zM2 9h5v5H2zm7 2h2v2H9zm3 0h2v2h-2zm0-3h2v2h-2zm-3 0h2v2H9z"/>
            </svg>
          </div>
          <span className={s.brandName}>TaskFlow</span>
        </div>
        <div className={s.hero}>Ship projects.<br />Stay aligned.</div>
        <div className={s.sub}>Built for teams that execute, not just plan.</div>
        <div className={s.features}>
          {['JWT auth · bcrypt hashing', 'Kanban board with filters', 'Priority + assignee tracking', 'Docker-ready · PostgreSQL'].map(f => (
            <div className={s.feat} key={f}><div className={s.featDot} />{f}</div>
          ))}
        </div>
        <div className={s.footer}>TaskFlow · Take-home assignment</div>
      </div>

      <div className={s.right}>
        <form className={s.card} onSubmit={handleSubmit}>
          <div className={s.cardTitle}>Welcome back</div>
          <div className={s.cardSub}>Sign in to your workspace</div>

          <div className={s.seedHint}>
            <div className={s.seedDot} />
            Seed creds pre-filled — just click Sign in
          </div>

          <div className={s.field}>
            <label className={s.label}>Email address</label>
            <input
              className={s.input}
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
          </div>
          <div className={s.field}>
            <label className={s.label}>Password</label>
            <input
              className={s.input}
              type="password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>

          {error && <div className={s.error}>{error}</div>}

          <button className={s.btn} type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          <div className={s.hint}>
            No account? <Link to="/register" className={s.hintLink}>Create one →</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
