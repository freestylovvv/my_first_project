import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Checkout.css'
import '../index.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Checkout() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const res = await fetch(`${API_URL}/api/orders/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        showNotification('Заказ успешно оформлен! 🎉')
        navigate('/')
      } else {
        showNotification('Ошибка при оформлении заказа')
      }
    } catch {
      showNotification('Ошибка сети. Попробуйте позже.')
    }

    setSubmitting(false)
  }

  const showNotification = (message) => {
    const el = document.createElement('div')
    el.className = 'notification'
    el.textContent = message
    document.body.appendChild(el)
    setTimeout(() => el.remove(), 3000)
  }

  return (
    <div className="checkout-page">
      <h1 className="section-title">Оформление заказа</h1>

      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Контактные данные</h2>

          <div className="form-row">
            <div className="form-group">
              <label>Имя *</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                placeholder="Иван"
              />
            </div>
            <div className="form-group">
              <label>Фамилия *</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                placeholder="Иванов"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="ivan@example.com"
              />
            </div>
            <div className="form-group">
              <label>Телефон *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="+7 (999) 123-45-67"
              />
            </div>
          </div>

          <h2 style={{ marginTop: '32px' }}>Адрес доставки</h2>

          <div className="form-group">
            <label>Адрес *</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              placeholder="Город, улица, дом, квартира"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '16px', fontSize: '1.05rem', marginTop: '16px' }}
            disabled={submitting}
          >
            {submitting ? 'Оформление...' : 'Подтвердить заказ'}
          </button>
        </form>

        {/* Order summary sidebar */}
        <div className="cart-summary">
          <h3>Ваш заказ</h3>
          <div style={{ padding: '16px', background: 'var(--color-secondary)', borderRadius: 'var(--radius-sm)', marginBottom: '20px' }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>
              📦 Доставка бесплатна при заказе от 2000 ₽
            </p>
          </div>
          <div style={{ padding: '16px', background: 'var(--color-secondary)', borderRadius: 'var(--radius-sm)', marginBottom: '20px' }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>
              💳 Оплата при получении
            </p>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-light)' }}>
            После оформления с вами свяжется менеджер для подтверждения заказа.
          </p>
        </div>
      </div>
    </div>
  )
}
