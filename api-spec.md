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

The JSON responses in this document are examples.
Actual identifiers, scores and timestamps depend on
the records stored in the database.

## 2. Authentication API - Member 1

Status: Implemented

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Log in |
| POST | /api/auth/logout | Log out |
| GET | /api/auth/me | Get current user |

### 2.1 Login Request

Method: POST

Endpoint: `/api/auth/login`

Request body:

```json
{
    "username": "child01",
    "password": "1234",
    "role": "child"
}
```

### 2.2 Successful Login Response

HTTP Status: 200 OK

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

The server verifies the username, password and role
before creating an authenticated session.

### 2.3 Get Current User

Method: GET

Endpoint: `/api/auth/me`

Returns the currently authenticated user.

Example response:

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

Unauthenticated users receive HTTP 401.

### 2.4 Logout

Method: POST

Endpoint: `/api/auth/logout`

Successful response:

```json
{
    "message": "Logged out successfully"
}
```

The server destroys the current session.

Unauthenticated users cannot access protected endpoints.

### 2.5 Error Handling

| Code | Description |
|------|-------------|
| 400 | Invalid request data |
| 401 | Invalid credentials or authentication required |
| 403 | Access denied |
| 429 | Too many login requests |
| 500 | Internal server error |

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

After completing an activity, the frontend submits
the activity ID, attempt token and selected answers
to the Progress Tracking API.

The backend validates the submitted answers,
calculates the final score and calculates reward points.

Learning results, individual answers and reward records
are stored in MySQL.

The final score and earned reward points are displayed
using the server response.

Performance testing will be completed during
final system integration.

## 4. Progress Tracking API - Member 3

Status: Implemented

Required Role: child

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/progress/results | Submit learning results |
| GET | /api/progress/history | Get learning history |
| GET | /api/progress/summary | Get progress summary |

### 4.1 Submit Learning Results

Method: POST

Endpoint: `/api/progress/results`

This endpoint records a completed learning activity
and calculates its final result.

Request body:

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

Request fields:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| activity_id | Integer | Yes | Selected learning activity |
| attempt_token | String | Yes | Unique UUID for the learning attempt |
| answers | Array | Yes | Submitted answers |
| question_id | Integer | Yes | Question identifier |
| selected_option_id | Integer | Yes | Selected answer option |

Successful response:

HTTP Status: 201 Created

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

Response fields:

| Field | Description |
|-------|-------------|
| result_id | Unique learning result identifier |
| activity_id | Completed learning activity |
| total_questions | Total number of questions |
| correct_answers | Number of correct answers |
| accuracy | Rounded accuracy percentage |
| points | Reward points earned |
| already_saved | Indicates whether the attempt was previously saved |

### 4.2 Result Validation

The backend must validate that:

- The activity ID is valid.
- The attempt token is a valid UUID.
- The selected activity exists and is available.
- The submitted answers contain all required questions.
- Each question belongs to the selected activity.
- Each selected option belongs to its question.
- No question is submitted more than once.
- The user has an authenticated child session.

The child identity is obtained from the server-side session.

The backend calculates the number of correct answers,
accuracy and reward points.

The frontend must not determine the final score
stored in the database.

Client-supplied child IDs, scores and reward points
are not trusted.

### 4.3 Duplicate Submission Prevention

Each learning attempt uses a unique attempt token.

If an identical attempt has already been saved,
the backend returns the existing learning result.

HTTP Status: 200 OK

Example response:

```json
{
    "result": {
        "result_id": 1,
        "activity_id": 1,
        "total_questions": 3,
        "correct_answers": 3,
        "accuracy": 100,
        "points": 30,
        "already_saved": true
    }
}
```

An identical repeated submission does not create
another learning result or additional reward points.

A conflicting submission using an existing attempt
token is rejected with HTTP 409.

The database also enforces the uniqueness of
attempt tokens.

### 4.4 Get Learning History

Method: GET

Endpoint: `/api/progress/history`

Returns learning records belonging to the
authenticated child.

Example response:

