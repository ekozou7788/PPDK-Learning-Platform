# PPDK Learning Platform

CSE341W Assignment 2 - Group 2

A quality-driven web-based learning platform for children with special needs at PPDK USM.

## 1. Project Overview

The PPDK Learning Platform is designed to support interactive learning activities for children with special needs and help teachers monitor student learning progress.

The system focuses on accessibility, usability, security, maintainability, modularity, performance and reliability.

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
| Voice Feedback | Web Speech API |

## 3. Software Architecture

The system follows Client-Server Architecture and Layered Architecture.

### Presentation Layer

Provides the user interfaces for children and teachers using HTML, CSS and JavaScript.

### API Layer

Receives HTTP requests from the frontend, validates access permissions and returns JSON responses.

### Business Logic Layer

Handles the main system functions, including authentication, learning activities, progress tracking, rewards, teacher dashboard and reporting.

### Data Access Layer

Manages database connections, parameterised queries and database operations.

### Database Layer

Stores user accounts, learning activities, questions, answers, learning results and rewards using MySQL.

## 4. Project Structure

```text
PPDK-Learning-Platform/
├── backend/
│   ├── api/
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   ├── authRoutes.js
│   │   ├── activityRoutes.js
│   │   ├── progressRoutes.js
│   │   └── rewardRoutes.js
│   ├── data-access/
│   │   ├── connection.js
│   │   ├── userRepository.js
│   │   ├── activityRepository.js
│   │   ├── progressRepository.js
│   │   └── rewardRepository.js
│   ├── models/
│   ├── services/
│   │   ├── authentication/
│   │   │   └── authService.js
│   │   ├── learning-activity/
│   │   │   └── activityService.js
│   │   ├── progress-tracking/
│   │   │   └── progressService.js
│   │   ├── reward/
│   │   │   └── rewardService.js
│   │   ├── reporting/
│   │   └── teacher-dashboard/
│   └── server.js
├── database/
│   ├── schema.sql
│   └── seed.sql
├── frontend/
│   ├── assets/
│   ├── child/
│   │   ├── home.html
│   │   ├── home.css
│   │   ├── home.js
│   │   ├── activity.html
│   │   ├── activity.css
│   │   ├── activity.js
│   │   ├── progress.html
│   │   ├── rewards.html
│   │   ├── records.css
│   │   └── records.js
│   ├── shared/
│   │   ├── api-client.js
│   │   ├── auth-preview.js
│   │   └── theme.css
│   ├── teacher/
│   │   └── dashboard.html
│   ├── index.html
│   ├── login.css
│   └── login.js
├── tests/
│   ├── userRepository.test.js
│   ├── authService.test.js
│   ├── authMiddleware.test.js
│   ├── authApi.test.js
│   ├── activityRepository.test.js
│   ├── activityService.test.js
│   ├── activityApi.test.js
│   ├── progressRepository.test.js
│   ├── progressService.test.js
│   ├── rewardRepository.test.js
│   └── progressRewardApi.test.js
├── .env.example
├── .gitignore
├── api-spec.md
├── package.json
├── package-lock.json
└── README.md
```

The authentication, learning activity, progress tracking and reward modules have been implemented.

The temporary teacher dashboard will be replaced during teacher dashboard development.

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

Status: Implemented

Responsible for:

- Child and teacher login.
- Password verification.
- Session management.
- Logout.
- Role-based access control.
- Login rate limiting.

### 8.2 Learning Activity

Status: Implemented

Responsible for:

- Displaying available learning activities.
- Presenting questions and answer options.
- Checking answers.
- Providing immediate visual feedback.
- Providing optional audio feedback.
- Supporting numeracy and cognitive learning activities.

### 8.3 Progress Tracking

Status: Implemented

Responsible for:

- Recording activity completion.
- Recording individual submitted answers.
- Calculating learning results on the backend.
- Displaying learning history.
- Displaying progress summaries.
- Preventing duplicate learning records.
- Supporting result submission retry.

### 8.4 Reward

Status: Implemented

Responsible for:

- Awarding points based on correct answers.
- Managing reward records.
- Displaying total earned points.
- Displaying individual reward history.
- Preventing duplicate rewards.

### 8.5 Teacher Dashboard

Status: Pending

Responsible for:

- Displaying assigned students.
- Monitoring student learning progress.
- Displaying completed activities.
- Displaying performance summaries.

### 8.6 Reporting

Status: Pending

Responsible for:

- Generating student progress reports.
- Summarising learning performance.
- Presenting learning results to authorised teachers.

## 9. API Overview

### 9.1 Authentication API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Get the current logged-in user |
| POST | /api/auth/logout | Destroy the current session |

