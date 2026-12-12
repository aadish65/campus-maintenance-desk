# Campus Maintenance Desk

A web-based campus maintenance management system designed to simplify reporting, tracking, assigning, and resolving campus maintenance complaints.

## Project Overview

Campus Maintenance Desk provides a centralized platform where students can report campus issues, administrators can manage complaints, maintenance staff can handle assigned tasks, and cleaning supervisors can manage cleaning activities.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- JWT Authentication
- bcryptjs

## User Roles

1. **Student**
   - Register and log in.
   - Submit maintenance complaints.
   - View submitted complaints.
   - Track complaint status.

2. **Administrator**
   - Manage complaints.
   - Assign complaints to maintenance staff.
   - Update complaint priorities.
   - View dashboard information.

3. **Maintenance Staff**
   - View assigned complaints.
   - Update complaint progress.
   - Mark completed complaints as resolved.

4. **Cleaning Supervisor**
   - Manage cleaning areas.
   - Record completed cleaning activities.
   - View cleaning history.

## Project Structure

```text
campus-maintenance-desk/
│
├── frontend/
│   ├── public/
│   └── src/
│
├── backend/
│   ├── prisma/
│   └── src/
│
├── .gitignore
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/aadish65/campus-maintenance-desk.git
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure your PostgreSQL database connection and JWT secret.

Run database migrations:

```bash
npx prisma migrate dev
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Start the frontend:

```bash
npm run dev
```

## Development Status

The project currently includes frontend dashboards, authentication, role-based access, complaint management APIs, and the initial cleaning management backend.

Further development will focus on completing the remaining dashboards, integrating all role-specific workflows, and improving reporting and analytics.

## Contributors

Campus Maintenance Desk Development Team