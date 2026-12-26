# PPDK Learning Platform

CSE341W Assignment 2 - Group 2

A quality-driven web-based learning platform for children with special needs at PPDK USM.

## 1. Project Overview

The PPDK Learning Platform is designed to support interactive learning activities for children with special needs and help teachers monitor student learning progress.

The system focuses on accessibility, usability, security, maintainability and modularity.

The platform provides two user roles:

- Child: Participates in learning activities, views learning progress and receives rewards.
- Teacher: Monitors student learning progress and views reports.

The prototype uses pre-assigned demo accounts instead of public registration.

## 2. Technology Stack

| Component | Technology |
|-----------|------------|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Development Environment | WebStorm |
| Version Control | Git and GitHub |
| Testing | Node.js Test Runner |

## 3. Software Architecture

The system follows Client-Server Architecture and Layered Architecture.

### Presentation Layer

Provides the user interfaces for children and teachers using HTML, CSS and JavaScript.

### API Layer

Receives HTTP requests from the frontend and returns JSON responses.

### Business Logic Layer

Handles the main system functions, including authentication, learning activities, progress tracking, rewards, teacher dashboard and reporting.

### Data Access Layer

Manages database connections and database operations.

### Database Layer

Stores user accounts, learning activities, questions, answers, learning results and rewards using MySQL.

## 4. Project Structure

```text
PPDK-Learning-Platform/
├── backend/
│   ├── api/
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   └── authRoutes.js
│   ├── data-access/
│   │   ├── connection.js
│   │   └── userRepository.js
│   ├── models/
│   ├── services/
│   │   ├── authentication/
│   │   │   └── authService.js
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
│   │   └── home.html
│   ├── shared/
│   │   ├── api-client.js
│   │   ├── auth-preview.js
│   │   └── theme.css
│   ├── teacher/
│   │   └── dashboard.html
│   ├── index.html
│   ├── login.css
│   └── login.js
├── docs/
│   └── api-spec.md
├── tests/
│   ├── userRepository.test.js
│   ├── authService.test.js
│   ├── authMiddleware.test.js
│   └── authApi.test.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

The child home and learning activity pages have been implemented.

The temporary teacher dashboard will be replaced during
teacher dashboard development.
## 5. Team Responsibilities

| Member | Responsibility | Main Modules |
|--------|----------------|--------------|
| Member 1 | Architecture, project infrastructure, database, authentication, integration and deployment coordination | Authentication |
| Member 2 | Child learning interface, learning activities and question interaction | Learning Activity |
| Member 3 | Learning progress, result recording and reward management | Progress Tracking and Reward |
| Member 4 | Teacher interface, student progress monitoring and reporting | Teacher Dashboard and Reporting |

Each member is responsible for implementing and testing their assigned modules.

All members should participate in system integration and final system testing.

## 6. Installation and Setup

### 6.1 Prerequisites

Install the following software before running the project:

- Git
- Node.js 24.x
- npm
- MySQL Server
- WebStorm or another suitable code editor

### 6.2 Clone the Repository

Make sure you have been granted access to the GitHub repository.

```bash
git clone https://github.com/ekozou7788/PPDK-Learning-Platform.git
```

Enter the project directory:

```bash
cd PPDK-Learning-Platform
```

### 6.3 Install Dependencies

Run the following command in the project directory:

```bash
npm ci
```

This installs the dependencies recorded in `package-lock.json`.

Do not upload the `node_modules` directory to GitHub.

### 6.4 Set Up the Database

Make sure MySQL Server is running.

Connect to MySQL using an administrator account.

Execute the following SQL files in order:

1. `database/schema.sql`
2. `database/seed.sql`

The schema file creates the database and required tables.

The seed file inserts the initial demo accounts and learning activity data.

The database name is:

```text
ppdk_learning
```

Run `seed.sql` only once on a newly created database to avoid duplicate data.

### 6.5 Create a Database Application Account

Create a dedicated MySQL account for the application instead of using the root account.

The following is an example for local development:

```sql
CREATE USER IF NOT EXISTS 'ppdk_app'@'127.0.0.1'
IDENTIFIED BY 'your_database_password';

GRANT SELECT, INSERT, UPDATE, DELETE
ON ppdk_learning.*
TO 'ppdk_app'@'127.0.0.1';
```

Replace `your_database_password` with your own password.

If the application account already exists, use its existing password.

Do not use real database passwords in committed source files.

### 6.6 Configure Environment Variables

Create a `.env` file in the project root directory using `.env.example` as a template.

Example configuration:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=ppdk_app
DB_PASSWORD=your_database_password
DB_NAME=ppdk_learning
SESSION_SECRET=your_generated_session_secret
```

Generate a session secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `SESSION_SECRET` in the `.env` file.

Each developer should use their own local database password and session secret.

Do not commit the `.env` file to GitHub.

### 6.7 Start the Application

Run:

```bash
npm start
```

Open the following address in a web browser:

```text
http://localhost:3000
```

The application currently runs on a local development server.

### 6.8 Check Server and Database Status

Check the server status:

```text
http://localhost:3000/api/health
```

