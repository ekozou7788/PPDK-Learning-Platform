# PPDK Learning Platform - API Specification

## 1. General Information

Base URL: http://localhost:3000/api

Data Format: JSON

Authentication: Session-based authentication

User Roles:

- child
- teacher

Protected endpoints require an authenticated session.
User identity is obtained from the server-side session.

## 2. Authentication API - Member 1

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Log in |
| POST | /api/auth/logout | Log out |
| GET | /api/auth/me | Get current user |

### Login Request

```json
{
    "username": "child01",
    "password": "1234",
    "role": "child"
}
```

### Successful Login Response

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

The password field accepts a password or a child PIN.
Passwords and password hashes must not be returned
to the frontend.

## 3. Learning Activity API - Member 2

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/activities | Get available activities |
| GET | /api/activities/:id | Get activity and questions |
| POST | /api/activities/:id/check-answer | Check an answer |

The question response must not expose correct-answer
flags before an answer is submitted.

The answer-check endpoint provides immediate feedback.

## 4. Progress Tracking API - Member 3

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/progress/results | Submit learning results |
| GET | /api/progress/history | Get learning history |
| GET | /api/progress/summary | Get progress summary |

### Submit Results Request

```json
{
    "activity_id": 1,
    "attempt_token": "unique-attempt-uuid",
    "answers": [
        {
            "question_id": 1,
            "selected_option_id": 2
        }
    ]
}
```

The backend must calculate the score.
The child identity must come from the session.

A repeated attempt token must not create duplicate
learning records or duplicate rewards.

## 5. Reward API - Member 3

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/rewards | Get reward history |
| GET | /api/rewards/summary | Get total reward points |

Reward Rules:

- Correct answer: 10 points
- Incorrect answer: 0 points

Learning results and rewards must be saved
within the same database transaction.

Reward points must be calculated by the backend.

## 6. Teacher Dashboard API - Member 4

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/teacher/students | Get assigned students |
| GET | /api/teacher/students/:id/progress | Get student progress |
| GET | /api/teacher/dashboard | Get dashboard summary |

These endpoints are restricted to the teacher role.

Teachers can only access students assigned to them.

## 7. Reporting API - Member 4

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reports/student/:id | Get student report |
| GET | /api/reports/summary | Get learning summary |

Reports are generated from stored learning results
and reward records.

Teacher access restrictions must also apply
to reporting endpoints.

## 8. System Health API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Check server status |
| GET | /api/health/db | Check database connection |

## 9. HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Successful request |
| 201 | Record created |
| 400 | Invalid request |
| 401 | Authentication required or invalid credentials |
| 403 | Access denied |
| 404 | Resource not found |
| 409 | Data conflict |
| 429 | Too many requests |
| 500 | Internal server error |
| 503 | Service unavailable |

### Error Response

```json
{
    "error": "Error message"
}
```

## 10. Frontend Navigation

| Role | Destination |
|------|-------------|
| Child | /child/home.html |
| Teacher | /teacher/dashboard.html |

## 11. Shared Development Rules

- Use JSON for API requests and responses.
- Use parameterized database queries.
- Validate all user inputs on the backend.
- Never trust user-supplied roles or user IDs.
- Enforce authentication and role permissions.
- Never expose database credentials or password hashes.
- Coordinate API changes with the team.

## 12. Specification Status

Initial draft.

Detailed response formats for each business module
will be agreed upon before integration.