```json
{
    "history": [
        {
            "result_id": 1,
            "activity_id": 1,
            "title": "Basic Addition",
            "category": "numeracy",
            "total_questions": 3,
            "correct_answers": 3,
            "accuracy": 100,
            "points": 30,
            "completed_at": "2026-12-26T08:00:00.000Z"
        }
    ]
}
```

If no learning records exist:

```json
{
    "history": []
}
```

Children cannot retrieve learning records belonging
to other children through this endpoint.

### 4.5 Get Progress Summary

Method: GET

Endpoint: `/api/progress/summary`

Returns the overall learning progress of the
authenticated child.

Example response:

```json
{
    "summary": {
        "total_attempts": 2,
        "completed_activities": 1,
        "total_questions": 6,
        "correct_answers": 5,
        "accuracy": 83
    }
}
```

Response fields:

| Field | Description |
|-------|-------------|
| total_attempts | Total number of completed learning attempts |
| completed_activities | Number of distinct completed activities |
| total_questions | Total number of answered questions |
| correct_answers | Total number of correct answers |
| accuracy | Overall rounded accuracy percentage |

Accuracy is calculated using:

```text
Accuracy = (Correct Answers / Total Questions) × 100%
```

The result is rounded to the nearest integer.

Repeated completion of the same activity increases
the number of attempts but does not increase the
number of distinct completed activities.

If no learning records exist:

```json
{
    "summary": {
        "total_attempts": 0,
        "completed_activities": 0,
        "total_questions": 0,
        "correct_answers": 0,
        "accuracy": 0
    }
}
```

### 4.6 Database Transaction

The following records are saved within the same
database transaction:

- Activity result.
- Individual submitted answers.
- Reward record.

The related database tables are:

- `activity_results`
- `activity_answers`
- `rewards`

If any database operation fails, all related
changes are rolled back.

This prevents incomplete learning records and
inconsistent reward data.

### 4.7 Result Submission Retry

If a temporary network or server error occurs
during result submission, the frontend allows
the child to retry saving the result.

The same attempt token and submitted answers
are used during a retry.

This prevents duplicate learning records if the
original request was successfully processed but
the response was not received by the frontend.

The unsaved attempt is retained while the
activity page remains open.

Full offline storage is not implemented.

### 4.8 Error Handling

| Code | Description |
|------|-------------|
| 200 | Existing result returned or request successful |
| 201 | New learning result created |
| 400 | Invalid activity ID, attempt token or answers |
| 401 | Authentication required |
| 403 | Child role required |
| 404 | Activity not found or no available questions |
| 409 | Conflicting attempt token |
| 500 | Internal server error |

## 5. Reward API - Member 3

Status: Implemented

Required Role: child

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/rewards | Get reward history |
| GET | /api/rewards/summary | Get reward summary |

### 5.1 Reward Rules

| Answer Result | Reward Points |
|---------------|---------------|
| Correct answer | 10 |
| Incorrect answer | 0 |

Reward points are calculated using:

```text
Reward Points = Correct Answers × 10
```

For example, answering three questions correctly
earns 30 reward points.

Reward points must be calculated by the backend.

Each learning result has one reward record.

A completed activity with no correct answers
creates a reward record with zero points.

Reward points cannot be negative.

### 5.2 Get Reward History

Method: GET

Endpoint: `/api/rewards`

Returns reward records belonging to the
authenticated child.

Example response:

```json
{
    "rewards": [
        {
            "reward_id": 1,
            "result_id": 1,
            "title": "Basic Addition",
            "points": 30,
            "earned_at": "2026-12-26T08:00:00.000Z"
        }
    ]
}
```

Response fields:

| Field | Description |
|-------|-------------|
| reward_id | Unique reward identifier |
| result_id | Related learning result identifier |
| title | Learning activity title |
| points | Reward points earned |
| earned_at | Time when the reward was recorded |

If no reward records exist:

```json
{
    "rewards": []
}
```

Children can only access their own reward history.

### 5.3 Get Reward Summary

Method: GET

Endpoint: `/api/rewards/summary`

Returns the total reward points and number of
reward records belonging to the authenticated child.

Example response:

