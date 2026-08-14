# Top Beauty — Интернет-магазин косметики

Проект для тренировки деплоя fullstack-приложений.

## Стек технологий

- **Backend:** Django 4 + Django REST Framework
- **Frontend:** React 18 + Vite
- **База данных:** PostgreSQL 15
- **Контейнеризация:** Docker + Docker Compose

## Структура проекта

```
top-beauty/
├── backend/              # Django backend
│   ├── config/           # Настройки проекта
│   ├── products/         # Приложение товаров
│   │   ├── fixtures/     # Начальные данные
│   ├── manage.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/             # React frontend
│   ├── src/
│   │   ├── components/   # Компоненты
│   │   ├── pages/        # Страницы
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── .gitignore
```

## Быстрый старт

### 1. Запуск через Docker Compose

```bash
docker compose up
```

Это запустит:
- **PostgreSQL** — порт 5432
- **Django API** — http://localhost:8000
- **React** — http://localhost:5173

### 2. Локальный запуск

#### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py loaddata products/fixtures/categories.json
python manage.py loaddata products/fixtures/products.json
python manage.py runserver
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/categories/` | Список категорий |
| GET | `/api/categories/<slug>/` | Детали категории |
| GET | `/api/products/` | Список товаров (с фильтрами) |
| GET | `/api/products/<slug>/` | Детали товара |
| GET | `/api/products/featured/` | Рекомендуемые товары |
| GET | `/api/cart/` | Корзина |
| POST | `/api/cart/add/` | Добавить в корзину |
| DELETE | `/api/cart/items/<id>/remove/` | Удалить из корзины |
| GET | `/api/orders/` | Список заказов |
| POST | `/api/orders/` | Создать заказ |

### Фильтры товаров

```
GET /api/products/?category=face-care&search=крем&min_price=500&max_price=2000
```

## Фикстуры

Проект поставляется с начальными данными:
- 6 категорий (уход за лицом, телом, макияж, волосы, парфюмерия, наборы)
- 16 товаров с ценами и описаниями

Для загрузки:
```bash
python manage.py loaddata products/fixtures/categories.json
python manage.py loaddata products/fixtures/products.json
```

## Админ-панель

```bash
python manage.py createsuperuser
# Перейти на http://localhost:8000/admin/
```

## Цели проекта

Этот проект создан для тренировки:
- Деплоя fullstack-приложений
- Работы с Docker и Docker Compose
- Настройки CI/CD пайплайнов
- Развёртывания на VPS (Ubuntu + Nginx + Gunicorn)
- Работы с PostgreSQL
- Настройки HTTPS (Let's Encrypt)
