# Lapak Kambing

A modern livestock marketplace platform for buying and selling sacrificial animals (goats, cattle, sheep) with integrated WhatsApp messaging.

## Overview

Lapak Kambing is a full-stack web application built with:
- **Backend**: Rust with Actix-web framework for high-performance API
- **Frontend**: Angular with Tailwind CSS for responsive UI
- **Database**: PostgreSQL for reliable data persistence
- **Infrastructure**: Docker Compose for easy development setup

This platform connects sellers directly with buyers through real-time listings and WhatsApp integration.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                          USER BROWSER                                │
│                     (Angular Frontend)                              │
│                   http://localhost:4200                             │
└────────────────────────────┬──────────────────────────────────────┘
                             │ HTTP/REST API
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         ACTIX-WEB BACKEND                           │
│                          (Rust Server)                               │
│                       :8000 /api/v1                                 │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │   Handlers   │  │ Middleware   │  │  Services    │             │
│  │              │  │              │  │              │             │
│  │ - Auth       │  │ - JWT Auth   │  │ - Product    │             │
│  │ - Products   │  │ - Rate Limit │  │ - User       │             │
│  │ - Upload     │  │ - CORS       │  │ - File       │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└────────────────────────────┬──────────────────────────────────────┘
                             │ SQL Queries
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       POSTGRESQL DATABASE                            │
│                         (Docker Container)                          │
│                      lapakkambing-db:5432                           │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │    users     │  │  products    │  │  migrations  │             │
│  │              │  │              │  │              │             │
│  │ - id         │  │ - id         │  │ - 001_users  │             │
│  │ - email      │  │ - seller_id  │  │ - 002_seed   │             │
│  │ - password   │  │ - name       │  │ - 003_...    │             │
│  │ - role       │  │ - price      │  │ - 007_breed   │             │
│  │ - created_at │  │ - weight_kg  │  │              │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└─────────────────────────────────────────────────────────────────────┘

                             │ File Storage
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      UPLOAD DIRECTORY                                │
│                      backend/uploads/                                │
│                  Product Images (JPEG/PNG/WEBP)                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Layer | Component | Responsibility |
|-------|-----------|---------------|
| **Frontend** | Angular Components | UI rendering, user interactions, routing |
| **Frontend** | Core Services | HTTP client, auth state, toast notifications |
| **Frontend** | Guards | Route protection (auth, seller role) |
| **Backend** | Handlers | HTTP request/response handling |
| **Backend** | Middleware | Authentication, rate limiting, CORS |
| **Backend** | Services | Business logic, data validation |
| **Backend** | Models | Data structures (User, Product) |
| **Database** | PostgreSQL | Data persistence, relationships |

## Request Flow Diagrams

### 1. Authentication Flow

```
┌─────────┐                ┌─────────┐              ┌──────────┐
│  User   │                │Angular  │              │  Backend │
│ Browser │                │ Frontend│              │   API    │
└────┬────┘                └────┬────┘              └────┬─────┘
     │                          │                        │
     │ 1. Click Login            │                        │
     ├──────────────────────────>│                        │
     │                          │                        │
     │                          │ 2. POST /auth/login     │
     │                          ├───────────────────────>│
     │                          │                        │
     │                          │                        │ 3. Validate credentials
     │                          │                        │
     │                          │ 4. Return JWT token    │
     │                          │<───────────────────────┤
     │                          │                        │
     │ 5. Store JWT in localStorage                        │
     │<──────────────────────────┤                        │
     │                          │                        │
     │ 6. Redirect to dashboard   │                        │
     ├──────────────────────────>│                        │
     │                          │                        │
     │                          │ 7. GET /auth/me         │
     │                          │   (with JWT in header)  │
     │                          ├───────────────────────>│
     │                          │                        │
     │                          │ 8. Return user data    │
     │                          │<───────────────────────┤
     │                          │                        │
     │ 9. Display user info      │                        │
     │<──────────────────────────┤                        │
```

### 2. Create Product Listing Flow