Example login request:

```json
{
    "username": "child01",
    "password": "1234",
    "role": "child"
}
```

Example successful response:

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

### 9.2 Learning Activity API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/activities | Get available learning activities |
| GET | /api/activities/:id | Get activity details and questions |
| POST | /api/activities/:id/check-answer | Check a selected answer |

All learning activity endpoints require child authentication.

Correct-answer flags are not included in the question response.

### 9.3 Progress Tracking API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/progress/results | Submit learning results |
| GET | /api/progress/history | Get learning history |
| GET | /api/progress/summary | Get progress summary |

Example result submission:

```json
{
    "activity_id": 1,
    "attempt_token": "550e8400-e29b-41d4-a716-446655440000",
    "answers": [
        {
            "question_id": 1,
            "selected_option_id": 2
        },
        {
            "question_id": 2,
            "selected_option_id": 5
        },
        {
            "question_id": 3,
            "selected_option_id": 8
        }
    ]
}
```

Example successful response:

```json
{
    "result": {
        "result_id": 1,
        "activity_id": 1,
        "total_questions": 3,
        "correct_answers": 3,
        "accuracy": 100,
        "points": 30,
        "already_saved": false
    }
}
```

The backend validates the submitted answers and calculates the final score.

The child identity is obtained from the authenticated session.

Repeated submissions using the same attempt token must not create duplicate learning records.

### 9.4 Reward API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/rewards | Get individual reward history |
| GET | /api/rewards/summary | Get reward summary |

Example reward summary response:

```json
{
    "summary": {
        "total_points": 30,
        "total_rewards": 1
    }
}
```

All progress tracking and reward endpoints require child authentication.

### 9.5 Teacher Dashboard API

Status: Planned

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/teacher/students | Get assigned students |
| GET | /api/teacher/students/:id/progress | Get student progress |
| GET | /api/teacher/dashboard | Get dashboard summary |

### 9.6 Reporting API

Status: Planned

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reports/student/:id | Get student report |
| GET | /api/reports/summary | Get learning summary |

Teacher dashboard and reporting endpoints must be restricted to authorised teachers.

Teachers must only be allowed to access their assigned students.

### 9.7 System Health API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Check server status |
| GET | /api/health/db | Check database connection |

### 9.8 Common HTTP Status Codes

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

Refer to `api-spec.md` for the detailed API specification.

## 10. Shared Backend Resources

### 10.1 Database Connection

All backend modules should use:

```text
backend/data-access/connection.js
```

Do not create unnecessary separate database connections or hard-code database credentials.

### 10.2 Authentication Middleware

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

Each module owner must implement the required resource-level permission checks in addition to role checks.

### 10.3 Database Transactions

The progress tracking and reward modules use database transactions to maintain data consistency.

The following records are saved within the same transaction:

- Activity result.
- Individual submitted answers.
- Reward record.

If any database operation fails, the transaction is rolled back to prevent incomplete learning records.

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

The shared API client handles JSON requests, responses and HTTP errors.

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

### 11.5 Frontend Navigation

| Role | Page | Path |
|------|------|------|
| All users | Login | / |
| Child | Home | /child/home.html |
| Child | Learning Activity | /child/activity.html?id=1 |
| Child | Learning Progress | /child/progress.html |
| Child | Rewards | /child/rewards.html |
| Teacher | Dashboard | /teacher/dashboard.html |

Protected pages require an authenticated session.

Users attempting to access pages belonging to another role are redirected to their appropriate home page.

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

### Database Integrity Rules

- Each username must be unique.
- Each question belongs to a learning activity.
- Each answer option belongs to a question.
- Each learning result belongs to a child and an activity.
- Each attempt token must be unique.
- Each question can only have one submitted answer per result.
- Each learning result has one reward record.
- Reward points cannot be negative.
- Correct answers cannot exceed the total number of questions.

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
- Optional voice feedback.
- No time limit for completing learning activities.
- Responsive layouts for tablets and mobile devices.
- Keyboard navigation support.

### 13.2 Security

- Password hashing using Scrypt.
- Parameterised database queries.
- Input validation.
- Session-based authentication.
- Role-based access control.
- Login rate limiting.
- Individual learning record access.
- Server-side score and reward calculation.

The current session configuration is intended for local development.

Production deployment requires HTTPS, secure cookie configuration and a suitable persistent session store.

### 13.3 Maintainability and Modularity

- Separation of frontend, API, business logic and data access.
- Independent service modules.
- Shared API client and authentication middleware.
- Shared UI theme.
- Clear directory structure.
- Shared API specification.
- Automated tests for individual modules.

