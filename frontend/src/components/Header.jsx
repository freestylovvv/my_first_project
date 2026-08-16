import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import './Header.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Header() {
  const [cartCount, setCartCount] = useState(0)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    fetchCartCount()
  }, [])

  const fetchCartCount = async () => {
    try {
      const res = await fetch(`${API_URL}/api/cart/`)
      const data = await res.json()
      const total = data.items.reduce((sum, item) => sum + item.quantity, 0)
      setCartCount(total)
    } catch {
      setCartCount(0)
    }
  }

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          Top<span>Beauty</span>
        </Link>

        <nav className="nav-links">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
            Главная
          </Link>
          <Link to="/catalog" className={location.pathname.includes('/catalog') ? 'active' : ''}>
            Каталог
          </Link>
          <Link to="/cart" className={location.pathname === '/cart' ? 'active' : ''}>
            Корзина
          </Link>
        </nav>

        <div className="header-actions">
          <Link to="/cart" className="cart-link">
            🛒
            {cartCount > 0 && (
              <span className="cart-count">{cartCount}</span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}
