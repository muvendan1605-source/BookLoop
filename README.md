<<<<<<< HEAD
# 📚 BookLoop — Second-Hand Books Buy & Sell

A modern, full-stack marketplace where readers buy and sell pre-loved books.
Premium, responsive UI with a complete REST API design.

> **This repository contains two parts:**
> 1. **`/src`** — a fully working **React** frontend (live demo) with a mock API
>    layer (`src/lib/api.ts`) that uses `localStorage` so the app runs standalone.
> 2. **`/backend`** — the production **Django REST Framework + MySQL** backend
>    that implements the exact same API contract. Swap the mock calls in
>    `src/lib/api.ts` for `fetch()` calls to go live — component code is unchanged.

---

## ✨ Features

### Authentication
- Email + password **registration & login**
- **JWT** authentication (SimpleJWT) with access/refresh tokens
- User **profile page** with editable details
- **Logout** + protected routes

### Selling
- Add listings with **image upload**, title, author, category, condition
  (New / Good / Used), price, description, location & contact
- **Edit** and **delete** your own listings

### Buying
- Browse with **search** + filters by **category, price, condition, location**
- **Sorting** (newest, price, A–Z)
- Rich **book detail page** with related books
- **Contact seller** & **send buy request**
- **Wishlist / favorites** (one-tap heart)

### Dashboard
- Overview stats · My listings · Books sold · Incoming buy requests
  (accept / decline / mark sold) · My purchases · Wishlist

### UX
- Premium Tailwind design, glassy sticky navbar, animations, skeletons,
  toasts, fully responsive (mobile → desktop), card-based listings.

---

## 🛠 Tech Stack

| Layer     | Technology                                            |
|-----------|-------------------------------------------------------|
| Frontend  | React + TypeScript, React Router, Tailwind CSS, Vite  |
| Backend   | Python, Django, Django REST Framework, SimpleJWT      |
| Database  | MySQL (relational schema in `backend/schema.sql`)     |

> The frontend uses **Tailwind CSS** (utility-first) to achieve the premium
> Bootstrap-style component look while remaining lightweight and reliable.

---

## 🚀 Frontend — run the live demo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
```

**Demo account:** `aarav@book.loop` / `demo1234` (or click "Use demo account").

---

## 🐍 Backend — Django + MySQL setup

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# 1. Create the MySQL database
mysql -u root -p < schema.sql        # or just: CREATE DATABASE bookloop;

# 2. Configure env (.env): SECRET_KEY, DB_NAME, DB_USER, DB_PASSWORD ...

# 3. Migrate & run
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver           # http://localhost:8000
```

### Connecting frontend → backend
In `src/lib/api.ts`, replace the `localStorage` helpers with `fetch` calls to
`http://localhost:8000/api/...`, attaching `Authorization: Bearer <access>`.

---

## 🔌 REST API Endpoints

| Method | Endpoint                          | Description                       |
|--------|-----------------------------------|-----------------------------------|
| POST   | `/api/auth/register/`             | Register, returns JWT             |
| POST   | `/api/auth/login/`                | Login, returns access/refresh     |
| POST   | `/api/auth/refresh/`              | Refresh access token              |
| GET/PUT| `/api/auth/profile/`              | Get / update current user         |
| GET    | `/api/categories/`                | List categories                   |
| GET    | `/api/books/`                     | List + `q,category,condition,location,max_price,ordering` |
| POST   | `/api/books/`                     | Create listing (owner)            |
| GET    | `/api/books/{id}/`                | Book detail                       |
| PUT/PATCH/DELETE | `/api/books/{id}/`      | Update / delete (owner only)      |
| GET    | `/api/books/mine/`               | My listings                       |
| GET    | `/api/wishlist/`                  | My wishlist                       |
| POST   | `/api/wishlist/toggle/`           | Add/remove favorite               |
| GET    | `/api/requests/?role=buying`      | My purchase requests              |
| GET    | `/api/requests/?role=selling`     | Incoming requests                 |
| POST   | `/api/requests/`                  | Send buy request                  |
| PATCH  | `/api/requests/{id}/status/`      | Accept / decline / complete       |

---

## 🗄 Database Schema

Tables: **users**, **categories**, **books**, **wishlist**, **book_requests**.
Full DDL with foreign keys & indexes in [`backend/schema.sql`](backend/schema.sql).

```
users ─< books >─ categories
users ─< wishlist >─ books
users ─< book_requests >─ books   (buyer + seller FKs)
```

---

## 📁 Project Structure

```
├── src/                      # React frontend
│   ├── components/           # Navbar, Footer, BookCard, Logo, ProtectedRoute
│   ├── context/              # AuthContext, ToastContext
│   ├── hooks/                # useWishlist
│   ├── lib/                  # api (mock), seed, categories
│   ├── pages/                # Home, Browse, BookDetails, Login, Signup,
│   │                         #   SellBook, Dashboard, Profile
│   ├── types.ts              # Shared TS models
│   └── App.tsx               # Routes + providers
└── backend/                  # Django REST API
    ├── api/                  # models, serializers, views, urls
    ├── bookloop/             # settings, urls
    ├── schema.sql            # MySQL DDL
    └── requirements.txt
```

Built with care for book lovers. 📖
=======
# BookLoop
Second-hand books marketplace developed using React, Django REST Framework, and MySQL with buy/sell features and secure authentication.
>>>>>>> 0de1e1f541f2fc7ab8ae23f6f8d21c530df4e4f6
