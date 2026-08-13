ResQNet AI
Trusted Emergency Intelligence Platform

Tagline:

“From Citizen Report to Intelligent Response.”

Core Differentiator:

“Don’t just get an answer. Investigate the evidence behind it.”

1. Project Overview

ResQNet AI is an AI-powered emergency intelligence platform designed to connect citizens with emergency management teams.

The platform provides two major experiences:

Citizen Portal – citizens can report emergencies, track their reports, receive updates, and understand the resolution.
Operations Portal – emergency operators can monitor incidents, investigate situations, analyze emergency data, manage responses, and make informed decisions.

Its main AI capability allows operators to ask complex questions about emergency data and receive data-backed answers with evidence, charts, maps, explanations, and investigation traces.

2. Problem Statement

During emergencies, information is often fragmented between citizen reports, incidents, responders, ambulances, hospitals, and operational databases.

Emergency teams need to answer questions such as:

Which areas currently have the highest emergency burden?
Which hospitals are approaching capacity?
Where are responders unavailable?
Why is a particular zone considered high risk?
Which incidents require immediate attention?

Traditional dashboards mainly display predefined statistics. They do not allow operators to naturally investigate complex questions across multiple datasets.

ResQNet AI solves this by combining emergency management with an AI investigation layer.

3. Proposed Solution

ResQNet AI creates a complete workflow:

Citizen Report → Incident Registration → Investigation → Response → Tracking → Resolution

The citizen can submit an emergency report, while operators can investigate and manage that incident from the command center.

The AI system can:

Understand the operator's question.
Discover relevant database information.
Plan an investigation.
Generate and execute safe SQL queries.
Analyze the results.
Generate visualizations.
Explain the findings in simple language.
Show the evidence supporting the conclusion.
4. Key Features
Citizen Portal

Citizens can:

Report emergencies
Select emergency type
Choose their location
Describe what happened
Select optional severity
Track submitted reports
View public emergency updates
View emergency facilities
Access safety information

The reporting process contains four simple steps:

What happened? → Where? → Tell us what happened → Submit Report.

Emergency Report Tracking

After submitting a report, the system generates a unique report ID such as:

RQ-2026-000847

The citizen can use this ID to track the emergency.

Example status flow:

Report Received → Incident Verified → Response Assigned → Team En Route → On Scene → Resolved

Only public information is exposed to citizens; internal operational information remains protected.

5. Operations Command Center

Emergency operators receive a premium dark-themed command center.

The main dashboard contains:

Active Incidents
Critical Incidents
Average Response Time
Hospital Occupancy
Risk by Zone
Incident Trends
Emergency Map
Citizen Reports
AI Insights

Importantly, the dashboard statistics are not hardcoded. They must be calculated from the actual database.

6. AI Triage

ResQNet AI analyzes an incident using factors such as:

Incident type
Severity
Location risk
Nearby incidents
Responder availability
Ambulance availability
Hospital capacity

It provides:

Priority
Recommended response
Reason
Confidence

For example:

Priority: HIGH

Recommended Response:
Ambulance + Medical Team

Reason:
Reported injury combined with a high-risk location.

The AI provides a recommendation, but the operator must confirm the action rather than allowing AI to independently make emergency decisions.

7. AI Investigation — Main Innovation

The main hackathon feature is the AI Investigation system.

Operators can ask questions such as:

“Which zones currently have the highest emergency response burden and why?”

Other examples:

Which hospitals are nearing capacity?
Show incident trends over six months.
Why is Zone 7 high risk?

The exact question entered by the operator remains visible throughout the investigation.

8. Evidence-Based AI

ResQNet AI doesn't simply produce a text answer.

It follows:

Understand → Discover → Plan → Query → Validate → Analyze → Visualize → Explain

The system can show a compact investigation trace:

✓ Understand
✓ Discover
✓ Query
✓ Analyze
✓ Visualize
✓ Explain

