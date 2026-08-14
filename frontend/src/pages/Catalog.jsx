import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import './Catalog.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const categoryIcons = {
  'face-care': '✨',
  'body-care': '🧴',
  'makeup': '💄',
  'hair-care': '💇‍♀️',
  'perfumery': '🌸',
  'gifts': '🎁',
}

export default function Catalog() {
  const { categorySlug } = useParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: '',
    category: categorySlug || '',
    minPrice: '',
    maxPrice: '',
  })

  useEffect(() => {
    fetchData()
  }, [categorySlug])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [productsRes, catsRes] = await Promise.all([
        fetch(`${API_URL}/api/products/`),
        fetch(`${API_URL}/api/categories/`),
      ])
      const productsData = await productsRes.json()
      const catsData = await catsRes.json()
      setProducts(productsData)
      setCategories(catsData)
    } catch {
      setProducts([])
      setCategories([])
    }
    setLoading(false)
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({ ...prev, [name]: value }))
  }

  const applyFilters = () => {
    let url = `${API_URL}/api/products/?`
    if (filters.category) url += `category=${filters.category}&`
    if (filters.search) url += `search=${encodeURIComponent(filters.search)}&`
    if (filters.minPrice) url += `min_price=${filters.minPrice}&`
    if (filters.maxPrice) url += `max_price=${filters.maxPrice}&`

    fetch(url).then(r => r.json()).then(setProducts).catch(() => setProducts([]))
  }

  const categoryNames = {}
  categories.forEach(cat => { categoryNames[cat.slug] = cat.name })

  return (
    <div className="catalog-page">
      <div className="catalog-layout">
        {/* Filters Sidebar */}
        <aside className="filters">
          <h3>Фильтры</h3>

          <div className="filter-group">
            <label>Поиск</label>
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Название товара..."
            />
          </div>

          <div className="filter-group">
            <label>Категория</label>
            <label className="filter-checkbox">
              <input
                type="radio"
                name="category"
                value=""
                checked={filters.category === ''}
                onChange={handleFilterChange}
              />
              <span>Все</span>
            </label>
            {categories.map(cat => (
              <label key={cat.id} className="filter-checkbox">
                <input
                  type="radio"
                  name="category"
                  value={cat.slug}
                  checked={filters.category === cat.slug}
                  onChange={handleFilterChange}
                />
                <span>{cat.name}</span>
              </label>
            ))}
          </div>

          <div className="filter-group">
            <label>Цена от (₽)</label>
            <input
              type="number"
              name="minPrice"
              value={filters.minPrice}
              onChange={handleFilterChange}
              placeholder="0"
            />
          </div>

          <div className="filter-group">
            <label>Цена до (₽)</label>
            <input
              type="number"
              name="maxPrice"
              value={filters.maxPrice}
              onChange={handleFilterChange}
              placeholder="10000"
            />
          </div>

          <button className="btn btn-primary" style={{ width: '100%' }} onClick={applyFilters}>
            Применить
          </button>
        </aside>

        {/* Products */}
        <div className="catalog-products">
          <div className="catalog-header">
            <h1>
              {categorySlug
                ? categoryNames[categorySlug] || 'Каталог'
                : 'Каталог'}
            </h1>
            <span className="results-count">{products.length} товаров</span>
          </div>

          {loading ? (
            <div className="loading"><div className="loading-spinner" /></div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-light)' }}>
              <p style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</p>
              <p>Товары не найдены</p>
            </div>
          ) : (
            <div className="product-grid">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
