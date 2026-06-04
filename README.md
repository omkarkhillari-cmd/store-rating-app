# Store Rating Platform

A full-stack web application for rating stores, built with Express.js, PostgreSQL, and React.

## Tech Stack
- **Backend**: Express.js + Sequelize ORM
- **Database**: PostgreSQL
- **Frontend**: React.js

## Quick Start

### Prerequisites
- Node.js (v16+)
- PostgreSQL (v13+)

---

### 1. Database Setup

Create a PostgreSQL database:
```sql
CREATE DATABASE store_rating_db;
```

---

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set your database credentials:
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_db
DB_USER=postgres
DB_PASSWORD=yourpassword
JWT_SECRET=your_secret_key_here
```

Start the backend:
```bash
npm run dev     # development (with nodemon)
# or
npm start       # production
```

The server will auto-create all tables and seed a default admin user:
- **Email**: admin@storerating.com
- **Password**: Admin@123

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

The app will open at http://localhost:3000

---

## User Roles

| Role         | Access                                                       |
|--------------|--------------------------------------------------------------|
| Admin        | Dashboard stats, manage users & stores                       |
| Normal User  | Browse stores, submit/update ratings                         |
| Store Owner  | View their store's ratings and average score                 |

## Form Validation Rules
- **Name**: 20–60 characters
- **Address**: Max 400 characters
- **Password**: 8–16 characters, must include uppercase + special character
- **Email**: Standard email format

## API Endpoints

### Auth
| Method | Endpoint                   | Description           |
|--------|----------------------------|-----------------------|
| POST   | /api/auth/register         | Register new user     |
| POST   | /api/auth/login            | Login                 |
| PUT    | /api/auth/update-password  | Update password       |
| GET    | /api/auth/me               | Get current user      |

### Admin
| Method | Endpoint            | Description         |
|--------|---------------------|---------------------|
| GET    | /api/admin/dashboard| Stats               |
| GET    | /api/admin/users    | List users          |
| POST   | /api/admin/users    | Create user         |
| GET    | /api/admin/users/:id| User detail         |
| GET    | /api/admin/stores   | List stores         |
| POST   | /api/admin/stores   | Create store        |

### Stores (Normal User)
| Method | Endpoint         | Description          |
|--------|------------------|----------------------|
| GET    | /api/stores      | List stores          |
| POST   | /api/stores/rate | Submit/update rating |

### Store Owner
| Method | Endpoint                    | Description        |
|--------|-----------------------------|--------------------|
| GET    | /api/stores/owner/dashboard | Owner dashboard    |
