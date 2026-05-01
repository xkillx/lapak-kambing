# Lapak Kambing - Marketplace MVP

Marketplace untuk jual-beli hewan kurban (kambing, sapi, domba) dengan fitur WhatsApp integration.

**Tech Stack:**
- **Backend:** Rust + Actix-web + PostgreSQL
- **Frontend:** Angular 16+ + Tailwind CSS
- **Database:** PostgreSQL 15
- **DevOps:** Docker + Docker Compose

---

## Prerequisites

Sebelum memulai, pastikan tools berikut sudah terinstall:

- [Rust](https://www.rust-lang.org/tools/install) (1.70+)
- [Node.js](https://nodejs.org/) (18+)
- [Angular CLI](https://angular.dev/cli) (`npm install -g @angular/cli`)
- [Docker](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)

---

## Quick Start (5 menit)

### 1. Clone Repository

```bash
git clone <repository-url>
cd lapak-kambing
```

### 2. Start Database

```bash
docker-compose up -d
```

Tunggu sampai PostgreSQL ready (sekitar 5-10 detik).

### 3. Setup Environment Variables

```bash
cp .env.example .env
```

Edit `.env` jika perlu mengubah default values.

### 4. Run Backend

```bash
cd backend
cargo run
```

Backend akan berjalan di `http://127.0.0.1:8000`

Cek health: `curl http://127.0.0.1:8000/health`

### 5. Run Frontend (New Terminal)

```bash
cd frontend
npm install
npm start
```

Frontend akan berjalan di `http://localhost:4200`

---

## Development Guide

### Backend Development

```bash
cd backend

# Check compile
cargo check

# Run tests
cargo test

# Run with auto-reload
cargo install cargo-watch
cargo watch -x run
```

### Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

### Database Management

```bash
# Start database
docker-compose up -d

# Stop database
docker-compose down

# View logs
docker-compose logs postgres

# Connect to database
docker exec -it lapak-kambing-db psql -U lapak_user -d lapak_kambing

# Run migrations (manual)
docker exec -it lapak-kambing-db psql -U lapak_user -d lapak_kambing -f /docker-entrypoint-initdb.d/001_create_users_table.sql
# Or run all migrations:
for migration in backend/migrations/*.sql; do
  docker exec -i lapak-kambing-db psql -U lapak_user -d lapak_kambing < "$migration"
done
```

---

## Project Structure

```
lapak-kambing/
├── backend/                 # Rust backend
│   ├── src/
│   │   ├── main.rs         # Entry point
│   │   ├── models/         # Domain models (User, Product)
│   │   ├── handlers/       # HTTP handlers (auth, products)
│   │   ├── db/             # Database connection & queries
│   │   ├── middleware/     # JWT, rate limiting
│   │   ├── config.rs       # Configuration
│   │   └── services/       # Business logic
│   ├── Cargo.toml          # Rust dependencies
│   └── uploads/            # File upload storage
├── frontend/               # Angular frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/       # Core services & guards
│   │   │   ├── shared/     # Shared components & models
│   │   │   └── features/   # Feature modules
│   │   │       ├── auth/           # Auth pages (login, register)
│   │   │       ├── marketplace/    # Product browsing
│   │   │       └── seller/         # Seller dashboard
│   ├── package.json
│   ├── angular.json
│   └── tailwind.config.js
├── docs/                   # Documentation
├── docker-compose.yml      # PostgreSQL service
├── .env.example            # Environment template
└── README.md
```

---

## API Endpoints

### Authentication

- `POST /auth/register` - User registration
- `POST /auth/login` - User login (returns JWT)
- `GET /auth/me` - Get current user (JWT required)

### Products

- `GET /products` - Browse products with filters
- `GET /products/:id` - Product detail
- `POST /products` - Create listing (seller only)
- `PUT /products/:id` - Update listing (owner only)
- `DELETE /products/:id` - Delete listing (owner only)
- `GET /seller/products` - Seller's listings

### File Upload

- `POST /upload` - Upload product image

---

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose ps

# Restart database
docker-compose restart postgres

# Check database logs
docker-compose logs postgres
```

### Backend Port Already in Use

Edit `.env` and change `BACKEND_PORT` to another port (e.g., 8001).

### Frontend Build Errors

```bash
# Clear node modules and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

## Environment Variables

See `.env.example` for all available variables.

Key variables:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `BACKEND_PORT` - Backend server port (default: 8000)
- `FRONTEND_URL` - Frontend URL for CORS (default: http://localhost:4200)

---

## Development Status

**Current Phase:** Day 7 - Complete (MVP Ready)

**Completed:**
- ✅ Monorepo structure
- ✅ Rust backend with Actix-web
- ✅ Angular frontend with Tailwind CSS
- ✅ PostgreSQL via Docker Compose
- ✅ Authentication & Role Management
- ✅ Seller Listing Management
- ✅ Marketplace Browsing & Search
- ✅ Product Detail & WhatsApp Integration
- ✅ Validation, Error Handling & Hardening
- ✅ End-to-End Testing & Deployment Documentation

**Documentation:**
- 📖 [API Documentation](docs/API_DOCS.md)
- 📖 [Deployment Guide](docs/DEPLOY.md)
- 📖 [User Guide](docs/USER_GUIDE.md)
- 📖 [Runbook & Troubleshooting](docs/RUNBOOK.md)
- 📖 [E2E Test Scenarios](docs/E2E_TEST_SCENARIOS.md)
- 📖 [Pre-Launch Checklist](docs/PRE_LAUNCH_CHECKLIST.md)
- 📖 [Rollback & Monitoring Plan](docs/ROLLBACK_MONITORING_PLAN.md)

---

## License

MIT

---

## Team & Contact

- **Backend Lead:** DevOps / Rust Developer
- **Frontend Lead:** Angular Developer
- **Duration:** 7 hari kontinyu
- **Target:** MVP siap untuk Idul Adha 2026

**Questions?** Check `SETUP.md` for detailed troubleshooting.
