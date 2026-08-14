import { Link } from 'react-router-dom'
import '../index.css'

export default function ProductCard({ product }) {
  const handleAddToCart = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

    try {
      await fetch(`${API_URL}/api/cart/add/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: product.id,
          quantity: 1,
        }),
      })

      const el = document.createElement('div')
      el.className = 'notification'
      el.textContent = '✓ Добавлено в корзину'
      document.body.appendChild(el)
      setTimeout(() => el.remove(), 3000)
    } catch {
      console.error('Error adding to cart')
    }
  }

  return (
    <Link to={`/product/${product.slug}`} className="product-card">
      <div className="product-card-image">
        <div className="placeholder-img">🧴</div>
        {product.discount > 0 && (
          <span className="product-badge badge-sale">-{product.discount}%</span>
        )}
        {product.is_featured && !product.discount && (
          <span className="product-badge badge-featured">Хит</span>
        )}
      </div>

      <div className="product-card-body">
        {product.category && (
          <div className="product-card-category">{product.category.name}</div>
        )}
        <h3 className="product-card-title">{product.name}</h3>

        <div className="product-card-price">
          <span className="price-current">{product.price.toFixed(2)} ₽</span>
          {product.old_price && (
            <span className="price-old">{product.old_price.toFixed(2)} ₽</span>
          )}
        </div>

        <div className="product-card-actions">
          <button className="add-to-cart-btn" onClick={handleAddToCart}>
            В корзину
          </button>
        </div>
      </div>
    </Link>
  )
}