```
┌─────────┐    ┌─────────┐    ┌──────────┐    ┌──────────┐
│  User   │    │Angular  │    │  Backend │    │Database  │
│ (Seller)│    │ Frontend│    │   API    │    │PostgreSQL│
└────┬────┘    └────┬────┘    └────┬─────┘    └────┬─────┘
     │              │              │              │
     │ 1. Click "Add Product"     │              │
     ├─────────────>│              │              │
     │              │              │              │
     │ 2. Navigate to /seller/listings/create      │
     │<─────────────┤              │              │
     │              │              │              │
     │ 3. Fill form (name, price, weight, etc.)     │
     ├─────────────>│              │              │
     │              │              │              │
     │ 4. Upload image            │              │
     ├─────────────>│              │              │
     │              │ 5. POST /upload              │
     │              ├─────────────>│              │
     │              │              │              │
     │              │              │ 6. Save file  │
     │              │              ├─────────────>│
     │              │              │              │
     │              │              │ 7. Return URL │
     │              │              │<─────────────┤
     │              │ 8. Return image URL        │
     │              │<─────────────┤              │
     │ 9. Display preview           │              │
     │<─────────────┤              │              │
     │              │              │              │
     │ 10. Click "Publish Listing"│              │
     ├─────────────>│              │              │
     │              │ 11. POST /products           │
     │              │   (with data + image URL)   │
     │              ├─────────────>│              │
     │              │              │              │
     │              │              │ 12. INSERT INTO products
     │              │              ├─────────────>│
     │              │              │              │
     │              │              │ 13. Return product
     │              │              │<─────────────┤
     │              │ 14. Success + redirect        │
     │              │<─────────────┤              │
     │ 15. Show listing in My Listings           │
     │<─────────────┤              │              │
```

### 3. Browse and Purchase Flow

```
┌─────────┐    ┌─────────┐    ┌──────────┐    ┌──────────┐
│  Buyer  │    │Angular  │    │  Backend │    │Database  │
│ Browser │    │ Frontend│    │   API    │    │PostgreSQL│
└────┬────┘    └────┬────┘    └────┬─────┘    └────┬─────┘
     │              │              │              │
     │ 1. Visit /marketplace      │              │
     ├─────────────>│              │              │
     │              │              │              │
     │ 2. GET /products           │              │
     │              ├─────────────>│              │
     │              │              │              │
     │              │              │ 3. SELECT * FROM products
     │              │              │   WHERE available = true
     │              │              ├─────────────>│
     │              │              │              │
     │              │              │ 4. Return products list
     │              │              │<─────────────┤
     │ 5. Display product cards   │              │
     │<─────────────┤              │              │
     │              │              │              │
     │ 6. Apply filters (type, price, location)  │
     ├─────────────>│              │              │
     │              │ 7. GET /products?filters     │
     │              ├─────────────>│              │
     │              │              │ 8. Query with filters
     │              │              ├─────────────>│
     │              │              │              │
     │              │              │ 9. Return filtered results
     │              │              │<─────────────┤
     │ 10. Display filtered results           │
     │<─────────────┤              │              │
     │              │              │              │
     │ 11. Click product for details            │
     ├─────────────>│              │              │
     │              │ 12. GET /products/:id        │
     │              ├─────────────>│              │
     │              │              │              │
     │              │              │ 13. SELECT with seller info
     │              │              ├─────────────>│
     │              │              │              │
     │              │              │ 14. Return product + seller
     │              │              │<─────────────┤
     │ 15. Display detail + WhatsApp button     │
     │<─────────────┤              │              │
     │              │              │              │
     │ 16. Click "Contact Seller" - opens WhatsApp with pre-filled message
     │
     │    ┌────────────────────────────────────────┐
     │    │  WhatsApp: https://wa.me/PHONE?text=  │
     │    │  "Halo, saya tertarik dengan PRODUCT_NAME"│
    │    └────────────────────────────────────────┘
```

### 4. Layered Architecture Data Flow