```json
{
    "summary": {
        "total_points": 50,
        "total_rewards": 2
    }
}
```

Response fields:

| Field | Description |
|-------|-------------|
| total_points | Sum of all earned reward points |
| total_rewards | Total number of reward records |

Total rewards includes records with zero points.

If no reward records exist:

```json
{
    "summary": {
        "total_points": 0,
        "total_rewards": 0
    }
}
```

### 5.4 Reward Creation

Reward records are created automatically when
a completed learning activity is successfully saved.

The frontend does not directly create or modify
reward records.

Learning results and reward records are saved
within the same database transaction.

A repeated activity submission with the same
attempt token must not generate additional
reward points.

The database enforces one reward record for
each learning result.

### 5.5 Access Control

The reward endpoints require an authenticated
child session.

The child identity is obtained from the
server-side session.

Users cannot supply another child's ID to
retrieve their reward information.

Teachers must use the authorised Teacher Dashboard
and Reporting APIs once those modules are implemented.

### 5.6 Error Handling

| Code | Description |
|------|-------------|
| 200 | Request successful |
| 401 | Authentication required |
| 403 | Child role required |
| 500 | Internal server error |

## 6. Teacher Dashboard API - Member 4

Status: Planned

Required Role: teacher

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/teacher/students | Get assigned students |
| GET | /api/teacher/students/:id/progress | Get student progress |
| GET | /api/teacher/dashboard | Get dashboard summary |

### 6.1 Get Assigned Students

Method: GET

Endpoint: `/api/teacher/students`

Planned behaviour:

Returns the students assigned to the
authenticated teacher.

The teacher identity must be obtained from
the server-side session.

### 6.2 Get Student Progress

Method: GET

Endpoint: `/api/teacher/students/:id/progress`

Planned behaviour:

Returns learning progress information for
the selected student.

The backend must verify that the selected
student is assigned to the authenticated teacher.

### 6.3 Get Dashboard Summary

Method: GET

Endpoint: `/api/teacher/dashboard`

Planned behaviour:

Returns an overview of learning performance
for students assigned to the authenticated teacher.

The dashboard will use stored learning results
and reward records from Member 3.

### 6.4 Access Control

These endpoints are restricted to the teacher role.

Teachers can only access students assigned to them.

Detailed response formats will be finalised
during Member 4 development.

## 7. Reporting API - Member 4

Status: Planned

Required Role: teacher

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reports/student/:id | Get student report |
| GET | /api/reports/summary | Get learning summary |

### 7.1 Get Student Report

Method: GET

Endpoint: `/api/reports/student/:id`

Planned behaviour:

Returns a learning report for the selected student.

The report will use stored learning results,
activity information and reward records.

### 7.2 Get Learning Summary

Method: GET

Endpoint: `/api/reports/summary`

Planned behaviour:

Returns summarised learning performance information
for students assigned to the authenticated teacher.

### 7.3 Access Control

Reports must be generated from existing
database records.

Teacher access restrictions must also apply
to reporting endpoints.

Teachers must not access learning reports
belonging to students outside their assigned scope.

Detailed response formats will be finalised
during Member 4 development.

## 8. System Health API

Status: Implemented

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Check server status |
| GET | /api/health/db | Check database connection |

### 8.1 Server Health Response

Method: GET

Endpoint: `/api/health`

Successful response:

```json
{
    "status": "ok"
}
```

### 8.2 Database Connection Response

Method: GET

Endpoint: `/api/health/db`

Successful response:

```json
{
    "status": "ok",
    "database": "connected"
}
```

### 8.3 Database Connection Error Response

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

### 9.1 Standard Error Response

```json
{
    "error": "Error message"
}
```

System health endpoints may use a different
response format to report connection status.

Internal database errors, passwords and other
sensitive information must not be exposed.

### 9.2 Authentication and Authorisation

HTTP 401 indicates that authentication is
required or has failed.

HTTP 403 indicates that an authenticated user
does not have the required permission.

Protected endpoints must enforce both
authentication and role-based access control.

### 9.3 Duplicate Requests

