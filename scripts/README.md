# Database migration: MySQL → MongoDB Atlas

This project has been migrated to MongoDB Atlas. If you have legacy data in MySQL, use the script below to copy **all** tables into MongoDB Atlas collections.

## Run

1) Install root dependencies:

```bash
npm install
```

2) Ensure MySQL is running and contains `school_sis` (from your old setup).

3) Run the migration:

```bash
node scripts/migrate-mysql-to-mongo.js
```

## Environment variables (optional)

The script supports:

- `MYSQL_HOST` (default `127.0.0.1`)
- `MYSQL_PORT` (default `3306`)
- `MYSQL_USER` (default `sis_user`)
- `MYSQL_PASSWORD` (default `sis_password`)
- `MYSQL_DATABASE` (default `school_sis`)
- `MONGODB_URI` (default is the Atlas URI in service `.env` files)

## What it does

- Copies every table in the MySQL schema into a same-named MongoDB collection.
- Preserves MySQL integer IDs by using them as MongoDB `_id` (so existing API behavior remains stable).
- Parses JSON columns (`AcademicLedger.event_data`, `AuditLogs.payload`) into real MongoDB objects when possible.
- Creates the critical indexes (users email unique, ledger token unique, etc).