### 13.4 Performance

- Immediate visual feedback for learning interactions.
- Optional audio feedback for learning interactions.
- Reuse of database connections through a connection pool.
- Separation of frontend interactions from database operations where appropriate.

Final performance measurements will be conducted after all system modules have been integrated.

### 13.5 Reliability and Basic Fault Tolerance

- Input validation.
- Database constraints.
- Transaction-based result and reward recording.
- Duplicate submission prevention.
- Error handling and clear feedback.
- Retry support for failed result submissions.
- Automated testing of implemented functions.

If a network or server error occurs during result submission, the child can retry saving the same attempt.

The attempt token prevents repeated submissions from creating duplicate learning records and rewards.

The unsaved attempt is retained while the activity page remains open.

Full offline learning and persistent offline storage are not implemented.

All selected quality attributes must be supported by actual implementation and testing evidence before the final demonstration.

## 14. Automated Testing

MySQL Server must be running before executing database-related tests.

Run all automated tests using:

```bash
node --test tests/*.test.js
```

### 14.1 Automated Test Summary

| Module | Test File | Number of Test Cases |
|--------|-----------|----------------------|
| Authentication | userRepository.test.js | 3 |
| Authentication | authService.test.js | 6 |
| Authentication | authMiddleware.test.js | 6 |
| Authentication | authApi.test.js | 9 |
| Learning Activity | activityRepository.test.js | 7 |
| Learning Activity | activityService.test.js | 9 |
| Learning Activity | activityApi.test.js | 14 |
| Progress Tracking | progressRepository.test.js | 5 |
| Progress Tracking | progressService.test.js | 13 |
| Reward | rewardRepository.test.js | 3 |
| Progress and Reward | progressRewardApi.test.js | 10 |
| **Total** | | **85** |

### 14.2 Authentication Testing

The authentication tests cover:

- Database access.
- Valid and invalid login credentials.
- Password verification.
- Role-based access control.
- Session management.
- User logout.
- Login rate limiting.

### 14.3 Learning Activity Testing

The learning activity tests cover:

- Retrieving available activities.
- Retrieving activity details and questions.
- Retrieving answer options.
- Correct and incorrect answer checking.
- Invalid activity and question identifiers.
- Protection of correct-answer flags.
- Authentication and role restrictions.

### 14.4 Progress Tracking and Reward Testing

The progress tracking and reward tests cover:

- Learning result validation.
- Server-side score calculation.
- Individual answer recording.
- Reward point calculation.
- Learning history retrieval.
- Progress summary retrieval.
- Reward history and summary retrieval.
- Duplicate submission prevention.
- Invalid answer rejection.
- Individual learning record access.
- Authentication and role restrictions.

### 14.5 Final System Testing

Final system testing will include:

- Functional testing.
- Integration testing.
- Regression testing.
- Usability testing.
- Accessibility testing.
- Performance testing.
- Basic fault tolerance testing.
- Responsive interface testing.

All relevant automated tests should pass before merging changes into the main branch.

Final performance measurements and demonstration evidence will be collected after all modules are completed.

## 15. GitHub Development Workflow

Each member should develop their assigned modules in a separate feature branch.

### 15.1 Recommended Branches

| Member | Branch |
|--------|--------|
| Member 1 | feature/authentication |
| Member 2 | feature/learning-activity |
| Member 3 | feature/progress-reward |
| Member 4 | feature/teacher-reporting |

### 15.2 Development Process

1. Pull the latest changes from the main branch.
2. Create or switch to the assigned feature branch.
3. Implement the assigned module.
4. Test the implemented functions.
5. Commit changes using clear commit messages.
6. Push the feature branch to GitHub.
7. Create a pull request.
8. Review and merge the completed changes.
9. Perform integration testing after merging.

### 15.3 Development Rules

- Do not make unnecessary changes to other members' modules.
- Do not commit directly to the main branch during feature development.
- Discuss changes to shared files before modifying them.
- Follow the agreed API specification.
- Use meaningful English comments and variable names.
- Use the shared UI theme where appropriate.
- Test code before creating a pull request.
- Record actual individual contributions accurately.

The following files and directories must not be committed:

- `.env`
- `.idea/`
- `node_modules/`
- Real passwords or session secrets.
- Sensitive personal information.

## 16. Learning Activity Module

The learning activity module provides interactive learning activities for children.

### 16.1 Supported Learning Activities

| Activity | Category | Questions |
|----------|----------|-----------|
| Basic Addition | Numeracy | 3 |
| Pattern Recognition | Cognitive Skills | 3 |

### 16.2 Implemented Features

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

### 16.3 Design Considerations