Expected response:

```json
{
  "status": "ok"
}
```

Check the database connection:

```text
http://localhost:3000/api/health/db
```

Expected response:

```json
{
  "status": "ok",
  "database": "connected"
}
```

Both the server and the database connection should be working before module development begins.

## 7. Demo Accounts

The following accounts are provided for development, testing and system demonstration.

| Role | Username | Password |
|------|----------|----------|
| Teacher | teacher01 | TeacherDemo2026! |
| Child | child01 | 1234 |
| Child | child02 | 5678 |

The demo teacher is assigned to both demo children.

These accounts contain fictional data and are intended for prototype testing only.

Passwords are stored as hashes in the database instead of plain text.

Do not reuse the demo passwords for real user accounts.

## 8. System Modules

### 8.1 Authentication

Responsible for:

- Child and teacher login.
- Password verification.
- Session management.
- Logout.
- Role-based access control.
- Login rate limiting.

### 8.2 Learning Activity

Responsible for:

- Displaying available learning activities.
- Presenting questions and answer options.
- Checking answers.
- Providing immediate visual and audio feedback.
- Supporting numeracy and cognitive learning activities.

### 8.3 Progress Tracking

Responsible for:

- Recording activity completion.
- Recording correct and incorrect answers.
- Calculating learning results.
- Displaying learning history and progress.

### 8.4 Reward

Responsible for:

- Awarding points based on correct answers.
- Managing reward records.
- Displaying total earned points.
- Preventing duplicate rewards.

### 8.5 Teacher Dashboard

Responsible for:

- Displaying assigned students.
- Monitoring student learning progress.
- Displaying completed activities and performance summaries.

### 8.6 Reporting

Responsible for:

- Generating student progress reports.
- Summarising learning performance.
- Presenting learning results to authorised teachers.

## 9. Authentication API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Get the current logged-in user |
| POST | /api/auth/logout | Destroy the current session |

### 9.1 Example Login Request

```json
{
  "username": "child01",
  "password": "1234",
  "role": "child"
}
```

### 9.2 Example Successful Response

```json
{
  "user": {
    "user_id": 2,
    "username": "child01",
    "full_name": "Demo Child A",
    "role": "child"
  }
}
```

### 9.3 Common HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required or failed |
| 403 | Access denied |
| 404 | Resource not found |
| 409 | Resource conflict |
| 429 | Too many requests |
| 500 | Internal server error |
| 503 | Service unavailable |

Refer to `docs/api-spec.md` for the shared API specification and planned module endpoints.

## 10. Shared Backend Resources

### Database Connection

All backend modules should use:

```text
backend/data-access/connection.js
```

Do not create unnecessary separate database connections or hard-code database credentials.

### Authentication Middleware

The following file provides shared authentication and authorisation functions:

```text
backend/api/middleware/authMiddleware.js
```

Available functions:

- `requireAuth`: Requires an authenticated user.
- `requireRole('child')`: Requires an authenticated child.
- `requireRole('teacher')`: Requires an authenticated teacher.

All protected API endpoints must use the appropriate authentication middleware.

User identity must come from the server-side session.

Teachers must only be allowed to access student records within their assigned scope.

Each module owner must implement the required resource-level permission checks in addition to role checks.

## 11. Shared Frontend Resources

All frontend modules should use the shared resources to maintain consistent design and reduce duplicated code.

### 11.1 Shared Files

| File | Purpose |
|------|---------|
| frontend/shared/api-client.js | Shared backend API requests |
| frontend/shared/theme.css | Shared colour definitions |
| frontend/shared/auth-preview.js | Temporary authentication preview logic |

### 11.2 API Client

Import the shared API client into frontend pages:

```html
<script src="/shared/api-client.js" defer></script>
```

Example GET request:

```javascript
api.get('/activities');
```

Example POST request:

```javascript
api.post('/progress/results', data);
```

The activity and progress endpoints must be implemented by their respective module owners.

### 11.3 Shared Colour Theme

Import the shared theme into frontend pages:

```html
<link rel="stylesheet" href="/shared/theme.css">
```

The platform uses dusty blue and warm cream as its main colours.

| Colour | Hex Code | Purpose |
|--------|----------|---------|
| Dusty Blue | #3E6680 | Primary buttons |
| Light Blue Grey | #EAF0F3 | Page background |
| Warm Cream | #FFFEF9 | Content cards |
| Dark Blue Grey | #29485D | Main text |
| Soft Blue | #DFEAF2 | Selected items |
| Soft Honey Yellow | #F2DEAB | Rewards |

### 11.4 UI Design Guidelines

- Use large buttons and readable text.
- Use simple layouts and clear instructions.
- Provide gentle and encouraging feedback.
- Maintain sufficient contrast between text and backgrounds.
- Avoid unnecessary animations and visual clutter.
- Support tablet and mobile screen sizes.
- Provide keyboard focus indicators.
- Do not rely on colour alone to communicate information.
- Use consistent colours and interface components.

The design aims to provide a friendly and accessible learning environment for children with special needs.

## 12. Database Structure

The database consists of seven main tables.

