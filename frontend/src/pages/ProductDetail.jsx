import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import './ProductDetail.css'
import '../index.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function ProductDetail() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    fetchProduct()
  }, [slug])

  const fetchProduct = async () => {
    try {
      const res = await fetch(`${API_URL}/api/products/${slug}/`)
      const data = await res.json()
      setProduct(data)
    } catch {
      console.error('Product not found')
    }
    setLoading(false)
  }

  const handleAddToCart = async () => {
    setAdding(true)
    try {
      await fetch(`${API_URL}/api/cart/add/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: product.id,
          quantity: quantity,
        }),
      })
      showNotification('Товар добавлен в корзину!')
    } catch {
      console.error('Error adding to cart')
    }
    setAdding(false)
  }

  const showNotification = (message) => {
    const el = document.createElement('div')
    el.className = 'notification'
    el.textContent = message
    document.body.appendChild(el)
    setTimeout(() => el.remove(), 3000)
  }

  if (loading) {
    return (
      <div className="product-detail">
        <div className="loading"><div className="loading-spinner" /></div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="product-detail" style={{ textAlign: 'center', padding: '80px 0' }}>
        <h2>Товар не найден</h2>
        <Link to="/catalog" className="btn btn-primary" style={{ marginTop: '20px' }}>
          Вернуться в каталог
        </Link>
      </div>
    )
  }

  return (
    <div className="product-detail">
      <div style={{ marginBottom: '24px' }}>
        <Link to="/catalog" style={{ color: 'var(--color-text-light)', fontSize: '0.9rem' }}>
          ← Назад в каталог
        </Link>
      </div>

      <div className="product-detail-grid">
        <div className="product-gallery">
          <div className="product-gallery-image">
            <div className="placeholder-img">🧴</div>
          </div>
        </div>

        <div className="product-info">
          {product.category && (
            <div className="category-label">{product.category.name}</div>
          )}
          <h1>{product.name}</h1>

          <p className="description">{product.description}</p>

          <div className="price-block">
            <span className="current">{product.price.toFixed(2)} ₽</span>
            {product.old_price && (
              <span className="old">{product.old_price.toFixed(2)} ₽</span>
            )}
            {product.discount > 0 && (
              <span className="product-badge badge-sale" style={{ position: 'static' }}>
                -{product.discount}%
              </span>
            )}
          </div>

          <div className="quantity-selector">
            <label>Количество:</label>
            <div className="qty-controls">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
              <input type="number" value={quantity} readOnly min="1" max={product.stock} />
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button>
            </div>
          </div>

          <button
            className="btn btn-primary"
            style={{ width: '100%', padding: '16px', fontSize: '1.05rem' }}
            onClick={handleAddToCart}
            disabled={adding || product.stock === 0}
          >
            {adding ? 'Добавлено ✓' : product.stock > 0 ? 'Добавить в корзину' : 'Нет в наличии'}
          </button>

          {product.stock > 0 && product.stock <= 10 && (
            <p style={{ marginTop: '12px', color: 'var(--color-warning)', fontSize: '0.9rem' }}>
              ⚠️ Осталось мало: {product.stock} шт.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
