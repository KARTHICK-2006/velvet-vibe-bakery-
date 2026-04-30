# VelvetVibe — Local Development Guide

## Prerequisites
- **Node.js** 20+ and **npm**
- **Docker Desktop** (for PostgreSQL + MailHog)

---

## 🚀 Quick Start

### 1. Start Infrastructure
```bash
docker compose up -d
```
This starts:
- **PostgreSQL** on `localhost:5432` (auto-loads `schema.sql`)
- **MailHog** on `localhost:8025` (web UI) / `localhost:1025` (SMTP)

### 2. Install Dependencies
```bash
npm install
```

### 3. Push Drizzle Schema
```bash
npx drizzle-kit push
```

### 4. Start Development Server
```bash
npm run dev
```
- **Frontend** → [http://localhost:5173](http://localhost:5173)
- **Backend API** → [http://localhost:5000](http://localhost:5000)
- **MailHog UI** → [http://localhost:8025](http://localhost:8025)

---

## 🔑 Login Routes

| Role | URL | Registration |
|------|-----|-------------|
| Customer | `/auth` | Sign up as `ROLE_CUSTOMER` |
| Partner (Bakery Owner) | `/partner/login` | Sign up as `ROLE_BUSINESS` |
| Admin | `/admin` | Use existing admin account |

---

## 📁 Project Structure
```
├── client/                 # React frontend (Vite)
│   └── src/
│       ├── components/     # UI + layout components
│       ├── hooks/          # TanStack Query hooks
│       ├── lib/            # Utilities (currency.ts, queryClient.ts)
│       ├── pages/          # Route pages
│       └── store/          # Zustand cart store
├── server/                 # Express backend
│   ├── index.ts            # Entry point, CORS, static serving
│   ├── routes.ts           # API routes + WebSocket
│   ├── storage.ts          # Drizzle ORM data access
│   └── db.ts               # PostgreSQL connection
├── shared/                 # Shared types & route definitions
├── uploads/                # Local file storage (multer)
├── .env                    # Environment variables
├── docker-compose.yml      # PostgreSQL + MailHog
└── schema.sql              # Database schema (auto-loaded by Docker)
```

---

## 💱 Currency
All prices are displayed in **INR (₹)** using `formatCurrency()` from `client/src/lib/currency.ts`.

---

## 🛑 Stop Services
```bash
docker compose down        # Stop containers (keep data)
docker compose down -v     # Stop + delete data volumes
```
