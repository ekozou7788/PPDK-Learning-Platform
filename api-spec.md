# PPDK Learning Platform - API Specification

## 1. General Information

Server URL: http://localhost:3000

API Base URL: http://localhost:3000/api

The endpoint paths below include the `/api` prefix
and are relative to the server URL.

Data Format: JSON

Authentication: Session-based authentication

User Roles:

- child
- teacher

Protected endpoints require an authenticated session.
User identity is obtained from the server-side session.

## 2. Authentication API - Member 1

Status: Implemented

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

### Logout Response

```json
{
    "message": "Logged out successfully"
}
```

The password field accepts a password or a child PIN.

Passwords and password hashes must not be returned
to the frontend.

The server verifies the username, password and role
before creating an authenticated session.

Unauthenticated users cannot access protected endpoints.

## 3. Learning Activity API - Member 2

Status: Implemented

Required Role: child

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/activities | Get available activities |
| GET | /api/activities/:id | Get activity and questions |
| POST | /api/activities/:id/check-answer | Check an answer |

### 3.1 Get Available Activities

Method: GET

Endpoint: `/api/activities`

Returns available and active learning activities.

Example response (selected fields):

```json
{
    "activities": [
        {
            "activity_id": 1,
            "title": "Basic Addition",
            "description": "Practice simple addition.",
            "category": "numeracy",
            "difficulty": "easy"
        },
        {
            "activity_id": 2,
            "title": "Pattern Recognition",
            "description": "Recognise and complete simple patterns.",
            "category": "cognitive",
            "difficulty": "easy"
        }
    ]
}
```

Only active learning activities are available to children.

### 3.2 Get Activity Details

Method: GET

Endpoint: `/api/activities/:id`

Example endpoint:

```text
/api/activities/1
```

Returns the selected activity, its questions and
available answer options.

Example response (abridged):

```json
{
    "activity": {
        "activity_id": 1,
        "title": "Basic Addition",
        "description": "Practice simple addition.",
        "category": "numeracy",
        "difficulty": "easy",
        "questions": [
            {
                "question_id": 1,
                "question_text": "What is 1 + 1?",
                "image_url": null,
                "audio_url": null,
                "display_order": 1,
                "options": [
                    {
                        "option_id": 1,
                        "question_id": 1,
                        "option_text": "1",
                        "image_url": null
                    },
                    {
                        "option_id": 2,
                        "question_id": 1,
                        "option_text": "2",
                        "image_url": null
                    },
                    {
                        "option_id": 3,
                        "question_id": 1,
                        "option_text": "3",
                        "image_url": null
                    }
                ]
            }
        ]
    }
}
```

The question response must not expose correct-answer
flags before an answer is submitted.

Questions are displayed according to their display order.

### 3.3 Check Answer

Method: POST

Endpoint: `/api/activities/:id/check-answer`

Example endpoint:

```text
/api/activities/1/check-answer
```

Request body:

```json
{
    "question_id": 1,
    "option_id": 2
}
```

Example correct answer response:

```json
{
    "is_correct": true,
    "message": "Great job!"
}
```

Example incorrect answer response:

```json
{
    "is_correct": false,
    "message": "Good try!"
}
```

The feedback messages are illustrative examples.

The backend determines whether the selected answer
is correct.

The backend must verify that:

- The activity exists and is active.
- The question belongs to the selected activity.
- The selected option belongs to the selected question.
- The user has an authenticated child session.

The answer-check endpoint provides answer feedback
without permanently saving the activity result.

### 3.4 Error Handling

| Code | Description |
|------|-------------|
| 400 | Invalid activity ID or request data |
| 401 | Authentication required |
| 403 | Child role required |
| 404 | Activity, question or answer option not found |
| 500 | Internal server error |

Teachers and unauthenticated users cannot submit
learning activity answers.

### 3.5 Supported Learning Activities

| Activity | Category |
|----------|----------|
| Basic Addition | Numeracy |
| Pattern Recognition | Cognitive Skills |

Both activities use the same learning activity API
and answer-checking service.

The module supports database-driven questions
and multiple-choice answer options.

### 3.6 Integration Notes

The learning activity interface supports:

- Activity selection.
- Question navigation.
- Answer checking.
- Immediate visual feedback.
- Optional voice feedback.
- Activity progress display.
- Final score display.
- Activity restart.
- Temporary network error handling.

The final score is currently displayed on the frontend.

Permanent result storage, authoritative score calculation
and reward points will be handled by Member 3.

Performance testing will be completed during
final system integration.

## 4. Progress Tracking API - Member 3