The learning interface uses a soft dusty blue colour theme, large buttons, simple instructions and supportive feedback.

The system does not impose a time limit on children.

Voice feedback is optional and uses the browser's built-in speech synthesis functionality.

Voice availability depends on the browser and device.

The learning activity module follows the layered architecture and separates presentation, API, business logic and database access.

### 16.4 Integration with Progress Tracking

After completing a learning activity, the submitted answers are sent to the Progress Tracking API.

The backend calculates the final score and reward points.

Learning records are stored in MySQL and can be retrieved through the learning progress and reward pages.

## 17. Progress Tracking and Reward Module

The progress tracking module records children's learning activities and calculates their performance.

The reward module encourages children by awarding points based on their correct answers.

### 17.1 Implemented Features

- Automatic saving of completed learning activities.
- Server-side score calculation.
- Individual learning history.
- Learning progress summary.
- Reward point calculation.
- Individual reward history.
- Duplicate submission prevention.
- Database transaction management.
- Retry support when saving fails.

### 17.2 Learning Progress Summary

The learning progress summary provides:

- Total learning attempts.
- Number of distinct completed activities.
- Total answered questions.
- Total correct answers.
- Overall learning accuracy.

Accuracy is calculated using the following formula:

```text
Accuracy = (Correct Answers / Total Questions) × 100%
```

If no learning records exist, the summary values are zero.

### 17.3 Reward Rules

| Learning Result | Reward Points |
|-----------------|---------------|
| Correct answer | 10 points |
| Incorrect answer | 0 points |

Reward points are calculated using the following formula:

```text
Reward Points = Correct Answers × 10
```

For example, if a child answers three questions correctly, the child receives 30 points.

Reward points are calculated by the backend instead of the frontend.

Each completed learning result has one reward record, including results with zero points.

Repeated submissions must not generate duplicate rewards.

### 17.4 Frontend Pages

| Page | Purpose |
|------|---------|
| /child/home.html | Child home and module navigation |
| /child/activity.html | Learning activity and result submission |
| /child/progress.html | Learning history and progress summary |
| /child/rewards.html | Reward points and reward history |

### 17.5 Duplicate Submission Prevention

Each learning attempt is assigned a unique attempt token.

If an identical attempt is submitted again, the backend returns the existing learning result instead of creating another record.

A conflicting submission using an existing attempt token is rejected.

This prevents duplicate learning records and duplicate rewards.

### 17.6 Data Consistency

Learning results, individual answers and reward records are saved within the same database transaction.

If any database operation fails, all related changes are rolled back.

This prevents situations where a learning result is saved without its corresponding answers or reward record.

### 17.7 Result Submission Retry

If a temporary network or server error occurs during result submission, the child can retry saving the result.

The same attempt token is used during the retry.

The system retains the unsaved attempt while the activity page remains open.

Full offline storage is outside the current prototype scope.

### 17.8 Access Control

Children can only access their own learning history, progress summary and reward records.

The child identity is obtained from the authenticated session.

The backend does not rely on a child ID or score supplied by the frontend.

### 17.9 Integration with Teacher Dashboard

Learning results and reward records stored by this module will be used by the Teacher Dashboard and Reporting modules.

The teacher-facing modules will retrieve stored learning data to display student progress and performance summaries.

## 18. Current Development Status

| Module | Responsible Member | Status |
|--------|--------------------|--------|
| Project Infrastructure | Member 1 | Completed |
| Database Setup | Member 1 | Completed |
| Authentication | Member 1 | Implemented |
| Shared Frontend Resources | Member 1 | Implemented |
| Learning Activity | Member 2 | Implemented |
| Progress Tracking | Member 3 | Implemented |
| Reward System | Member 3 | Implemented |
| Teacher Dashboard | Member 4 | Pending |
| Reporting | Member 4 | Pending |
| Final System Integration | All Members | Pending |
| Final Quality Attribute Evaluation | All Members | Pending |
| Deployment and Demonstration | All Members | Pending |

The authentication, learning activity, progress tracking and reward modules are ready for further system integration, subject to successful testing.

The next development stage focuses on the Teacher Dashboard and Reporting modules.

## 19. Current Prototype Limitations

- The prototype uses pre-assigned demo accounts.
- Public user registration is not implemented.
- The application currently runs in a local development environment.
- Learning activities currently focus on numeracy and cognitive skills.
- Full offline learning is not implemented.
- Unsaved learning attempts are not retained after the activity page is closed or refreshed.
- Teacher dashboard and reporting features are pending implementation.
- Final performance measurements and deployment are pending.

These limitations define the current development scope of the prototype and will be reviewed during final system integration.