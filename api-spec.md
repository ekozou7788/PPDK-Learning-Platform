# PPDK Learning Platform — API Specification

## 1. General Information

- Server URL: `http://localhost:3000`
- API Base Path: `/api`
- Data Format: JSON
- Authentication: Session-based authentication
- User Roles: child, teacher

Protected endpoints require an authenticated session.

User identity is obtained from the server-side session.

All endpoint paths below include the `/api` prefix.

## 2. Authentication API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Log in |
| GET | /api/auth/me | Get current user |
| POST | /api/auth/logout | Log out |

### Login Request

```json
{
    "username": "child01",
    "password": "1234",
    "role": "child"
}
```

### Login Response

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

The current user endpoint returns the same user structure.

Successful logout returns a confirmation message.

Passwords and password hashes are not returned to the frontend.

## 3. Learning Activity API

Required Role: child

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/activities | Get available activities |
| GET | /api/activities/:id | Get activity details and questions |
| POST | /api/activities/:id/check-answer | Check an answer |

### Response Structure

| Endpoint | Response Fields |
|----------|-----------------|
| /api/activities | activities |
| /api/activities/:id | activity, including questions and options |
| /api/activities/:id/check-answer | is_correct, message |

Activity fields:

- activity_id
- title
- description
- category
- difficulty

Question fields:

- question_id
- question_text
- image_url
- audio_url
- display_order
- options

Answer option fields:

- option_id
- question_id
- option_text
- image_url

### Check Answer Request

```json
{
    "question_id": 1,
    "option_id": 2
}
```

### Check Answer Response

```json
{
    "is_correct": true,
    "message": "Great job!"
}
```

Feedback messages may vary.

Correct-answer flags are excluded from the initial question responses.

The backend validates the relationship between the activity, question and selected answer option.

## 4. Progress Tracking API

Required Role: child

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/progress/results | Save learning results |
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

### Successful Response

Status: 201 Created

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

An identical repeated submission returns 200 with `already_saved: true`.

A conflicting submission returns 409.

### Learning History

Returns a `history` array containing:

- result_id
- activity_id
- title
- category
- total_questions
- correct_answers
- accuracy
- points
- completed_at

### Progress Summary

Returns a `summary` object containing:

- total_attempts
- completed_activities
- total_questions
- correct_answers
- accuracy

Completed activities count distinct learning activities.

Scores are calculated by the backend.

Children can only access their own records.

## 5. Reward API

Required Role: child

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/rewards | Get reward history |
| GET | /api/rewards/summary | Get reward summary |

Reward history returns a `rewards` array containing:

- reward_id
- result_id
- title
- points
- earned_at

### Reward Summary Response

```json
{
    "summary": {
        "total_points": 30,
        "total_rewards": 1
    }
}
```

### Reward Rules

- Correct answer: 10 points.
- Incorrect answer: 0 points.

Learning results, answers and rewards are saved in the same database transaction.

Repeated submissions do not create duplicate rewards.

## 6. Teacher Dashboard API

Required Role: teacher

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/teacher/students | Get assigned students |
| GET | /api/teacher/students/:id/progress | Get individual progress |
| GET | /api/teacher/dashboard | Get dashboard summary |

### Dashboard Response

Example response:

```json
{
    "summary": {
        "total_students": 2,
        "active_students": 1,
        "total_attempts": 1,
        "total_questions": 3,
        "correct_answers": 3,
        "accuracy": 100,
        "total_points": 30
    },
    "students": [
        {
            "child_id": 2,
            "username": "child01",
            "full_name": "Demo Child A",
            "total_attempts": 1,
            "completed_activities": 1,
            "total_questions": 3,
            "correct_answers": 3,
            "accuracy": 100,
            "total_points": 30,
            "last_completed_at": "2026-12-26T09:00:00.000Z"
        }
    ]
}
```

The student list above is abridged.

### Individual Progress Response

| Object | Content |
|--------|---------|
| student | child_id, username, full_name |
| summary | total_attempts, completed_activities, total_questions, correct_answers, accuracy, total_points, last_completed_at |
| history | Individual learning records |

Active students are students with at least one recorded learning attempt.

Overall accuracy is calculated from total correct answers and total answered questions.

Teachers can only access students assigned to them.

Nonexistent and unassigned students return 404.

## 7. Reporting API

Required Role: teacher

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reports/student/:id | Get individual student report |
| GET | /api/reports/summary | Get overall learning report |

### Individual Report Structure

| Object | Content |
|--------|---------|
| student | Student information |
| summary | Learning statistics |
| categories | Learning category statistics |
| history | Learning history |

Category statistics contain:

- category
- total_attempts
- total_questions
- correct_answers
- accuracy
- total_points

The overall learning report uses the same response structure as the teacher dashboard.

Students without learning records receive zero statistics and empty history and category arrays.

Reports are generated from stored learning records.

Printing and PDF saving are handled by the browser.

Teacher-student access restrictions also apply to reporting endpoints.

## 8. System Health API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Check server status |
| GET | /api/health/db | Check database connection |

### Database Health Response

```json
{
    "status": "ok",
    "database": "connected"
}
```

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

System health endpoints may use a different response format.

All protected endpoints must validate authentication and permissions on the backend.