This makes the AI response more transparent and trustworthy.

9. Real Database Investigation

The AI investigation system contains five important tools:

get_schema()

Discovers:

Tables
Columns
Data types
Primary keys
Foreign keys
Relationships
execute_query()

Executes safe database queries.

Only SELECT queries are permitted. Dangerous operations such as:

INSERT
UPDATE
DELETE
DROP
ALTER
TRUNCATE
CREATE

are rejected.

The system also implements SQL validation, row limits, query timeout, and error handling.

generate_chart()

Creates:

Bar charts
Line charts
Pie charts
Scatter plots
generate_flowchart()

Creates:

ER diagrams
Process flows
Decision trees
explain_data()

Converts query results into understandable findings including:

Summary
Key findings
Trends
Anomalies
Comparisons
Contributing factors
Plain-language explanation.
10. Signature Demonstration — Zone 7

The project deliberately creates Zone 7 as an important demonstration area.

Zone 7 has:

High incident volume
More critical incidents
Slower response times
Lower responder availability
Higher hospital occupancy

This allows the AI to investigate why Zone 7 has a high emergency response burden rather than simply displaying a predefined "high-risk" label.

A possible investigation result is:

Primary Finding

ZONE 7 — HIGH RESPONSE BURDEN

Example Metrics
Active Incidents: 17
Average Response: 18.4 minutes
Responder Availability: 42%
Hospital Occupancy: 86%
Explanation

Zone 7 has the highest response burden primarily because of its high incident volume, reduced responder availability, and elevated hospital occupancy.

11. Emergency Map

The Operations Portal provides an interactive emergency map showing:

Incidents
Hospitals
Ambulances
Responders
Risk Zones

The citizen map provides only appropriate public information such as:

Hospitals
Emergency facilities
Public incidents
Risk zones

Sensitive responder information is not exposed publicly.

12. Mission System

Operators can save important investigations as Missions.

A mission can contain:

Title
Objective
Question
SQL
Results
Charts
Evidence
Explanation
Timestamp

Saved missions can later be opened or continued.

This makes ResQNet useful not only for one-time analysis but also for ongoing emergency investigations.

13. Technology Stack
Frontend
React
TypeScript
Vite
Tailwind CSS
Framer Motion
React Router
Zustand
Axios
Recharts
React Leaflet
React Flow
Lucide React
Backend
Node.js
Express
TypeScript
Prisma
Zod
JWT
bcrypt
Pino
Helmet
express-rate-limit
CORS
Database

SQLite + Prisma ORM

The schema is designed so that migration to PostgreSQL can be done later.

14. Security

ResQNet AI includes:

JWT authentication
bcrypt password hashing
Role-based authorization
Zod validation
Helmet
CORS
Rate limiting
SQL validation
Safe error messages
Protected citizen routes
Protected operator routes

The system must never expose:

Passwords
Tokens
API keys
Stack traces.
15. Demo Mode

A major advantage is that the application can work without an external LLM API key.

The project uses:

DEMO_MODE=true

In demo mode, deterministic intent recognition is combined with real database queries, allowing the AI investigation experience to work even when an external LLM is unavailable.

16. Database

The system contains operational entities such as:

Users
Locations
Incidents
Responders
Deployments
Hospitals
Ambulances
Resources
Citizen Reports
Incident Updates
Response Assignments
Missions
Mission Steps
Dashboard Widgets

The seed database is designed with meaningful emergency data, including 500+ incidents, 50+ responders, 300+ deployments, 10 hospitals, 30 ambulances, 100 resources and 50+ citizen reports.

17. What Makes ResQNet AI Different?

Most emergency dashboards answer:

“What is happening?”

ResQNet AI goes further and answers:

“Why is it happening, what evidence supports it, and what should the operator investigate next?”

The system connects:

Citizen Reports + Emergency Database + AI Investigation + Evidence + Visualization + Human Decision-Making

This is the core differentiator of the project.
