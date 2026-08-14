import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="logo">Top<span>Beauty</span></div>
          <p>
            Ваш надёжный магазин косметики и средств по уходу.
            Только качественная продукция с заботой о вашей красоте.
          </p>
        </div>

        <div className="footer-col">
          <h4>Каталог</h4>
          <ul>
            <li><Link to="/catalog/face-care">Уход за лицом</Link></li>
            <li><Link to="/catalog/body-care">Уход за телом</Link></li>
            <li><Link to="/catalog/makeup">Макияж</Link></li>
            <li><Link to="/catalog/hair-care">Уход за волосами</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Информация</h4>
          <ul>
            <li><Link to="#">О нас</Link></li>
            <li><Link to="#">Доставка</Link></li>
            <li><Link to="#">Возврат</Link></li>
            <li><Link to="#">Контакты</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Контакты</h4>
          <ul>
            <li>📞 +7 (999) 123-45-67</li>
            <li>✉️ info@topbeauty.ru</li>
            <li>📍 Москва, ул. Красоты, 1</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        © 2025 TopBeauty. Все права защищены.
      </div>
    </footer>
  )
}
