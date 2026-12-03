import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import { useAuth } from '../state/AuthContext'
import './Forms.css'

const EMPTY = { email: '', password: '', first_name: '', last_name: '' }

export default function Login() {
  const { isAuthenticated, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const redirectTo = location.state?.from ?? '/account'
  if (isAuthenticated && !busy) return <Navigate to={redirectTo} replace />

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'login') await login({ email: form.email, password: form.password })
      else await register(form)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  const fieldError = (field) => error?.field === field && <span className="form-error">{error.message}</span>

  return (
    <PageLayout title={mode === 'login' ? 'Вхід' : 'Реєстрація'}>
      <form className="form" onSubmit={submit}>
        <div className="form__tabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode === 'login'} onClick={() => setMode('login')}>
            Вхід
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => setMode('register')}
          >
            Реєстрація
          </button>
        </div>

        {mode === 'register' && (
          <>
            <label className="form__field">
              Ім’я
              <input value={form.first_name} onChange={update('first_name')} required autoComplete="given-name" />
              {fieldError('first_name')}
            </label>
            <label className="form__field">
              Прізвище
              <input value={form.last_name} onChange={update('last_name')} required autoComplete="family-name" />
              {fieldError('last_name')}
            </label>
          </>
        )}
        <label className="form__field">
          Пошта
          <input type="email" value={form.email} onChange={update('email')} required autoComplete="email" />
          {fieldError('email')}
        </label>
        <label className="form__field">
          Пароль
          <input
            type="password"
            value={form.password}
            onChange={update('password')}
            required
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
          {fieldError('password')}
        </label>

        {error && !error.field && <p className="form-error">{error.message}</p>}

        <button type="submit" className="pill-button form__submit" disabled={busy}>
          {mode === 'login' ? 'Увійти' : 'Зареєструватися'}
        </button>
      </form>
    </PageLayout>
  )
}
