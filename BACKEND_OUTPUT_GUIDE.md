# Backend Output Guide

Use this file when you want to show backend output like Swagger, API responses, authentication, database tables, and Postman checks.

## Backend URLs

After the backend starts:

```text
Swagger UI: http://localhost:8000/docs
Health API: http://localhost:8000/health
```

## Demo Login

```text
Email: admin@launchdeck.local
Password: Admin@123
```

## Run Backend Without Docker

1. Create the MySQL database in MySQL Workbench:

```sql
CREATE DATABASE feature_flags;
CREATE USER 'flag_admin'@'localhost' IDENTIFIED BY 'flag_password';
GRANT ALL PRIVILEGES ON feature_flags.* TO 'flag_admin'@'localhost';
FLUSH PRIVILEGES;
```

2. Open terminal in the backend folder:

```powershell
cd "C:\Users\HP\Documents\Feature Flag & Environment Management System\backend"
```

3. Run the helper script:

```powershell
.\run_local_backend.ps1
```

## Swagger Check Steps

1. Open:

```text
http://localhost:8000/docs
```

2. Open `POST /api/auth/login`.

3. Click `Try it out` and use:

```json
{
  "email": "admin@launchdeck.local",
  "password": "Admin@123"
}
```

4. Copy the `access_token`.

5. Click `Authorize` and paste:

```text
Bearer YOUR_TOKEN_HERE
```

6. Test these APIs:

```text
GET /api/flags
GET /api/environments
GET /api/analytics/dashboard
GET /api/audit-logs
GET /api/flags/evaluate/checkout.smart-discounts?environment=production&user_identifier=vip-user-1001
```

## Database Tables

The backend creates these tables:

```text
users
roles
feature_flags
environments
feature_rollouts
user_assignments
audit_logs
feature_events
```

## Postman

Import:

```text
postman/LaunchDeck.postman_collection.json
```

Set `token` after login, then run the list/evaluate/dashboard requests.
