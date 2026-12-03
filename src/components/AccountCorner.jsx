import { Link } from 'react-router-dom'
import loginBottom from '../assets/login-bottom.svg'
import loginTop from '../assets/login-top.svg'
import { useAuth } from '../state/AuthContext'
import { useCart } from '../state/CartContext'
import './AccountCorner.css'

export default function AccountCorner({ placement = 'bottom' }) {
  const { isAuthenticated, user } = useAuth()
  const { count } = useCart()
  const label = isAuthenticated ? user?.first_name || 'Мій кабінет' : 'Вхід/реєстрація'

  return (
    <div className={`account-corner account-corner--${placement}`}>
      {count > 0 && (
        <Link className="account-corner__cart" to="/cart">
          Кошик · {count}
        </Link>
      )}
      <Link className="account-corner__login" to={isAuthenticated ? '/account' : '/login'}>
        <span className="account-corner__label">{label}</span>
        <span className="account-corner__icon" aria-hidden>
          <img className="account-corner__icon-top" src={loginTop} alt="" />
          <img className="account-corner__icon-bottom" src={loginBottom} alt="" />
        </span>
      </Link>
    </div>
  )
}
