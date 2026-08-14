import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import '../pages/Home.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const categoryIcons = {
  'face-care': '✨',
  'body-care': '🧴',
  'makeup': '💄',
  'hair-care': '💇‍♀️',
  'perfumery': '🌸',
  'gifts': '🎁',
}

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/products/featured/`).then(r => r.json()),
      fetch(`${API_URL}/api/categories/`).then(r => r.json()),
    ]).then(([products, cats]) => {
      setFeaturedProducts(products)
      setCategories(cats)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <h1>Откройте свою <br/>естественную красоту</h1>
          <p>
            Коллекция премиальных средств по уходу за кожей и макияжа.
            Бесплатная доставка от 2000 ₽
          </p>
          <div className="hero-buttons">
            <Link to="/catalog" className="btn btn-primary">
              Перейти в каталог
            </Link>
            <Link to="/catalog/gifts" className="btn btn-outline">
              Подарочные наборы
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section>
        <h2 className="section-title">Категории</h2>
        <p className="section-subtitle">Выберите категорию для поиска идеального продукта</p>
        <div className="categories-grid">
          {categories.map(cat => (
            <Link
              to={`/catalog/${cat.slug}`}
              key={cat.id}
              className="category-card"
            >
              <div className="category-icon">
                {categoryIcons[cat.slug] || '🛍️'}
              </div>
              <div className="category-name">{cat.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <h2 className="section-title">Рекомендуемые товары</h2>
        <p className="section-subtitle">Лучший выбор для вашей красоты</p>
        {loading ? (
          <div className="loading"><div className="loading-spinner" /></div>
        ) : (
          <div className="product-grid">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Features */}
      <section className="features">
        <div className="feature">
          <div className="feature-icon">🚚</div>
          <h3>Бесплатная доставка</h3>
          <p>При заказе от 2000 ₽ по всей России</p>
        </div>
        <div className="feature">
          <div className="feature-icon">✨</div>
          <h3>Только оригиналы</h3>
          <p>Гарантия подлинности всей продукции</p>
        </div>
        <div className="feature">
          <div className="feature-icon">🎁</div>
          <h3>Подарки</h3>
          <p>Пробники в каждом заказе бесплатно</p>
        </div>
        <div className="feature">
          <div className="feature-icon">💬</div>
          <h3>Консультации</h3>
          <p>Поможем подобрать уход для вашей кожи</p>
        </div>
      </section>
    </div>
  )
}
