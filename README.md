# PPDK Learning Platform

CSE341W Software Architecture and Design
Assignment 2 - Group 2

A quality-driven web-based learning platform for
children with special needs at PPDK USM.

## 1. Technology Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MySQL
- Database Driver: mysql2
- Version Control: Git and GitHub

## 2. Software Architecture

The system adopts a Client-Server architecture
with a Layered Architecture design.

The main layers are:

- Presentation Layer
- Business Logic Layer
- Data Access Layer
- Database Layer

## 3. Project Structure

```text
PPDK-Learning-Platform/
├── backend/
│   ├── api/
│   ├── data-access/
│   ├── models/
│   ├── services/
│   │   ├── authentication/
│   │   ├── learning-activity/
│   │   ├── progress-tracking/
│   │   ├── reporting/
│   │   ├── reward/
│   │   └── teacher-dashboard/
│   └── server.js
├── database/
│   ├── schema.sql
│   └── seed.sql
├── frontend/
│   ├── assets/
│   ├── child/
│   ├── shared/
│   ├── teacher/
│   └── index.html
├── tests/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 4. Local Development Setup

### Step 1: Install Required Software

- Node.js 24
- MySQL Server
- Git

Any suitable code editor or IDE can be used.

### Step 2: Clone the Repository

```bash
git clone https://github.com/ekozou7788/PPDK-Learning-Platform.git
cd PPDK-Learning-Platform
```

### Step 3: Install Dependencies

```bash
npm ci
```

### Step 4: Initialize the Database

Start MySQL Server.

Using a MySQL administrator account:

1. Execute database/schema.sql.
2. Execute database/seed.sql once on an empty
   project database.

Create a database account for the application:

```sql
CREATE USER 'ppdk_app'@'127.0.0.1'
IDENTIFIED BY 'YOUR_OWN_PASSWORD';

GRANT SELECT, INSERT, UPDATE, DELETE
ON ppdk_learning.*
TO 'ppdk_app'@'127.0.0.1';
```

Replace YOUR_OWN_PASSWORD with a private,
strong password before executing the statement.

### Step 5: Configure Environment Variables

Copy .env.example to a new file named .env.

Configure the database connection:

```dotenv
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=ppdk_app
DB_PASSWORD=YOUR_OWN_PASSWORD
DB_NAME=ppdk_learning
```

Never commit the .env file or real database
credentials to GitHub.

### Step 6: Start the Server

```bash
npm start
```

Open the application:

http://localhost:3000

### Step 7: Verify the Connection

Server health check:

http://localhost:3000/api/health

Database health check:

http://localhost:3000/api/health/db

The database health check should return:

```json
{
    "status": "ok",
    "database": "connected"
}
```

## 5. Demo Accounts

The following fictional accounts are provided
for development and testing.

| Role | Username | Password / PIN |
|------|----------|----------------|
| Teacher | teacher01 | TeacherDemo2026! |
| Child | child01 | 1234 |
| Child | child02 | 5678 |

The accounts are available in the seed data.
Login functionality is still under development.

## 6. Main System Modules

- Authentication
- Learning Activity
- Progress Tracking
- Reward
- Teacher Dashboard
- Reporting

## 7. Development Guidelines

- Create a separate Git branch for each module.
- Write clear and meaningful commit messages.
- Do not commit node_modules or .env files.
- Do not modify shared database structures
  without discussing changes with the team.
- Test each module before merging into main.
- Use fictional data during development.

## 8. Project Status

Currently under development.