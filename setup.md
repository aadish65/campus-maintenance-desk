# CampusDesk – Project Setup Guide

CampusDesk is a Campus Maintenance Management System that allows students to report maintenance complaints, administrators to manage and assign complaints, and maintenance staff to resolve them.

This guide explains how to download, configure and run CampusDesk on a new computer.

## 1. Technology Stack

| Technology | Purpose |
|---|---|
| React + Vite | Frontend |
| Node.js | Backend runtime |
| Express.js | Backend framework |
| PostgreSQL | Database |
| Prisma ORM | Database management |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Git & GitHub | Version control |

## 2. User Roles

CampusDesk supports three user roles:

1. **STUDENT**
   - Register and log in.
   - Submit maintenance complaints.
   - Track complaint status.

2. **ADMIN**
   - View all complaints.
   - Manage complaints.
   - Change complaint priority.
   - Assign complaints to maintenance staff.

3. **MAINTENANCE_STAFF**
   - View assigned complaints.
   - Update complaint status.
   - Resolve complaints.

## 3. Software Requirements

Install the following software before starting:

- [Node.js](https://nodejs.org/) – LTS version.
- [Git](https://git-scm.com/).
- [Visual Studio Code](https://code.visualstudio.com/).
- [PostgreSQL](https://www.postgresql.org/).
- pgAdmin 4 (optional, for database management).

## 4. Clone the Repository

Open PowerShell or the VS Code terminal.

Run:

```bash
git clone https://github.com/aadish65/campus-maintenance-desk.git
```

Navigate into the project:

```bash
cd campus-maintenance-desk
```

Open the project in VS Code:

```bash
code .
```

## 5. Install Dependencies

### Frontend

Open a terminal:

```bash
cd frontend
npm install
```

### Backend

Open another terminal:

```bash
cd backend
npm install
```

## 6. Configure PostgreSQL

Install PostgreSQL and open pgAdmin.

Create a new database:

```text
Database Name: campusdesk
```

Use your own PostgreSQL username and password.

## 7. Configure Environment Variables

Environment variables are not included in GitHub for security reasons.

Create your own environment files.

### Backend

Inside the `backend` folder:

1. Copy `.env.example`.
2. Rename the copy to `.env`.
3. Configure the values using your local PostgreSQL credentials.

Example:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/campusdesk"
JWT_SECRET="YOUR_OWN_LONG_RANDOM_SECRET"
```

Important:
- Replace `YOUR_PASSWORD` with your PostgreSQL password.
- Generate your own secure JWT secret.
- Check `.env.example` for any additional variables required by the backend.
- Never upload `.env` to GitHub.

### Frontend

If the frontend contains an `.env.example` file:

1. Copy it.
2. Rename the copy to `.env`.
3. Configure the required frontend environment variables.

Use the variable names specified in the existing example file.

## 8. Configure the Database

Open the backend terminal:

```bash
cd backend
```

Apply the existing Prisma migrations:

```bash
npx prisma migrate deploy
```

Generate Prisma Client:

```bash
npx prisma generate
```

Validate the schema:

```bash
npx prisma validate
```

The database tables will be created using the project's existing migration history.

**Note:** This creates the database structure, not the original developer's database records. Each developer has their own local database.

## 9. Run the Application

CampusDesk requires two development servers.

### Terminal 1 – Backend

Navigate to the backend folder:

```bash
cd backend
```

Start the backend:

```bash
npm run dev
```

The backend runs on the port configured in the project, normally:

```text
http://localhost:5000
```

### Terminal 2 – Frontend

Navigate to the frontend folder:

```bash
cd frontend
```

Start the frontend:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

## 10. Database Information

Each developer should maintain their own local PostgreSQL database.

| Detail | Value |
|---|---|
| Database name | campusdesk |
| Database type | PostgreSQL |
| Default host | localhost |
| Default port | 5432 |
| ORM | Prisma |

The database schema and migrations are shared through GitHub.

Actual database records and passwords are not shared through GitHub.

## 11. GitHub Collaboration

Before starting development, update your local project:

```bash
git pull origin main
```

After making changes:

```bash
git add .
git commit -m "Describe your changes"
git push origin main
```

For team development, create separate branches for individual features and use pull requests to merge changes into `main`.

Avoid editing the same files simultaneously.

## 12. Important Security Guidelines

- Never upload `.env` files.
- Never share PostgreSQL passwords publicly.
- Never commit JWT secrets.
- Never upload `node_modules`.
- Never commit database backups containing sensitive information.
- Use separate development credentials for each developer.
- Do not use development credentials in production.

## 13. Troubleshooting

### PostgreSQL connection error

Check:
- PostgreSQL service is running.
- Database `campusdesk` exists.
- Username and password are correct.
- `DATABASE_URL` is configured correctly.

### Prisma Client error

Run:

```bash
npx prisma generate
```

### Missing dependencies

Run:

```bash
npm install
```

inside the relevant frontend or backend folder.

### Port already in use

Stop the process using the port or configure another available port.

---

## Project Repository

GitHub:

https://github.com/aadish65/campus-maintenance-desk

**CampusDesk – Making Campus Maintenance Management Easier.**