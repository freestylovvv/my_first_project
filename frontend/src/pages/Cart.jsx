import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Cart.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Cart() {
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchCart()
  }, [])

  const fetchCart = async () => {
    try {
      const res = await fetch(`${API_URL}/api/cart/`)
      const data = await res.json()
      setCart(data)
    } catch {
      setCart({ items: [] })
    }
    setLoading(false)
  }

  const removeFromCart = async (itemId) => {
    try {
      await fetch(`${API_URL}/api/cart/items/${itemId}/remove/`, { method: 'DELETE' })
      fetchCart()
    } catch {
      console.error('Error removing item')
    }
  }

  if (loading) {
    return (
      <div className="cart-page">
        <div className="loading"><div className="loading-spinner" /></div>
      </div>
    )
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-empty">
          <div className="cart-empty-icon">🛒</div>
          <h2>Корзина пуста</h2>
          <p>Добавьте товары из каталога</p>
          <Link to="/catalog" className="btn btn-primary">
            Перейти в каталог
          </Link>
        </div>
      </div>
    )
  }

  const totalPrice = cart.items.reduce((sum, item) => sum + item.total_price, 0)

  return (
    <div className="cart-page">
      <h1 className="section-title">Корзина</h1>

      <div className="cart-grid">
        <div className="cart-items">
          {cart.items.map(item => (
            <div key={item.id} className="cart-item">
              <div className="cart-item-image">🧴</div>
              <div className="cart-item-info">
                <Link to={`/product/${item.product.slug}`}>
                  <h4>{item.product.name}</h4>
                </Link>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-light)' }}>
                  Кол-во: {item.quantity}
                </p>
                <div className="item-price">{item.total_price.toFixed(2)} ₽</div>
              </div>
              <button
                className="cart-item-remove"
                onClick={() => removeFromCart(item.id)}
                title="Удалить"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Итого</h3>
          <div className="summary-row">
            <span>Товары ({cart.items.reduce((s, i) => s + i.quantity, 0)})</span>
            <span>{totalPrice.toFixed(2)} ₽</span>
          </div>
          <div className="summary-row">
            <span>Доставка</span>
            <span style={{ color: totalPrice >= 2000 ? 'var(--color-success)' : 'var(--color-text)' }}>
              {totalPrice >= 2000 ? 'Бесплатно' : '350 ₽'}
            </span>
          </div>
          <div className="summary-row total">
            <span>К оплате</span>
            <span>{(totalPrice + (totalPrice >= 2000 ? 0 : 350)).toFixed(2)} ₽</span>
          </div>
          <Link to="/checkout" className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }}>
            Оформить заказ
          </Link>
        </div>
      </div>
    </div>
  )
}
