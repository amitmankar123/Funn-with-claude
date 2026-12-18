# Chhatrapati Shivaji Gym

Full-stack gym website: a public landing page, free diet and cardio guides, member
registration with mock payments and an animated I-card, and an admin panel.

| Part | Stack | Folder | Dev URL |
|---|---|---|---|
| Backend | Java 17, Spring Boot 4.2, Spring Security (JWT), Spring Data JPA, MySQL 8 | `backend/` | http://localhost:8081 |
| Frontend | React 19, Vite 8, Tailwind CSS 4, Three.js (react-three-fiber), Motion | `frontend/` | http://localhost:5173 |

The backend uses port **8081** because 8080 is taken by Apache on this machine.
Change it with the `PORT` variable and update `frontend/vite.config.js` to match.

## Prerequisites

- JDK 17 or newer (`java -version`)
- Node.js 20 or newer
- MySQL 8 running locally (not needed for the H2 demo mode below)

Maven doesn't need to be installed; the project includes the Maven Wrapper (`mvnw`).

## Run it

### 1. Backend

```bash
cd backend
cp .env.example .env        # first time only, then set DB_PASSWORD in .env
./mvnw spring-boot:run      # Windows: mvnw.cmd spring-boot:run
```

The `ggym_db` database and its tables are created automatically on first start.
The admin account and the three plans are seeded automatically.

**Without MySQL:** `./mvnw spring-boot:test-run` starts the backend on an in-memory H2
database. Data is lost when it stops.

### 2. Frontend

```bash
cd frontend
npm install                 # first time only
npm run dev
```

Open http://localhost:5173. Vite forwards every `/api` request to the backend.

### Tests

```bash
cd backend && ./mvnw test   # runs the member and admin flows against H2
```

## Accounts

- **Admin:** `admin@admin.com` / `admin!@#123`, at `/admin/login`. Override it with
  `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` before the first start.
- **Members** register at `/register` with name, age, email and password.

## API

| Method | Path | Who |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| POST | `/api/auth/admin/login` | public (admin accounts only) |
| GET | `/api/auth/me` | logged in |
| GET | `/api/plans`, `/api/programs`, `/api/programs/{bulk\|cut\|cardio}` | public |
| POST | `/api/subscriptions` (`{ "planId": 1 }`, mock payment) | member |
| GET | `/api/subscriptions/me/card`, `/api/subscriptions/me` | member |
| GET | `/api/admin/stats`, `/api/admin/members?search=`, `/api/admin/subscriptions`, `/api/admin/plans` | admin |
| DELETE | `/api/admin/members/{id}` | admin |
| PATCH | `/api/admin/subscriptions/{id}/cancel` | admin |
| PUT | `/api/admin/plans/{id}` | admin |

Errors always come back as `{ status, error, message, fieldErrors }`.

## Folder structure

```
backend/src/main/java/com/ggym/
  config/        security, typed settings, startup data seeder
  security/      JWT issuing, current-user helper
  controller/    REST endpoints
  service/       business rules (auth, subscriptions, admin, plans, guides)
  repository/    Spring Data JPA repositories
  entity/        User, Plan, Subscription
  dto/           request and response records
  content/       the free guide content
  exception/     ApiException and the global error handler

frontend/src/
  api/           axios client and endpoint functions
  context/       auth state
  routes/        role-protected routes
  layouts/       site layout (navbar and footer)
  components/    Liquid hover, envelope and I-card, plan banners, 3D hero scene
  pages/         landing, guides, plans, register, login, dashboard, I-card, admin
```
