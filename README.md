# PPDK Learning Platform

**CSE341W Assignment 2 — Group 2**

A web-based learning platform designed for children with special needs at PPDK USM.

## 1. Project Overview

The platform provides interactive learning activities for children and helps teachers monitor student learning progress.

## 2. System Features

### 2.1 Child Interface

Children can log in using pre-assigned accounts, complete learning activities, receive visual and optional audio feedback, view learning progress and history, and earn reward points.

| Learning Category | Activity | Description |
|---|---|---|
| Numeracy | Basic Addition | Practice simple addition. |
| Numeracy | Basic Subtraction | Practice simple subtraction. |
| Cognitive Skills | Pattern Recognition | Recognise and complete simple patterns. |
| Cognitive Skills | Shape Recognition | Recognise simple shapes. |

### 2.2 Teacher Interface

Teachers can log in using teacher accounts, view assigned students, monitor student learning progress, view individual and overall learning reports, and print or save reports as PDF files.

## 3. Software Architecture

### 3.1 Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Authentication | Session-based authentication |
| Access Control | Role-Based Access Control (RBAC) |
| Audio Feedback | Web Speech API |
| Performance Monitoring | Performance API |
| Testing | Node.js Test Runner |
| Version Control | Git and GitHub |

### 3.2 Architectural Design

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
   MySQL Database
```

The system is divided into independent modules for authentication, learning activities, progress tracking, rewards, teacher dashboard and reporting.

Shared resources are used to reduce duplicated code and improve maintainability.

### 3.3 Project Structure

```text
PPDK-Learning-Platform/
├── backend/
│   ├── api/
│   ├── data-access/
│   ├── models/
│   ├── services/
│   └── server.js
├── database/
│   ├── schema.sql
│   └── seed.sql
├── frontend/
│   ├── assets/
│   ├── child/
│   ├── teacher/
│   └── shared/
├── tests/
├── .env.example
├── .gitignore
├── api-spec.md
├── package.json
├── package-lock.json
└── README.md
```

For backend API details, refer to [API Specification](api-spec.md).

## 4. Quality Attributes Implementation and Test

The prototype implements five quality attributes through architectural decisions and corresponding software mechanisms. Practical test cases were conducted to compare expected system behaviour with actual results.

| Quality Attribute | Architectural Decision | Implementation |
|---|---|---|
| Usability and Accessibility | Child-centred interface design | Simple layouts, soft colours, large buttons, responsive design and optional audio feedback |
| Modularity and Extensibility | Layered architecture and reusable components | Independent modules and reusable learning activity logic |
| Performance | Efficient frontend rendering and backend processing | Immediate visual response, efficient API requests and optimised speech synthesis |
| Security | Authentication and role-based authorisation | Session-based authentication, role validation and protected API endpoints |
| Reliability and Fault Tolerance | Error handling and recovery mechanisms | Request failure handling, answer retry and result-saving retry |

### 4.1 Usability and Accessibility

| Test Steps | Expected Result | Actual Result |
|---|---|---|
| Open the child interface and examine its colours, layout, buttons and instructions. | The interface should use a simple and consistent design with colours suitable for children with special needs. | The interface uses soft blue and cream colours, large buttons, clear instructions and consistent layouts. |
| Click the Listen to question button and enable Read feedback aloud. | Questions and answer feedback should be read clearly in English. | Questions and answer feedback were successfully played in English on Chrome and Safari during testing. |

### 4.2 Modularity and Extensibility

| Test Steps | Expected Result | Actual Result |
|---|---|---|
| Add Basic Subtraction using the existing learning activity structure. | The new activity should reuse existing question display, answer validation, progress tracking and reward mechanisms. | Basic Subtraction was successfully added using the existing learning activity structure. |
| Add Shape Recognition and complete both existing and newly added activities. | The new activity should work without breaking existing learning activities. | All four learning activities remained functional and successfully recorded results. |

### 4.3 Performance

| Test Steps | Expected Result | Actual Result |
|---|---|---|
| Enable the performance monitor and select an answer. | Visual response and answer feedback should be provided within 100 ms. | A recorded test showed a visual response of 5.80 ms and answer feedback of 21.30 ms. |
| Enable Read feedback aloud and answer questions using Chrome and Safari. | The speech synthesis start event should occur within 100 ms after answer selection. | After audio optimisation, response times below 100 ms were observed on both Chrome and Safari. |

### 4.4 Security

| Test Steps | Expected Result | Actual Result |
|---|---|---|
| Log in using an incorrect password, then attempt to log in using a child account under the teacher role and a teacher account under the child role. | Invalid credentials and mismatched roles should be rejected. | All invalid login attempts and role mismatches were rejected. |
| Access `/api/teacher/dashboard` without authentication, then attempt to access the protected teacher API using an authenticated child session. | The system should reject unauthenticated and unauthorised requests without exposing protected data. | Unauthenticated and unauthorised requests were rejected, and protected teacher data was not returned. |

### 4.5 Reliability and Fault Tolerance

| Test Steps | Expected Result | Actual Result |
|---|---|---|
| Disconnect the network during a learning activity and select an answer. Reconnect the network and select the answer again. | The application should remain functional, display an appropriate error message and allow the answer to be submitted again. | The application displayed an error message without crashing. The answer was successfully submitted after reconnection. |
| Disconnect the network before submitting the final activity result. Reconnect the network and click Try saving again. | The application should retain the current result while the page remains open and allow the result to be saved after reconnection. | The activity score remained visible, and the result and reward points were successfully saved after retrying. |



The table shows the documented module test coverage. 

## 5. Installation and Setup

### Prerequisites

| Requirement | Version |
|---|---|
| Node.js | 24.x |
| npm | Included with Node.js |
| MySQL Server | Required |
| Git | Required |

### Step 1: Clone the Repository

```bash
git clone https://github.com/ekozou7788/PPDK-Learning-Platform.git
cd PPDK-Learning-Platform
```

Repository access is required if the repository is private.

### Step 2: Install Dependencies

```bash
npm ci
```

### Step 3: Set Up the Database

Start MySQL Server and execute `database/schema.sql` followed by `database/seed.sql`.

The database name is `ppdk_learning`. Run the seed file once on a newly created database.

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

Replace the placeholder values with your local configuration. Do not commit the `.env` file.

### Step 5: Start the Application

```bash
npm start
```

Open the application in a web browser:

http://localhost:3000

### System Health Check

| Component | Endpoint |
|---|---|
| Server | http://localhost:3000/api/health |
| Database | http://localhost:3000/api/health/db |

## 6. Demo Accounts

| Role | Username | Password |
|---|---|---|
| Teacher | teacher01 | TeacherDemo2026! |
| Child | child01 | 1234 |
| Child | child02 | 5678 |

Both demo children are assigned to the demo teacher. The accounts contain fictional data and are intended for prototype testing only.
