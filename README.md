# Job Portal Management System

A full-stack **Job Portal Management System** connecting students with employers.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + React Router v6 |
| Styling | Vanilla CSS (Neo-Brutalist Design) |
| Backend | Spring Boot 3.2 + Spring Security + JWT |
| ORM | Spring Data JPA + Hibernate |
| Database | MySQL |

---

## Project Structure

```
fsadrev2/
├── backend/          ← Spring Boot (port 8080)
├── frontend/         ← React/Vite (port 5173)
├── db.sql            ← All MySQL queries
├── start-backend.bat ← Launch backend
└── start-frontend.bat← Launch frontend
```

---

## Quick Start

### Step 1 — Setup Database

1. Make sure MySQL is running (XAMPP or standalone)
2. Open MySQL Workbench / phpMyAdmin
3. Run the `db.sql` file (at project root)
4. Copy `backend/src/main/resources/application-example.properties` to `backend/src/main/resources/application.properties` and fill in your local credentials
5. Copy `frontend/.env.example` to `frontend/.env` and fill in your Firebase and Gemini keys

```sql
SOURCE C:/Users/chsri/Downloads/fsadrev2/db.sql;
```

### Step 2 — Start Backend

Double-click `start-backend.bat` OR run in terminal:

```bash
cd backend
mvnw.cmd spring-boot:run
```

Wait for: `Started JobPortalApplication on port 8080`

### Step 3 — Start Frontend

Double-click `start-frontend.bat` OR run in terminal:

```bash
cd frontend
npm run dev
```

Open: **http://localhost:5173**

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Login (JWT) |
| GET | `/api/jobs` | Public | List/filter jobs |
| GET | `/api/jobs/{id}` | Public | Job detail |
| POST | `/api/jobs` | EMPLOYER | Create job |
| PUT | `/api/jobs/{id}` | EMPLOYER | Update job |
| DELETE | `/api/jobs/{id}` | EMPLOYER | Delete job |
| GET | `/api/jobs/my` | EMPLOYER | My jobs |
| POST | `/api/applications` | STUDENT | Apply |
| GET | `/api/applications/my` | STUDENT | My applications |
| GET | `/api/applications/job/{id}` | EMPLOYER | Job applicants |
| PUT | `/api/applications/{id}/status` | EMPLOYER | Update status |
| GET | `/api/applications/all` | ADMIN | All applications |
| GET | `/api/users/profile` | AUTH | Get profile |
| PUT | `/api/users/profile` | AUTH | Update profile |
| POST | `/api/users/resume` | STUDENT | Upload resume |
| GET | `/api/users/all` | ADMIN | All users |
| GET | `/api/users/stats` | ADMIN | Platform stats |

---

## Sample Accounts (from db.sql seed data)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@jobportal.com | password123 |
| Employer | hr@techcorp.com | password123 |
| Employer | recruit@infosys.com | password123 |
| Student | rahul@student.com | password123 |
| Student | priya@student.com | password123 |

---

## Design System

- **Font**: Space Grotesk + JetBrains Mono
- **Primary**: `#FFE500` (Electric Yellow)
- **Accent**: `#FF2D55` (Hot Pink)
- **Success**: `#00FF88` (Neon Green)
- **Background**: `#0a0a0a` (Near Black)
- **Style**: Neo-Brutalist (hard shadows, thick borders, bold typography)
