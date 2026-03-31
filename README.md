# School SIS – Enterprise Education Platform

Full-stack School Management & Student Information System with Academic Analytics and Secure Academic Trajectory Ledger (SATL).

## Stack

- **Frontend:** Next.js 14, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, MySQL (mysql2), JWT, bcrypt, RBAC
- **Analytics:** Python FastAPI (RATNE, PCI, SDIM)
- **Ledger:** Node.js service with SHA-256 hash chain and verification APIs

## Quick start (local)

1. **Database:** Start MySQL (e.g. Docker):
   ```bash
   docker run -d --name mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=school_sis -e MYSQL_USER=sis_user -e MYSQL_PASSWORD=sis_password -p 3306:3306 mysql:8.0
   ```
   Then run the schema:
   ```bash
   mysql -h 127.0.0.1 -u sis_user -psis_password school_sis < database/schema.sql
   ```
   (Or use root and the init script path if you mount schema.sql.)

2. **Backend:**
   ```bash
   cd backend && cp .env.example .env && npm install && npm run dev
   ```
   Default port: 4000.

3. **Analytics service:**
   ```bash
   cd analytics-service && cp .env.example .env && pip install -r requirements.txt && uvicorn main:app --host 0.0.0.0 --port 5000
   ```

4. **Ledger service:**
   ```bash
   cd ledger-service && cp .env.example .env && npm install && npm start
   ```
   Default port: 6000.

5. **Frontend:**
   ```bash
   cd frontend && cp .env.example .env.local && npm install && npm run dev
   ```
   Set `NEXT_PUBLIC_API_URL=http://localhost:4000` in `.env.local`. Open http://localhost:3000.

## Docker Compose

From project root:

```bash
cp backend/.env.example backend/.env
cp analytics-service/.env.example analytics-service/.env
cp ledger-service/.env.example ledger-service/.env
cp frontend/.env.example frontend/.env
docker-compose up --build
```

- App: http://localhost:3000  
- API: http://localhost:4000  
- Analytics: http://localhost:5000  
- Ledger: http://localhost:6000  
- MySQL: 3306  

## First user (login)

Create a user and password hash in MySQL:

```sql
INSERT INTO Users (email, password_hash, role) VALUES ('admin@school.com', '$2b$10$...', 'Admin');
```

Generate a bcrypt hash (e.g. with Node):

```bash
node -e "const bcrypt=require('bcrypt'); bcrypt.hash('yourpassword',10).then(h=>console.log(h))"
```

Then log in at `/login` with that email and password.

## APIs

- **Auth:** `POST /auth/login` (email, password) → JWT.
- **CRUD:** `/students`, `/teachers`, `/classes`, `/subjects`, `/attendance`, `/grades`, `/assignments`, `/financial-records` (Bearer token).
- **Analytics:** `GET /analytics/trajectory/:student_id`, `GET /analytics/pci/:student_id`, `GET /analytics/subject-dependency`, `GET /analytics/class-trajectory?class_id=`.
- **Ledger:** `POST /ledger/record-event`, `GET /ledger/verify/:token`, `GET /ledger/student-history/:student_id`.

## Deployment (AWS / Azure / GCP)

- Use managed MySQL (RDS, Azure Database, Cloud SQL).
- Set env vars for DB, JWT_SECRET, ANALYTICS_SERVICE_URL, LEDGER_SERVICE_URL.
- Run backend, analytics, and ledger as separate services; frontend as static/Node server.
- Enable HTTPS at load balancer or reverse proxy.
