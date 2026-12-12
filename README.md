# EduPulse – Learning Management & Analytics Platform

## Overview
EduPulse is a full-stack learning management and analytics platform designed to manage students, leads, courses, and enrollments while providing data-driven insights into learning performance.

## Key Features
- Dashboard with live PostgreSQL metrics
- Student management with CRUD operations
- Lead management and conversion tracking
- Course management
- Enrollment and learning progress tracking
- Analytics dashboard with interactive charts
- CSV export for enrollment analytics
- Python-based data analysis using Pandas
- SQL queries for business intelligence

## Technology Stack

**Frontend:** React, TypeScript, Tailwind CSS, Recharts, Lucide React

**Backend:** Node.js, Express.js, TypeScript

**Database:** PostgreSQL

**Data Analytics:** Python, Pandas, SQL

## Project Structure
- `client/` – React frontend
- `server/` – Express backend and API
- `database/` – Database schema and seed data
- `analytics/` – Python analysis scripts and SQL queries

## Running Locally

### Backend
```bash
cd server
npm install
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

### Python Analytics
```bash
cd analytics
python -m pip install -r requirements.txt
python analyze.py
```

Configure PostgreSQL credentials in `analytics/.env` before running the Python script.

## Database
PostgreSQL stores student, lead, course, and enrollment records. Dashboard metrics and analytics are generated from database-backed API data.

## Purpose
The project demonstrates full-stack development, relational database management, data cleaning and analysis, business reporting, and data visualization.