```
┌─────────────────── PRESENTATION LAYER ───────────────────┐
│                                                           │
│  ┌────────────────┐    ┌────────────────┐               │
│  │ Seller Dashboard│    │  Marketplace   │               │
│  │   Component    │    │   Component    │               │
│  └────────┬───────┘    └────────┬───────┘               │
│           │                     │                        │
│           │    Angular Router & Guards                 │
│           │                     │                        │
└───────────┼─────────────────────┼────────────────────────┘
            │                     │
└───────────┼─────────────────────┼────────────────────────┘
            │                     │
┌───────────┼─────────────────────┼───────────────────────┐
│           │    APPLICATION LAYER                    │
│           │                                             │
│  ┌────────▼────────┐    ┌────────▼────────┐           │
│  │ AuthService     │    │ProductService    │           │
│  │ - login()       │    │ - getProducts()  │           │
│  │ - register()    │    │ - createProduct()│           │
│  │ - getCurrentUser()│   │ - updateProduct()│           │
│  └────────┬────────┘    └────────┬────────┘           │
│           │                     │                        │
│  ┌────────▼────────┐    ┌────────▼────────┐           │
│  │ ToastService    │    │LoadingService    │           │
│  │ - show()         │    │ - show()          │           │
│  │ - error()        │    │ - hide()          │           │
│  └──────────────────┘    └──────────────────┘           │
│                                                           │
└───────────┬─────────────────────┬────────────────────────┘
            │                     │
└───────────┼─────────────────────┼────────────────────────┘
            │ HTTP Client         │
            │                     │
┌───────────┼─────────────────────┼───────────────────────┐
│           │   INFRASTRUCTURE LAYER                      │
│           │                                             │
│  ┌────────▼─────────────────────────────────┐           │
│  │      HTTP Interceptor (Auth)             │           │
│  │  - Adds JWT token to every request       │           │
│  │  - Handles 401 unauthorized             │           │
│  └──────────────────┬──────────────────────┘           │
│                     │                                    │
│  ┌──────────────────▼──────────────────────┐           │
│  │         HTTP Requests                   │           │
│  │  - GET /auth/me                        │           │
│  │  - GET /products                        │           │
│  │  - POST /products                       │           │
│  └──────────────────┬──────────────────────┘           │
│                     │                                    │
└─────────────────────┼────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────┐
│                    BACKEND API                            │
│                                                            │
│  ┌────────────────┐    ┌────────────────┐               │
│  │   Middleware   │    │    Handlers    │               │
│  │ - Verify JWT   │───>│ - Process      │               │
│  │ - Check Role   │    │   Request      │               │
│  │ - Rate Limit   │    │ - Call Service │               │
│  └────────────────┘    └───────┬────────┘               │
│                                 │                         │
│  ┌──────────────────────────────▼────────┐               │
│  │           Service Layer              │               │
│  │  - Business Logic                    │               │
│  │  - Data Validation                   │               │
│  │  - Database Queries                  │               │
│  └──────────────────┬───────────────────┘               │
│                     │                                    │
└─────────────────────┼────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────┐
│                 POSTGRESQL DATABASE                       │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │  users   │  │ products │  │  uploads │             │
│  └──────────┘  └──────────┘  └──────────┘             │
└──────────────────────────────────────────────────────────┘
```

## Prerequisites

Before you begin, ensure you have the following installed:

