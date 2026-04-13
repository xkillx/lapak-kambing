# Setup Guide - Lapak Kambing

Guide detail untuk setup dan troubleshooting development environment.

---

## Table of Contents

1. [Initial Setup](#initial-setup)
2. [Database Setup](#database-setup)
3. [Backend Setup](#backend-setup)
4. [Frontend Setup](#frontend-setup)
5. [Common Issues & Solutions](#common-issues--solutions)
6. [Verification Steps](#verification-steps)

---

## Initial Setup

### 1. Clone & Navigate

```bash
git clone <repository-url>
cd lapak-kambing
```

### 2. Verify Prerequisites

```bash
# Check Rust
rustc --version  # Should be 1.70+

# Check Node.js
node --version   # Should be 18+

# Check Angular CLI
ng version       # Should be 16+

# Check Docker
docker --version # Should be 20.10+
docker-compose --version
```

Jika ada yang belum terinstall, install terlebih dahulu.

---

## Database Setup

### Start PostgreSQL

```bash
docker-compose up -d
```

### Verify Database Running

```bash
docker-compose ps
```

Expected output:
```
NAME                    STATUS         PORTS
lapak-kambing-db        Up 5 seconds   0.0.0.0:5432->5432/tcp
```

### Test Database Connection

```bash
# Connect to PostgreSQL
docker exec -it lapak-kambing-db psql -U lapak_user -d lapak_kambing

# Inside psql, run:
\l                    # List databases
\dt                   # List tables (should be empty for now)
\q                    # Quit
```

### Common Database Issues

#### Issue: Port 5432 Already in Use

**Error:** `Bind for 0.0.0.0:5432 failed: port is already allocated`

**Solution 1:** Stop existing PostgreSQL
```bash
# Check if PostgreSQL is running locally
brew services list | grep postgresql
brew services stop postgresql
```

**Solution 2:** Change port in docker-compose.yml
```yaml
ports:
  - "5433:5432"  # Use 5433 instead
```

Then update `.env`:
```bash
DATABASE_URL=postgresql://lapak_user:dev_password@localhost:5433/lapak_kambing
```

#### Issue: Container Keeps Restarting

**Check logs:**
```bash
docker-compose logs postgres
```

**Solution:** Remove volume and restart
```bash
docker-compose down -v
docker-compose up -d
```

---

## Backend Setup

### 1. Install Rust Dependencies

```bash
cd backend
cargo build
```

First build akan download dependencies (2-3 menit).

### 2. Setup Environment

```bash
# From project root
cp .env.example .env
```

### 3. Run Backend

```bash
cd backend
cargo run
```

Expected output:
```
🚀 Server starting at http://127.0.0.1:8000
```

### 4. Test Backend

**Terminal 1:**
```bash
cd backend
cargo run
```

**Terminal 2:**
```bash
curl http://127.0.0.1:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "lapak-kambing-api",
  "version": "0.1.0"
}
```

### Common Backend Issues

#### Issue: "Database connection failed"

**Error:** `Connection refused` or `database "lapak_kambing" does not exist`

**Solution:**
1. Verify PostgreSQL running: `docker-compose ps`
2. Check DATABASE_URL in `.env`
3. Test connection manually:
```bash
psql postgresql://lapak_user:dev_password@localhost:5432/lapak_kambing
```

#### Issue: "Port 8000 already in use"

**Solution:** Edit `.env` and change `BACKEND_PORT=8001`

#### Issue: Cargo Build Errors

**Solution:**
```bash
# Clean build artifacts
cargo clean
cargo build
```

---

## Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Test Build

```bash
npm run build
```

Expected: Build completes without errors.

### 3. Run Development Server

```bash
npm start
```

Expected: Browser opens `http://localhost:4200`

### 4. Test Frontend

Open browser: `http://localhost:4200`

Expected: Angular default welcome page.

### Common Frontend Issues

#### Issue: "Module not found" errors

**Solution:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

#### Issue: Tailwind CSS not working

**Solution:**
1. Verify `tailwind.config.js` exists
2. Check `src/styles.css` has Tailwind directives:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

3. Restart dev server:
```bash
npm start
```

#### Issue: Port 4200 already in use

**Solution:**
```bash
# Use different port
npm start -- --port 4201
```

---

## Common Issues & Solutions

### Issue: Docker "Permission Denied" (Linux)

**Error:** `Got permission denied while trying to connect to the Docker daemon socket`

**Solution:**
```bash
sudo usermod -aG docker $USER
# Logout and login again
```

### Issue: Rust "No such file or directory"

**Error:** `error: linker `cc` not found`

**Solution:**
```bash
# macOS
xcode-select --install

# Ubuntu/Debian
sudo apt install build-essential

# Fedora
sudo dnf install gcc
```

### Issue: Angular CLI "command not found"

**Solution:**
```bash
npm install -g @angular/cli
# Or use npx
npx ng version
```

### Issue: Environment Variables Not Loading

**Solution:**
```bash
# Verify .env file exists
ls -la .env

# Check .env content
cat .env

# Restart services after changing .env
# Backend: restart cargo run
# Database: docker-compose restart
```

---

## Verification Steps

### Complete Setup Verification

Run this checklist to verify everything is working:

```bash
# 1. Database running
docker-compose ps
# ✅ lapak-kambing-db   Up

# 2. Backend running
curl http://127.0.0.1:8000/health
# ✅ {"status":"healthy",...}

# 3. Frontend running
curl http://localhost:4200
# ✅ HTML response

# 4. Database connection
docker exec -it lapak-kambing-db psql -U lapak_user -d lapak_kambing -c "SELECT version();"
# ✅ PostgreSQL version output
```

### Test Full Stack

1. **Start Database:**
```bash
docker-compose up -d
```

2. **Start Backend (Terminal 1):**
```bash
cd backend
cargo run
```

3. **Start Frontend (Terminal 2):**
```bash
cd frontend
npm start
```

4. **Open Browser:**
```
http://localhost:4200
```

5. **Test API:**
```bash
curl http://127.0.0.1:8000/health
```

---

## Getting Help

### Check Logs

**Database:**
```bash
docker-compose logs postgres
```

**Backend:**
Check terminal output where `cargo run` is executed.

**Frontend:**
Check browser console (F12 → Console).

### Quick Fixes

1. **Something not working?**
```bash
# Restart everything
docker-compose restart
# Restart backend and frontend
```

2. **Database issues?**
```bash
docker-compose down -v
docker-compose up -d
```

3. **Weird errors?**
```bash
# Clean build
cd backend && cargo clean && cargo build
cd frontend && rm -rf node_modules && npm install
```

---

## Next Steps

Setelah setup berhasil:

1. ✅ Review [README.md](README.md) untuk project overview
2. ✅ Check [IMPLEMENTATION_PLAN.md](md-files/IMPLEMENTATION_PLAN.md) untuk development plan
3. ✅ Siap untuk Day 2: Authentication & Role Management

---

**Last Updated:** 2026-04-13