Status: Planned

Required Role: child

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/progress/results | Submit learning results |
| GET | /api/progress/history | Get learning history |
| GET | /api/progress/summary | Get progress summary |

### Submit Results Request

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

The backend must calculate the score.

The child identity must come from the session.

The backend must validate the submitted questions
and selected answer options.

The frontend must not determine the final score
stored in the database.

A repeated attempt token must not create duplicate
learning records or duplicate rewards.

Children can only access their own learning history
and progress information.

Detailed response formats will be finalised
during Member 3 development.

## 5. Reward API - Member 3

Status: Planned

Required Role: child

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/rewards | Get reward history |
| GET | /api/rewards/summary | Get total reward points |

### Reward Rules

- Correct answer: 10 points.
- Incorrect answer: 0 points.

Learning results and rewards must be saved
within the same database transaction.

Reward points must be calculated by the backend.

Children can only access their own rewards.

A repeated activity submission with the same attempt
token must not generate additional reward points.

Detailed response formats will be finalised
during Member 3 development.

## 6. Teacher Dashboard API - Member 4

Status: Planned

Required Role: teacher

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/teacher/students | Get assigned students |
| GET | /api/teacher/students/:id/progress | Get student progress |
| GET | /api/teacher/dashboard | Get dashboard summary |

These endpoints are restricted to the teacher role.

Teachers can only access students assigned to them.

The teacher dashboard will retrieve learning results,
activity progress and reward information from
the backend.

Detailed response formats will be finalised
during Member 4 development.

## 7. Reporting API - Member 4

Status: Planned

Required Role: teacher

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reports/student/:id | Get student report |
| GET | /api/reports/summary | Get learning summary |

Reports are generated from stored learning results
and reward records.

Teacher access restrictions must also apply
to reporting endpoints.

Detailed response formats will be finalised
during Member 4 development.

## 8. System Health API

Status: Implemented

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Check server status |
| GET | /api/health/db | Check database connection |

### Server Health Response

```json
{
    "status": "ok"
}
```

### Database Connection Error Response

```json
{
    "status": "error",
    "database": "disconnected"
}
```

Database credentials and internal error details
must not be exposed to the frontend.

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

These status codes are used or reserved for
the relevant system endpoints.

### Standard Error Response

```json
{
    "error": "Error message"
}
```

System health endpoints may use a different
response format to report connection status.

Internal database errors, passwords and other
sensitive information must not be exposed.

## 10. Frontend Navigation

### Login and Role-Based Navigation

| Role | Destination |
|------|-------------|
| Child | /child/home.html |
| Teacher | /teacher/dashboard.html |

### Child Learning Pages

| Page | Path |
|------|------|
| Child Home | /child/home.html |
| Learning Activity | /child/activity.html?id=:id |

Example:

```text
/child/activity.html?id=1
```

The child home page displays available learning
activities retrieved from the backend API.

The learning activity page loads the selected
activity and its questions.

Unauthenticated users are redirected to the login page.

Users attempting to access a page intended for another
role are redirected to the appropriate page.

Additional progress, reward and teacher pages
will be added during later development stages.

## 11. Shared Development Rules

- Use JSON for API requests and responses.
- Use parameterized database queries.
- Validate all user inputs on the backend.
- Never trust user-supplied roles or user IDs.
- Enforce authentication and role permissions.
- Never expose database credentials or password hashes.
- Never expose correct-answer flags in question responses.
- Calculate permanent learning scores on the backend.
- Calculate reward points on the backend.
- Prevent duplicate learning result submissions.
- Reuse the shared API client where appropriate.
- Maintain separation between architectural layers.
- Coordinate API changes with the team.
- Run automated tests before merging changes into main.

## 12. Specification Status

| Module | Responsible Member | Status |
|--------|--------------------|--------|
| System Foundation | Member 1 | Implemented |
| Authentication | Member 1 | Implemented |
| Shared Frontend Resources | Member 1 | Implemented |
| Learning Activity | Member 2 | Implemented |
| Interactive Practice and Feedback | Member 2 | Implemented |
| Progress Tracking | Member 3 | Planned |
| Reward System | Member 3 | Planned |
| Teacher Dashboard | Member 4 | Planned |
| Reporting | Member 4 | Planned |
| Final System Integration | All Members | Pending |

The authentication and learning activity API
specifications have been updated based on the
implemented modules.

The progress tracking, reward, teacher dashboard
and reporting API specifications remain planned
interfaces for subsequent development.

Final performance testing, system integration testing
and deployment verification will be conducted after
all modules have been implemented.