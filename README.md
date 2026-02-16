# Gold Shop Backend

Node.js + Express + SQLite (`better-sqlite3`) asosida yozilgan backend.

## Imkoniyatlar
- Auth: register/login/me (JWT)
- Admin panel API:
  - userlarni ko\'rish
  - userni admin qilish yoki userga qaytarish
  - banner CRUD
  - yangilik CRUD
  - tilla e\'lon CRUD
- Public API:
  - bannerlar ro\'yxati
  - yangiliklar ro\'yxati va detail
  - tilla e\'lonlari ro\'yxati + filter/pagination
  - tilla detail (bir nechta rasmlar bilan)
- User API:
  - sevimlilarga qo\'shish/o\'chirish
  - savatchaga qo\'shish/o\'chirish/yangilash/tozalash
- Swagger docs: `/docs`

## O\'rnatish
```bash
npm install
cp .env.example .env
npm run dev
```

## Muhim endpointlar
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/golds`
- `GET /api/golds/:id`
- `POST /api/golds` (admin)
- `PUT /api/golds/:id` (admin)
- `DELETE /api/golds/:id` (admin)
- `GET /api/news`
- `POST /api/news` (admin)
- `GET /api/banners`
- `POST /api/banners` (admin)
- `GET /api/favorites` (auth)
- `POST /api/favorites/:goldId` (auth)
- `GET /api/cart` (auth)
- `POST /api/cart` (auth)

## Default admin
`.env` bo\'yicha birinchi ishga tushishda admin user avtomatik yaratiladi:
- Email: `ADMIN_EMAIL`
- Parol: `ADMIN_PASSWORD`

## Swagger
Server ishga tushgach:
- `http://localhost:4000/docs`