An identical repeated learning result submission
returns HTTP 200 with the existing result.

A conflicting attempt token returns HTTP 409.

Repeated submissions must not create duplicate
learning results or reward records.

## 10. Frontend Navigation

### 10.1 Login and Role-Based Navigation

| Role | Destination |
|------|-------------|
| Child | /child/home.html |
| Teacher | /teacher/dashboard.html |

### 10.2 Child Learning Pages

| Page | Path |
|------|------|
| Child Home | /child/home.html |
| Learning Activity | /child/activity.html?id=:id |
| Learning Progress | /child/progress.html |
| Rewards | /child/rewards.html |

Example learning activity path:

```text
/child/activity.html?id=1
```

The child home page displays available learning
activities retrieved from the backend API.

The learning activity page loads the selected
activity and its questions.

The learning progress page displays learning
history and progress summaries.

The rewards page displays total reward points
and individual reward history.

### 10.3 Teacher Pages

| Page | Path | Status |
|------|------|--------|
| Teacher Dashboard | /teacher/dashboard.html | Temporary preview |

Additional teacher pages will be developed
as part of the Teacher Dashboard and Reporting modules.

### 10.4 Protected Page Navigation

Unauthenticated users are redirected to the login page.

Users attempting to access a page intended for
another role are redirected to the appropriate page.

Frontend page navigation does not replace
backend authentication and authorisation checks.

### 10.5 Child Learning Workflow

The child learning workflow is:

1. Log in using a child account.
2. View available learning activities.
3. Select a learning activity.
4. Answer questions and receive feedback.
5. Complete the learning activity.
6. Submit the completed attempt.
7. Save the learning result and reward record.
8. Display the final score and earned points.
9. View learning progress and reward history.

## 11. Shared Development Rules

### 11.1 API Development

- Use JSON for API requests and responses.
- Follow the agreed endpoint paths.
- Use appropriate HTTP status codes.
- Validate all user inputs on the backend.
- Reuse the shared API client where appropriate.
- Maintain separation between architectural layers.
- Coordinate API changes with the team.

### 11.2 Security

- Use parameterised database queries.
- Never trust user-supplied roles or user IDs.
- Obtain user identity from the authenticated session.
- Enforce authentication and role permissions.
- Never expose database credentials or password hashes.
- Never expose correct-answer flags in question responses.
- Restrict child learning records to their owners.
- Restrict teacher access to assigned students.

### 11.3 Data Integrity

- Calculate permanent learning scores on the backend.
- Calculate reward points on the backend.
- Prevent duplicate learning result submissions.
- Use database transactions for related records.
- Roll back incomplete database operations.
- Maintain database constraints and foreign keys.

### 11.4 Reliability

- Provide clear error responses.
- Handle temporary network and server errors.
- Allow failed result submissions to be retried.
- Reuse the same attempt token during a retry.
- Do not expose internal database errors to users.

### 11.5 Testing

- Test valid and invalid requests.
- Test authentication and role restrictions.
- Test individual learning record access.
- Test score and reward calculation.
- Test duplicate submission prevention.
- Run automated tests before merging changes into main.
- Conduct final performance testing after integration.

## 12. Specification Status

| Module | Responsible Member | Status |
|--------|--------------------|--------|
| System Foundation | Member 1 | Implemented |
| Authentication | Member 1 | Implemented |
| Shared Frontend Resources | Member 1 | Implemented |
| Learning Activity | Member 2 | Implemented |
| Interactive Practice and Feedback | Member 2 | Implemented |
| Progress Tracking | Member 3 | Implemented |
| Reward System | Member 3 | Implemented |
| Teacher Dashboard | Member 4 | Planned |
| Reporting | Member 4 | Planned |
| Final System Integration | All Members | Pending |

The authentication, learning activity, progress
tracking and reward API specifications have been
updated based on the implemented modules.

The Teacher Dashboard and Reporting API
specifications remain planned interfaces
for subsequent development.

The learning activity interface has been
integrated with the progress tracking and
reward modules.

Final performance testing, system integration
testing and deployment verification will be
conducted after all modules have been implemented.