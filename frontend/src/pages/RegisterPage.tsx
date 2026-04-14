import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../api/client'
import { useAuthStore } from '../store/auth'
import s from './Auth.module.css'

export default function RegisterPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((st) => st.setAuth)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)
    try {
      const data = await register(form)
      setAuth(data.user, data.token)
      navigate('/projects')
    } catch (err: any) {
      const resp = err.response?.data
      if (resp?.fields) setErrors(resp.fields)
      else setErrors({ general: resp?.error || 'Registration failed' })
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
        <div className={s.hero}>Create your<br />workspace.</div>
        <div className={s.sub}>Join TaskFlow and start shipping faster.</div>
        <div className={s.footer}>TaskFlow · Take-home assignment</div>
      </div>
      <div className={s.right}>
        <form className={s.card} onSubmit={handleSubmit}>
          <div className={s.cardTitle}>Create account</div>
          <div className={s.cardSub}>Get started for free</div>
          {['name','email','password'].map((field) => (
            <div className={s.field} key={field}>
              <label className={s.label}>{field === 'name' ? 'Full name' : field === 'email' ? 'Email address' : 'Password'}</label>
              <input
                className={s.input}
                type={field === 'password' ? 'password' : field === 'email' ? 'email' : 'text'}
                placeholder={field === 'password' ? 'Min 8 characters' : ''}
                value={(form as any)[field]}
                onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                required
              />
              {errors[field] && <span style={{ fontSize: 11, color: 'var(--rdt)', marginTop: 4 }}>{errors[field]}</span>}
            </div>
          ))}
          {errors.general && <div className={s.error}>{errors.general}</div>}
          <button className={s.btn} type="submit" disabled={loading}>
            {loading ? 'Creating…' : 'Create account'}
          </button>
          <div className={s.hint}>
            Have an account? <Link to="/login" className={s.hintLink}>Sign in →</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
