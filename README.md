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

