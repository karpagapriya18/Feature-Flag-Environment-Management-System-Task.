# FlagPilot Feature Flag & Environment Management System

FlagPilot is a centralized admin platform for controlling application features without redeploying code. It includes JWT login, role-based access control, feature toggles, environment-specific rollouts, percentage rollout evaluation, user targeting, rollback, audit logs, analytics, Swagger docs, Docker, MySQL, Redis, and a React dashboard.

## Tech Stack

- Backend: Python 3.12, FastAPI, SQLAlchemy ORM, Alembic, JWT
- Frontend: React, Vite, TypeScript, Material UI, Axios, React Router, Chart.js
- Database: MySQL 8.0
- Cache service: Redis
- Tooling: Docker, Swagger, Postman

## Run Step By Step In Docker

1. Open this folder in VS Code.

2. Start all containers:

```bash
docker compose up --build
```

Expected output includes:

```text
launchdeck_mysql      | ready for connections
launchdeck_backend    | Database is ready.
launchdeck_backend    | Seed data ready. Login: admin@launchdeck.local / Admin@123
launchdeck_backend    | Uvicorn running on http://0.0.0.0:8000
launchdeck_frontend   | Local: http://localhost:5174/
launchdeck_frontend   | Network: http://172.x.x.x:5174/
```

3. Open the app:

```text
http://localhost:5174
```

4. Login:

```text
Email: admin@launchdeck.local
Password: Admin@123
```

5. Open Swagger documentation:

```text
http://localhost:8000/docs
```

6. Open MySQL from MySQL Workbench:

```text
Host: localhost
Port: 3307
Database: feature_flags
Username: flag_admin
Password: flag_password
```

7. Stop containers:

```bash
docker compose down
```

8. Reset database completely when needed:

```bash
docker compose down -v
docker compose up --build
```

## Main Features

- Secure login with JWT tokens
- Admin, manager, and viewer roles
- Feature flag create/update/enable/disable
- Development, testing, and production environments
- Scheduled activation fields in the API
- Percentage-based rollout evaluation
- User-specific feature access
- Rollback support
- Audit logs and change history
- Dashboard analytics and environment summary
- Swagger documentation at `/docs`
- Postman collection in `postman/LaunchDeck.postman_collection.json`

## Useful API Checks

Login:

```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@launchdeck.local\",\"password\":\"Admin@123\"}"
```

Evaluate a feature:

```bash
curl "http://localhost:8000/api/flags/evaluate/checkout.smart-discounts?environment=production&user_identifier=vip-user-1001"
```

Expected evaluation response:

```json
{
  "key": "checkout.smart-discounts",
  "environment": "production",
  "user_identifier": "vip-user-1001",
  "enabled": true,
  "reason": "user_assignment",
  "config": null
}
```

## Backend Output

For backend screenshots/output, open Swagger:

```text
http://localhost:8000/docs
```

Backend guide:

```text
backend/BACKEND_OUTPUT_GUIDE.md
```

Windows quick backend run:

```powershell
cd backend
.\run_local_backend.ps1
```

## Project Structure

```text
backend/
  app/
    routers/
    auth.py
    database.py
    models.py
    schemas.py
    services.py
    seed.py
  alembic/
frontend/
  src/
    pages/
    components/
postman/
docker-compose.yml
README.md
```