- **Rust** (version 1.70 or later) - [Install Rust](https://www.rust-lang.org/tools/install)
- **Node.js** (version 18 or later) - [Install Node.js](https://nodejs.org/)
- **Angular CLI** - Install via `npm install -g @angular/cli`
- **Docker Desktop** - [Install Docker](https://www.docker.com/products/docker-desktop/)
- **Git** - [Install Git](https://git-scm.com/)

## Quick Start

Get the application running in under 5 minutes:

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd lapak-kambing
```

### Step 2: Start the Database

```bash
docker-compose up -d
```

Wait 5-10 seconds for PostgreSQL to initialize.

### Step 3: Configure Environment

```bash
cp .env.example .env
```

The default values work for local development. Edit `.env` only if you need custom configuration.

### Step 4: Start the Backend

Open a terminal and run:

```bash
cd backend
cargo run
```

The backend API will be available at `http://127.0.0.1:8000`

Verify it's running:
```bash
curl http://127.0.0.1:8000/health
```

### Step 5: Start the Frontend

Open a new terminal and run:

```bash
cd frontend
npm install
npm start
```

The frontend will be available at `http://localhost:4200`

## Development Guide

### Backend Development

The backend uses Rust with Actix-web framework.

```bash
cd backend

# Check code compiles without errors
cargo check

# Run tests
cargo test

# Enable auto-reload during development
cargo install cargo-watch
cargo watch -x run
```

### Frontend Development

The frontend uses Angular with TypeScript.

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

### Database Management

```bash
# Start PostgreSQL database
docker-compose up -d

# Stop database
docker-compose down

# View database logs
docker-compose logs postgres

# Connect to database
docker exec -it lapakkambing-db psql -U lapak_user -d lapak_kambing

# Run database migrations
docker exec -i lapakkambing-db psql -U lapak_user -d lapak_kambing < backend/migrations/007_add_breed_and_vaccination_complete.sql
```

## Project Structure

```
lapak-kambing/
├── backend/                    # Rust API server
│   ├── src/
│   │   ├── main.rs            # Application entry point
│   │   ├── models.rs          # Data models (User, Product)
│   │   ├── handlers/          # HTTP request handlers
│   │   ├── services/          # Business logic layer
│   │   ├── middleware/        # Auth, rate limiting
│   │   ├── db.rs              # Database connection
│   │   └── config.rs          # Configuration
│   ├── migrations/            # Database schema migrations
│   ├── uploads/               # Uploaded product images
│   └── Cargo.toml             # Rust dependencies
├── frontend/                   # Angular web application
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/          # Core services (auth, HTTP)
│   │   │   ├── components/    # Reusable UI components
│   │   │   └── features/      # Feature modules
│   │   │       ├── auth/      # Login and registration
│   │   │       ├── marketplace/# Product browsing
│   │   │       └── seller/    # Seller dashboard
│   ├── package.json           # Node.js dependencies
│   └── tailwind.config.js     # Tailwind CSS configuration
├── docs/                      # Project documentation
├── docker-compose.yml         # PostgreSQL service
├── .env.example              # Environment variables template
└── README.md                 # This file
```

## API Endpoints

### Authentication Endpoints

- `POST /auth/register` - Create a new user account
- `POST /auth/login` - Authenticate and receive JWT token
- `GET /auth/me` - Get current user profile (requires authentication)

### Product Endpoints

- `GET /products` - Browse all products with optional filters
- `GET /products/:id` - Get detailed product information
- `POST /products` - Create new product listing (seller only)
- `PUT /products/:id` - Update product listing (owner only)
- `DELETE /products/:id` - Delete product listing (owner only)
- `GET /seller/products` - Get all listings from current seller

### File Upload

- `POST /upload` - Upload product images (seller only, max 5MB)

## User Roles

The application supports two user roles:

**Buyer** - Browse products, view details, contact sellers via WhatsApp

**Seller** - Manage livestock listings, upload photos, track views and leads

## Troubleshooting

### Database Connection Failed

**Problem**: Backend cannot connect to PostgreSQL

**Solutions**:
```bash
# Check if database is running
docker-compose ps

# Restart database
docker-compose restart postgres

# Verify database credentials in .env file
```

### Port Already in Use

**Problem**: Backend or frontend port is already occupied

**Solutions**:
```bash
# Find process using the port
# On macOS/Linux:
lsof -i :8000  # Check backend port
lsof -i :4200  # Check frontend port

# Change port in .env file
# Edit BACKEND_PORT=8000 to use different port
```

### Frontend Build Errors

**Problem**: npm install fails or build errors

**Solutions**:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Backend Compilation Errors

**Problem**: Cargo check or build fails

**Solutions**:
```bash
cd backend
cargo clean
cargo build
```

## Environment Variables

Key configuration variables (see `.env.example` for complete list):

- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT token signing
- `BACKEND_PORT` - Backend server port (default: 8000)
- `FRONTEND_URL` - Frontend URL for CORS configuration (default: http://localhost:4200)

## Documentation

Detailed documentation is available in the `docs/` directory:

- [API Documentation](docs/API_DOCS.md) - Complete API reference
- [Deployment Guide](docs/DEPLOY.md) - Production deployment instructions
- [User Guide](docs/USER_GUIDE.md) - End-user documentation
- [Runbook](docs/RUNBOOK.md) - Operational procedures
- [E2E Test Scenarios](docs/E2E_TEST_SCENARIOS.md) - Testing guide
- [Pre-Launch Checklist](docs/PRE_LAUNCH_CHECKLIST.md) - Launch preparation
- [Rollback Plan](docs/ROLLBACK_MONITORING_PLAN.md) - Incident response

## Current Status

The application is MVP-ready with the following features implemented:

**Authentication & Authorization**
- User registration and login
- JWT-based authentication
- Role-based access control (buyer/seller)

**Seller Features**
- Create and manage livestock listings
- Upload product photos
- Track listing views and buyer leads
- Edit and delete listings

**Buyer Features**
- Browse marketplace with filters
- View detailed product information
- Contact sellers directly via WhatsApp
- Search by location, price, and animal type

**Design System**
- Digital Agrarian design theme
- Responsive mobile-friendly interface
- Consistent seller dashboard navigation

## License

MIT License - See LICENSE file for details

## Contributing

This is a rapid MVP project completed in 7 days. For contributions:
1. Follow the existing code structure
2. Write tests for new features
3. Update documentation as needed

## Support

For technical issues or questions:
1. Check the Troubleshooting section above
2. Review documentation in the `docs/` directory
3. Check existing GitHub issues
