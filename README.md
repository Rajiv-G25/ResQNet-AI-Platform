# 🚨 ResQNet AI

## Trusted Emergency Intelligence Platform

**Tagline:**

> **“From Citizen Report to Intelligent Response.”**

**Core Differentiator:**

> **“Don’t just get an answer. Investigate the evidence behind it.”**

---

## Table of Contents

* [🌟 Executive Summary & Vision](#-executive-summary--vision)
* [🎯 Problem Statement](#-problem-statement)
* [💡 Solution](#-solution)
* [🧰 Tech Stack](#-tech-stack)
* [🤖 AI Investigation Architecture](#-ai-investigation-architecture)
* [🛠️ The 5 AI Tools](#️-the-5-ai-tools)

  * [1. get_schema](#1-get_schema)
  * [2. execute_query](#2-execute_query)
  * [3. generate_chart](#3-generate_chart)
  * [4. generate_flowchart](#4-generate_flowchart)
  * [5. explain_data](#5-explain_data)
* [👥 Citizen Portal](#-citizen-portal)
* [🚨 Operations Command Center](#-operations-command-center)
* [🧠 AI Triage](#-ai-triage)
* [🔎 Signature AI Investigation](#-signature-ai-investigation)
* [🗺️ Emergency Map](#️-emergency-map)
* [📊 Data Explorer](#-data-explorer)
* [🎯 Missions & Dashboard Builder](#-missions--dashboard-builder)
* [🗄️ Database Architecture](#️-database-architecture)
* [🔐 Authentication & Security](#-authentication--security)
* [🚀 Getting Started](#-getting-started)
* [⚙️ Environment Configuration](#️-environment-configuration)
* [🧪 Sample Investigation Prompts](#-sample-investigation-prompts)
* [🧪 Testing](#-testing)
* [📁 Project Directory Layout](#-project-directory-layout)
* [📈 Hackathon Demonstration Flow](#-hackathon-demonstration-flow)
* [📄 License](#-license)

---

## 🌟 Executive Summary & Vision

Traditional emergency management systems depend heavily on static dashboards, manually prepared reports, and operators searching through multiple sources of information.

**ResQNet AI** removes that friction by connecting citizens, emergency operations, real-time incident data, and an AI investigation engine into one unified platform.

The platform provides **two distinct experiences**:

### 👤 Citizen Portal

**Report → Track → Receive Updates → Understand Resolution**

Citizens can quickly report emergencies, provide their location and description, track their report, and receive public response updates.

### 🚨 Operations Portal

**Monitor → Investigate → Analyze → Manage Response → Decide**

Emergency operators receive a centralized command center for incidents, responders, ambulances, hospitals, risk zones, citizen reports, and AI-powered investigation.

---

### Why ResQNet AI?

Instead of simply answering:

> **“What is happening?”**

ResQNet AI investigates:

> **“Why is it happening, what evidence supports it, and what should the operator understand?”**

The AI investigation engine follows:

```text
UNDERSTAND
    ↓
DISCOVER
    ↓
PLAN
    ↓
QUERY
    ↓
VALIDATE
    ↓
ANALYZE
    ↓
VISUALIZE
    ↓
EXPLAIN
```

The result is not just generated text.

It can contain:

* Real database results
* Safe SQL
* Metrics
* Charts
* Maps
* Evidence
* Risk analysis
* Explanations
* Investigation traces

---

## 🎯 Problem Statement

Emergency management teams must make decisions using information spread across multiple operational systems.

During a major emergency, operators may need to understand:

* Where are incidents concentrated?
* Which zones have the highest response burden?
* Which hospitals are approaching capacity?
* Where are responders unavailable?
* Which incidents are critical?
* Why is a particular zone considered high risk?

Traditional dashboards can display predefined statistics, but they often cannot answer complex questions dynamically.

This creates a gap between:

```text
Emergency Data
      ↓
Information
      ↓
Operational Understanding
      ↓
Decision
```

ResQNet AI focuses on closing that gap.

---

## 💡 Solution

ResQNet AI creates an integrated emergency intelligence workflow:

```text
Citizen
   │
   ▼
Emergency Report
   │
   ▼
Incident Database
   │
   ├──────────────► Operations Command Center
   │                         │
   │                         ▼
   │                  AI Investigation
   │                         │
   │                         ▼
   │                  Evidence + Insights
   │                         │
   │                         ▼
   └────────────────► Response Management
                             │
                             ▼
                         Resolution
```

The platform combines:

* Citizen reporting
* Incident management
* Emergency response
* Hospital capacity
* Responder availability
* Ambulance tracking
* AI investigation
* Data visualization
* Evidence-based explanation

---

# 🧰 Tech Stack

| Layer          | Technology            | Purpose                              |
| -------------- | --------------------- | ------------------------------------ |
| Frontend       | React + TypeScript    | Application interface                |
| Build Tool     | Vite                  | Fast frontend development            |
| Styling        | Tailwind CSS          | Responsive UI                        |
| Animation      | Framer Motion         | Subtle interface animations          |
| Routing        | React Router          | Application navigation               |
| State          | Zustand               | Centralized frontend state           |
| API Client     | Axios                 | Frontend → backend communication     |
| Charts         | Recharts              | Data visualization                   |
| Maps           | React Leaflet         | Emergency maps                       |
| Diagrams       | React Flow            | ER diagrams and process flows        |
| Icons          | Lucide React          | Interface icons                      |
| Backend        | Node.js + Express     | REST API                             |
| Language       | TypeScript            | Type-safe backend                    |
| ORM            | Prisma                | Database access                      |
| Database       | SQLite                | Hackathon database                   |
| Validation     | Zod                   | Request validation                   |
| Authentication | JWT + bcrypt          | Secure authentication                |
| Logging        | Pino                  | Application logging                  |
| Security       | Helmet                | HTTP security                        |
| Rate Limiting  | express-rate-limit    | API protection                       |
| AI             | OpenAI-compatible LLM | Optional external intelligence layer |

The application is also designed to work without an external LLM API key by using deterministic investigation logic and real database queries in demo mode.

---

# 🤖 AI Investigation Architecture

The AI investigation layer sits between the operator and the emergency database.

```text
                    OPERATOR
                       │
                       ▼
             ┌────────────────────┐
             │  AI INVESTIGATION  │
             └─────────┬──────────┘
                       │
                       ▼
              Understand Question
                       │
                       ▼
                Discover Schema
                       │
                       ▼
                  Plan Query
                       │
                       ▼
                 Execute SQL
                       │
                       ▼
                Validate Result
                       │
             ┌─────────┴──────────┐
             ▼                    ▼
        Generate Chart       Analyze Data
             │                    │
             └─────────┬──────────┘
                       ▼
                 Explain Findings
                       │
                       ▼
              Evidence + Insights
```

The investigation engine uses five core tools:

```text
get_schema
execute_query
generate_chart
generate_flowchart
explain_data
```

Each tool performs a specific part of the investigation.

---

# 🛠️ The 5 AI Tools

## 1. `get_schema`

### Purpose

Discovers the actual database structure before an investigation begins.

It returns:

* Tables
* Columns
* Data types
* Primary keys
* Foreign keys
* Relationships

Conceptually:

```json
{
  "success": true,
  "tables": {
    "Incident": {
      "columns": [
        {
          "name": "id",
          "type": "TEXT",
          "primary_key": true
        },
        {
          "name": "severity",
          "type": "TEXT"
        }
      ],
      "relationships": []
    }
  }
}
```

This allows the investigation engine to work with the actual database instead of assuming a schema.

---

## 2. `execute_query`

### Purpose

Executes safe, read-only database queries.

Only `SELECT` operations are permitted.

Rejected operations include:

```text
INSERT
UPDATE
DELETE
DROP
ALTER
TRUNCATE
CREATE
ATTACH
```

Security controls include:

* SQL validation
* Row limits
* Query timeout
* Error handling
* Read-only execution

Example:

```sql
SELECT
    l.zone,
    COUNT(i.id) AS active_incidents
FROM Incident i
JOIN Location l
    ON i.locationId = l.id
WHERE i.status != 'RESOLVED'
GROUP BY l.zone
ORDER BY active_incidents DESC;
```

Return structure:

```json
{
  "columns": ["zone", "active_incidents"],
  "rows": [],
  "rowCount": 10,
  "executionTimeMs": 428
}
```

---

## 3. `generate_chart`

### Purpose

Transforms real query results into structured visualization configurations.

Supported charts:

```text
Bar
Line
Pie
Scatter
```

Examples:

| Question                  | Visualization |
| ------------------------- | ------------- |
| Incidents by zone         | Bar           |
| Incident trend            | Line          |
| Severity distribution     | Pie           |
| Response time vs severity | Scatter       |

The frontend renders the chart using the returned configuration.

---

## 4. `generate_flowchart`

### Purpose

Generates visual representations of relationships and emergency processes.

Supported diagram types:

```text
ER Diagram
Process Flow
Decision Tree
```

Example emergency process:

```text
Citizen Report
      ↓
Incident Registration
      ↓
Severity Assessment
      ↓
Responder Identification
      ↓
Dispatch
      ↓
Hospital Coordination
      ↓
Response
      ↓
Resolution
```

React Flow renders the resulting nodes and connections.

---

## 5. `explain_data`

### Purpose

Converts actual query results into an understandable investigation.

Inputs include:

```text
Question
SQL
Query Result
Schema
Metrics
```

The tool produces:

* Summary
* Key findings
* Trends
* Anomalies
* Comparisons
* Contributing factors
* Plain-language explanation

The explanation is grounded in real database results.

---

# 👥 Citizen Portal

The Citizen Portal is intentionally different from the Operations Command Center.

### Design Philosophy

```text
Light
Simple
Friendly
Accessible
```

Main navigation:

```text
Home
Report
My Reports
Emergency Map
Safety
```

---

## 🚨 Emergency Reporting

The reporting process uses four simple steps.

### Step 1 — What happened?

Options include:

```text
Medical Emergency
Fire
Road Accident
Flood
Public Safety
Infrastructure
Gas/Chemical
Other
```

### Step 2 — Where did it happen?

Citizens can:

```text
Use My Location
Choose on Map
Enter Address
```

### Step 3 — Tell us what happened

A large description field allows citizens to explain the emergency.

Severity is optional:

```text
Not Sure
Moderate
Serious
Critical
```

Citizens are not forced to determine the severity themselves.

### Step 4 — Review & Submit

The system displays:

```text
REPORT SUMMARY

Incident
Location
Description
Severity
```

Then the citizen submits the report.

---

# 📍 Citizen Report Tracking

Every report receives a unique identifier.

Example:

```text
RQ-2026-000847
```

The citizen can track the report through:

```text
✓ Report Received
✓ Incident Verified
✓ Response Assigned
● Team En Route
○ On Scene
○ Resolved
```

Citizens receive public updates while sensitive internal operational information remains protected.

---

# 🚨 Operations Command Center

The Operations Portal uses a premium dark enterprise interface.

Navigation:

```text
RESQNET AI

COMMAND
├── Overview
├── AI Investigation
├── Incidents
└── Emergency Map

WORKSPACE
├── Missions
├── Dashboards
└── Data Explorer

SYSTEM
└── Settings
```

The dashboard provides a focused operational view rather than an overcrowded collection of widgets.

---

# 📊 Command Dashboard

Four primary KPIs:

```text
ACTIVE INCIDENTS
CRITICAL INCIDENTS
AVG RESPONSE TIME
HOSPITAL OCCUPANCY
```

Additional intelligence:

```text
Risk by Zone
Incident Trend
Emergency Map
Citizen Reports
AI Insights
```

All primary statistics are calculated from the database.

No hardcoded dashboard statistics are required.

---

# 🧠 AI Triage

AI Triage evaluates an emergency using:

```text
Incident Type
Severity
Location Risk
Nearby Incidents
Responder Availability
Ambulance Availability
Hospital Capacity
```

Example output:

```text
AI RECOMMENDATION

Priority:
HIGH

Recommended Response:
Ambulance + Medical Team

Reason:
Reported injury combined with
high-risk location.

Confidence:
High
```

The AI provides recommendations.

The operator remains responsible for confirming the actual emergency response.

---

# 🔎 Signature AI Investigation

The signature demonstration question is:

> **“Which zones currently have the highest emergency response burden and why?”**

The investigation produces a complete evidence-backed workflow.

```text
USER QUESTION
      ↓
INVESTIGATION
      ↓
DATABASE QUERY
      ↓
ANALYSIS
      ↓
VISUALIZATION
      ↓
EVIDENCE
      ↓
EXPLANATION
```

---

## Investigation Trace

```text
✓ Understand
✓ Discover
✓ Query
✓ Analyze
✓ Visualize
✓ Explain
```

The user's original question remains visible throughout the investigation.

---

## Primary Finding

```text
ZONE 7

HIGH RESPONSE BURDEN
```

Example investigation metrics:

| Metric                 |   Result |
| ---------------------- | -------: |
| Active Incidents       |       17 |
| Average Response       | 18.4 min |
| Responder Availability |      42% |
| Hospital Occupancy     |      86% |

Risk summary:

```text
Zone 7 — HIGH
Zone 4 — MEDIUM
Zone 2 — LOW
```

The explanation identifies contributing factors such as:

* High incident volume
* Reduced responder availability
* Slower response times
* Elevated hospital occupancy

---

# 🗺️ Emergency Map

The Operations Map displays:

```text
Incidents
Hospitals
Ambulances
Responders
Risk Zones
```

The Citizen Map provides only appropriate public information:

```text
Hospitals
Emergency Facilities
Public Incidents
Risk Zones
```

Sensitive responder information is not exposed to citizens.

---

# 📊 Data Explorer

The Data Explorer provides visibility into core operational tables.

```text
Emergency Data

├── Incidents
├── Locations
├── Responders
├── Deployments
├── Hospitals
├── Ambulances
└── Resources
```

Selecting a table displays:

* Columns
* Data types
* Sample records
* Relationships

The system also provides:

```text
VIEW ER DIAGRAM
```

for visual exploration of the database.

---

# 🎯 Missions & Dashboard Builder

Important investigations can be saved as **Missions**.

A Mission stores:

```text
Title
Objective
Question
SQL
Results
Charts
Evidence
Explanation
Timestamp
```

Example:

```text
ZONE 7 READINESS

Operational Risk Investigation

6 queries
3 visualizations
```

Operators can:

```text
Open
Continue
Delete
```

---

## 📌 Dashboard Widgets

Generated charts can be pinned to the operational dashboard.

```text
AI Investigation
      ↓
Generate Chart
      ↓
PIN TO DASHBOARD
      ↓
Save Widget
      ↓
Dashboard
```

Widgets are persisted in the database rather than recreated as fake frontend elements.

---

# 🗄️ Database Architecture

ResQNet AI uses:

```text
SQLite
   +
Prisma ORM
```

The database contains the following major entities:

| Model              | Purpose                          |
| ------------------ | -------------------------------- |
| User               | Authentication and roles         |
| Location           | Emergency geographic information |
| Incident           | Core emergency records           |
| Responder          | Emergency response teams         |
| Deployment         | Responder deployment records     |
| Hospital           | Hospital capacity                |
| Ambulance          | Ambulance status and ETA         |
| Resource           | Emergency resources              |
| CitizenReport      | Citizen-submitted emergencies    |
| IncidentUpdate     | Incident timeline                |
| ResponseAssignment | Response allocation              |
| Mission            | Saved investigations             |
| MissionStep        | Investigation steps              |
| DashboardWidget    | Saved dashboard visualizations   |

---

## 📦 Seed Dataset

The demonstration database contains meaningful emergency data.

Minimum target:

```text
10 zones
500+ incidents
50+ responders
300+ deployments
10 hospitals
30 ambulances
100 resources
50+ citizen reports
```

The dataset intentionally makes **Zone 7** a high-burden area for the signature AI investigation.

---

# 🔐 Authentication & Security

ResQNet AI implements real authentication.

Supported roles:

```text
CITIZEN
OPERATOR
ADMIN
```

Authentication endpoints:

```text
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

Security technologies:

```text
JWT
bcrypt
Helmet
CORS
Rate Limiting
Zod
SQL Validation
Role Authorization
```

Passwords are never stored in plaintext.

API keys, tokens, passwords, and stack traces are never exposed to users.

---

# 🔄 Real-Time Updates

Citizen report updates use:

```text
Server-Sent Events (SSE)
```

Endpoint:

```text
GET /api/citizen/reports/:id/stream
```

When an operator changes an incident status, the citizen receives the corresponding public update.

If SSE is unavailable, the application can fall back to polling.

---

# 🤖 Demo Mode

The application is designed to remain functional even without an external LLM API key.

Environment setting:

```env
DEMO_MODE=true
```

Demo mode uses:

```text
Deterministic Intent Recognition
          +
Real Database Queries
          +
Structured Investigation Results
```

Therefore, the AI investigation experience can still demonstrate real database analysis during a hackathon.

---

# 🚀 Getting Started

## Prerequisites

Recommended:

```text
Node.js
npm
TypeScript
SQLite
Prisma
```

---

## 1. Clone Repository & Install Dependencies

```bash
git clone https://github.com/YOUR_USERNAME/resqnet-ai.git
cd resqnet-ai

npm install
```

Install frontend dependencies:

```bash
cd frontend
npm install
cd ..
```

Install backend dependencies:

```bash
cd backend
npm install
cd ..
```

---

## 2. Configure Environment Variables

Create the environment file:

```text
.env
```

Use `.env.example` as the template.

Example:

```env
DATABASE_URL="file:./dev.db"

JWT_SECRET="replace-me"

LLM_API_KEY=""
LLM_BASE_URL=""
LLM_MODEL=""

DEMO_MODE="true"

PORT=5000

VITE_API_URL="http://localhost:5000"
```

Never commit real credentials.

---

## 3. Initialize Database

Run Prisma migration:

```bash
npm run db:migrate
```

Seed the database:

```bash
npm run db:seed
```

Optional Prisma Studio:

```bash
npm run db:studio
```

---

## 4. Launch Development Servers

From the project root:

```bash
npm run dev
```

The preferred development command starts:

```text
Frontend
   +
Backend
```

Backend health endpoint:

```text
GET /api/health
```

Expected response:

```json
{
  "status": "ok",
  "database": "connected"
}
```

---

# ⚙️ Environment Configuration

| Variable       | Purpose                                  |
| -------------- | ---------------------------------------- |
| `DATABASE_URL` | SQLite database connection               |
| `JWT_SECRET`   | JWT signing secret                       |
| `LLM_API_KEY`  | Optional LLM API key                     |
| `LLM_BASE_URL` | OpenAI-compatible API endpoint           |
| `LLM_MODEL`    | Selected LLM model                       |
| `DEMO_MODE`    | Enables deterministic demo investigation |
| `PORT`         | Backend server port                      |
| `VITE_API_URL` | Frontend API URL                         |

The application should remain functional with:

```env
DEMO_MODE=true
```

and no external LLM key.

---

# 🧪 Sample Investigation Prompts

The following prompts demonstrate the AI investigation engine.

```text
Which zones currently have the highest emergency response burden?
```

```text
Why is Zone 7 high risk?
```

```text
Which hospitals are nearing capacity?
```

```text
Show incident trends over six months.
```

```text
Compare emergency incidents across all zones.
```

```text
Which responders currently have the lowest availability?
```

```text
Show the relationship between incident severity and response time.
```

```text
Show the relationships between the tables involved.
```

```text
Show how an emergency moves from reporting to resolution.
```

---

# 🧪 Example Investigation

### User

```text
Which zones currently have the highest emergency response burden and why?
```

### ResQNet AI

```text
INVESTIGATION COMPLETE

2,481 records analyzed
6 relevant tables

PRIMARY FINDING

ZONE 7
HIGH RESPONSE BURDEN
```

### Metrics

```text
Active Incidents          17
Average Response          18.4 min
Responder Availability    42%
Hospital Occupancy        86%
```

### Evidence

```text
Incidents
Deployments
Responders
Hospitals
Locations
```

### Explanation

```text
Zone 7 has the highest response burden primarily because
of high incident volume, reduced responder availability,
slower response times and elevated hospital occupancy.
```

The system can additionally display:

```text
Chart
Map
Risk Summary
Evidence
Technical Details
```

---

# 🔧 API Overview

## Authentication

```text
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

## Citizen

```text
GET  /api/citizen/reports
GET  /api/citizen/reports/:id
GET  /api/citizen/reports/:id/timeline
GET  /api/citizen/reports/:id/stream
```

## Operations

```text
POST /api/operations/reports/:id/triage
```

Additional operational endpoints manage:

```text
Incidents
Responders
Ambulances
Assignments
Status Updates
Missions
Dashboard Widgets
AI Investigations
```

## Health

```text
GET /api/health
```

## API Documentation

Swagger/OpenAPI:

```text
/api-docs
```

---

# 🧪 Testing

The project includes testing for:

```text
Authentication
Citizen Report Creation
Citizen Report Ownership
Operator Report Access
AI Triage
Incident Status Updates
Schema Discovery
SQL Validation
Query Execution
Mission Persistence
Dashboard Persistence
```

Security tests verify that:

```text
Citizen cannot access another citizen's report.

Citizen cannot access operator APIs.

AI cannot execute UPDATE.

AI cannot execute DELETE.

AI cannot execute DROP.
```

---

# 📁 Project Directory Layout

```text
resqnet-ai/
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── layouts/
│       ├── features/
│       ├── hooks/
│       ├── services/
│       ├── store/
│       ├── types/
│       ├── utils/
│       ├── charts/
│       ├── maps/
│       └── diagrams/
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   │
│   └── src/
│       ├── agents/
│       ├── controllers/
│       ├── routes/
│       ├── services/
│       ├── tools/
│       ├── middleware/
│       ├── validators/
│       ├── utils/
│       ├── config/
│       └── types/
│
├── shared/
│
├── docs/
│   ├── architecture.md
│   ├── database.md
│   └── api.md
│
├── README.md
├── .env.example
├── .gitignore
└── package.json
```

---

# 📈 Hackathon Demonstration Flow

The recommended demonstration follows one continuous story.

### 1. Citizen Reports Emergency

```text
Road Accident
Zone 7
"Two vehicles collided and people may be injured."
```

### 2. Report Is Persisted

```text
RQ-2026-000847
```

### 3. Operator Receives Report

The new citizen report appears in the Operations Command Center.

### 4. AI Triage

The operator runs AI Triage.

```text
Priority: HIGH

Recommended:
Ambulance + Medical Team
```

### 5. Operator Assigns Response

```text
Verify
↓
Assign Responder
↓
Assign Ambulance
↓
Dispatch
↓
En Route
```

### 6. Citizen Receives Update

Citizen sees:

```text
TEAM EN ROUTE
```

### 7. AI Investigation

Operator asks:

```text
Which zones currently have the highest emergency
response burden and why?
```

### 8. AI Investigates

```text
Understand
↓
Discover
↓
Query
↓
Analyze
↓
Visualize
↓
Explain
```

### 9. AI Finds Zone 7

```text
ZONE 7
HIGH RESPONSE BURDEN
```

### 10. Evidence Is Shown

```text
Incidents
Responders
Deployments
Hospitals
Locations
```

### 11. Visualization

The system displays:

```text
Response Burden Chart
+
Risk Map
+
Evidence
```

### 12. Mission

The operator saves the investigation as:

```text
ZONE 7 READINESS
```

### 13. Dashboard

The operator pins the generated visualization to the dashboard.

This demonstrates the complete journey:

```text
REPORT
  ↓
DATABASE
  ↓
RESPONSE
  ↓
AI TRIAGE
  ↓
INVESTIGATION
  ↓
EVIDENCE
  ↓
VISUALIZATION
  ↓
DECISION
  ↓
MISSION
```

---

# 🏆 Why ResQNet AI?

ResQNet AI is not just another emergency dashboard.

It brings together:

```text
👤 Citizens
      +
🚨 Emergency Operations
      +
🗄️ Real Database
      +
🤖 AI Investigation
      +
📊 Data Visualization
      +
🗺️ Spatial Intelligence
      +
🔎 Evidence
      +
🧠 Human Decision-Making
```

The key principle is simple:

> **AI should not just provide an answer. It should show how the answer was discovered and the evidence behind it.**

ResQNet AI transforms emergency data into actionable intelligence while keeping humans in control of critical decisions.

---

# 📄 License

Distributed under the MIT License.
