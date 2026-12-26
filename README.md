# PPDK Learning Platform

**CSE341W Assignment 2 — Group 2**

A web-based learning platform designed for children with special needs at PPDK USM.

## 1. Project Overview

The platform provides interactive learning activities for children and helps teachers monitor student learning progress.

The prototype focuses on usability, accessibility, modularity, reliability and performance.

Two learning categories are included:

- Numeracy — Basic Addition
- Cognitive Skills — Pattern Recognition

## 2. Main Features

### Child

- Log in using a pre-assigned account.
- Select and complete learning activities.
- Receive visual and optional audio feedback.
- View learning progress and history.
- Earn reward points.

### Teacher

- Log in using a teacher account.
- View assigned students.
- Monitor student learning progress.
- View individual and overall learning reports.
- Print reports or save them as PDF.

## 3. Technology Stack

| Component | Technology |
|-----------|------------|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Authentication | Session-based authentication |
| Testing | Node.js Test Runner |
| Version Control | Git and GitHub |

## 4. Software Architecture

The system follows Client-Server Architecture and Layered Architecture.

```text
Presentation Layer
        |
     API Layer
        |
Business Logic Layer
        |
 Data Access Layer
        |
     Database
```

The system is divided into independent modules for authentication, learning activities, progress tracking, rewards, teacher dashboard and reporting.

Shared resources are used to reduce duplicated code and improve maintainability.

## 5. Project Structure

```text
PPDK-Learning-Platform/
├── backend/
│   ├── api/
│   ├── data-access/
│   ├── services/
│   └── server.js
├── database/
│   ├── schema.sql
│   └── seed.sql
├── frontend/
│   ├── child/
│   ├── teacher/
│   └── shared/
├── tests/
├── .env.example
├── .gitignore
├── api-spec.md
├── package.json
└── README.md
```

## 6. Installation and Setup

### Prerequisites

- Node.js 24.x
- npm
- MySQL Server
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/ekozou7788/PPDK-Learning-Platform.git
cd PPDK-Learning-Platform
```

Repository access is required.

### Step 2: Install Dependencies

```bash
npm ci
```

### Step 3: Set Up the Database

Start MySQL Server and execute the following files in order:

1. `database/schema.sql`
2. `database/seed.sql`

The database name is `ppdk_learning`.

Run the seed file once on a newly created database.

Create a database application account:

```sql
CREATE USER IF NOT EXISTS 'ppdk_app'@'127.0.0.1'
IDENTIFIED BY 'your_database_password';

GRANT SELECT, INSERT, UPDATE, DELETE
ON ppdk_learning.*
TO 'ppdk_app'@'127.0.0.1';
```

### Step 4: Configure Environment Variables

Create a `.env` file using `.env.example` as a template.

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=ppdk_app
DB_PASSWORD=your_database_password
DB_NAME=ppdk_learning
SESSION_SECRET=your_session_secret
```

Generate a session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Do not commit the `.env` file.

### Step 5: Start the Application

```bash
npm start
```

Open:

http://localhost:3000

### System Health Check

- Server: `/api/health`
- Database: `/api/health/db`

## 7. Demo Accounts

| Role | Username | Password |
|------|----------|----------|
| Teacher | teacher01 | TeacherDemo2026! |
| Child | child01 | 1234 |
| Child | child02 | 5678 |

Both demo children are assigned to the demo teacher.

The accounts contain fictional data and are intended for prototype testing only.

## 8. Testing

Make sure MySQL Server is running before executing the tests.

```bash
node --test --test-concurrency=1 tests/*.test.js
```

| Module | Test Cases |
|--------|------------|
| Authentication | 24 |
| Learning Activity | 30 |
| Progress Tracking and Reward | 31 |
| Teacher Dashboard and Reporting | 37 |
| Total | 122 |

The tests cover authentication, database operations, answer validation, score calculation, reward management, reporting and access control.

Final performance and system-level testing are conducted separately.

## 9. Team Responsibilities

| Member | Assigned Module |
|--------|-----------------|
| Member 1 | System Architecture, Database and Authentication |
| Member 2 | Learning Activity |
| Member 3 | Progress Tracking and Reward |
| Member 4 | Teacher Dashboard and Reporting |
| All Members | Integration, Testing and Evaluation |

## Additional Information

For backend API details, refer to [API Specification](api-spec.md).

This system is an educational prototype using pre-assigned demo accounts. Full offline operation is not supported, and voice feedback depends on browser support.

The current local development configuration is not intended for production use.