| Table | Purpose |
|-------|---------|
| users | Stores child and teacher accounts |
| activities | Stores available learning activities |
| questions | Stores activity questions |
| answer_options | Stores answer choices |
| activity_results | Stores completed activity results |
| activity_answers | Stores individual submitted answers |
| rewards | Stores reward points |

Database changes must be discussed with Member 1 before modifying the shared schema.

Use foreign keys, validation rules and database transactions where appropriate to maintain data integrity.

Do not use real children's personal information for development or testing.

## 13. Quality Attributes

The prototype aims to demonstrate the following quality attributes through implementation and testing.

### 13.1 Usability and Accessibility

- Large interactive elements.
- Clear instructions and simple navigation.
- Friendly feedback messages.
- Consistent visual design.
- Responsive layouts for tablets and mobile devices.

### 13.2 Security

- Password hashing using Scrypt.
- Parameterised database queries.
- Input validation.
- Session-based authentication.
- Role-based access control.
- Login rate limiting.

The current session configuration is intended for local development.

Production deployment requires HTTPS, secure cookie configuration and a suitable persistent session store.

### 13.3 Maintainability and Modularity

- Separation of frontend, API, business logic and data access.
- Independent service modules.
- Shared API client and authentication middleware.
- Shared UI theme.
- Clear directory structure.

### 13.4 Performance

- Immediate visual and audio feedback for learning interactions.
- Reuse of database connections through a connection pool.
- Separation of frontend interactions from database operations where appropriate.

Performance must be measured during module and system testing.

### 13.5 Reliability and Data Integrity

- Input validation.
- Database constraints.
- Consistent activity result and reward recording.
- Error handling and clear feedback.
- Automated testing of implemented functions.

These quality attributes must be supported by actual implementation and testing evidence before the final demonstration.

## 14. Automated Testing

MySQL Server must be running before executing database-related tests.

Run all automated tests using:

```bash
node --test tests/*.test.js
```

### Authentication Tests

### Automated Test Summary

| Test File | Number of Test Cases |
|-----------|----------------------|
| userRepository.test.js | 3 |
| authService.test.js | 6 |
| authMiddleware.test.js | 6 |
| authApi.test.js | 9 |
| activityRepository.test.js | 7 |
| activityService.test.js | 9 |
| activityApi.test.js | 14 |
| Total | 54 |

The tests cover:

- Database access.
- Valid and invalid login credentials.
- Password verification.
- Role-based access control.
- Session management.
- User logout.
- Login rate limiting.

Additional automated tests should be developed by the other module owners.

All relevant tests should pass before merging changes into the main branch.

## 15. GitHub Development Workflow

Each member should develop their assigned modules in a separate feature branch.

### Recommended Branches

| Member | Branch |
|--------|--------|
| Member 1 | feature/authentication |
| Member 2 | feature/learning-activity |
| Member 3 | feature/progress-reward |
| Member 4 | feature/teacher-reporting |

### Development Process

1. Pull the latest changes from the main branch.
2. Create or switch to the assigned feature branch.
3. Implement the assigned module.
4. Test the implemented functions.
5. Commit changes using clear commit messages.
6. Push the feature branch to GitHub.
7. Create a pull request.
8. Review and merge the completed changes.
9. Perform integration testing after merging.

### Development Rules

- Do not make unnecessary changes to other members' modules.
- Do not commit directly to the main branch during feature development.
- Discuss changes to shared files before modifying them.
- Follow the agreed API specification.
- Use meaningful English comments and variable names.
- Use the shared UI theme where appropriate.
- Test code before creating a pull request.

The following files and directories must not be committed:

- `.env`
- `.idea/`
- `node_modules/`
- Real passwords or session secrets.
- Sensitive personal information.

## Learning Activity Module

The learning activity module provides interactive learning
activities for children.

### Supported Learning Activities

| Activity | Category | Questions |
|----------|----------|-----------|
| Basic Addition | Numeracy | 3 |
| Pattern Recognition | Cognitive Skills | 3 |

### Implemented Features

- Display available learning activities.
- Load questions and answer options from MySQL.
- Display one question at a time.
- Check answers through the backend API.
- Provide immediate visual feedback.
- Provide optional voice feedback.
- Display activity progress and final scores.
- Allow children to restart an activity.
- Handle temporary network errors.
- Support different screen sizes and keyboard navigation.

### Learning Activity API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/activities | Get available activities |
| GET | /api/activities/:id | Get activity details and questions |
| POST | /api/activities/:id/check-answer | Check a selected answer |

All learning activity endpoints require child authentication.

### Design Considerations

The learning interface uses a soft dusty blue colour theme,
large buttons, simple instructions and supportive feedback.

The system does not impose a time limit on children.

Voice feedback is optional and uses the browser's built-in
speech synthesis functionality.

The learning activity module follows the layered architecture
and separates presentation, API, business logic and
database access.

### Integration Status

Activity results are currently calculated and displayed
at the end of an activity.

Permanent result storage, progress tracking and rewards
will be implemented in the next module.

Final system performance testing will be conducted after
all modules have been integrated.