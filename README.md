# Job Application Tracker
![CI](https://github.com/BaidoseeM/job-tracker/actions/workflows/ci.yml/badge.svg)

**Live demo:** https://job-tracker-w47d.onrender.com
> First load may take ~1 minute (free hosting wakes up from sleep).

**Demo login:** `demo@jobtracker.com` / `demo1234`

A full-stack app for tracking job applications through every stage, from applied to offer.
Built with TypeScript, Express, and PostgreSQL.

## Tech Stack

- **Language:** TypeScript
- **Backend:** Node.js, Express (REST API)
- **Database:** PostgreSQL
- **Frontend:** React (Vite)
- **DevOps:** Docker, Docker Compose, Nginx

## Features

- Full-stack CRUD app: React frontend, Express REST API, PostgreSQL database
- Secure SQL with parameterized queries, input validation, and error handling
- Fully containerized with Docker Compose: one command starts everything
- Persistent data with Docker volumes, plus automatic schema and seed setup

## API Endpoints

| Method | Route               | Description            |
|--------|---------------------|------------------------|
| GET    | `/applications`     | Get all applications   |
| GET    | `/applications/:id` | Get one application    |
| POST   | `/applications`     | Create an application  |
| PATCH  | `/applications/:id` | Update the status      |
| DELETE | `/applications/:id` | Delete an application  |

## Getting Started

**Requirements:** [Docker Desktop](https://www.docker.com/products/docker-desktop/)

1. Clone the repo:
   ```
   git clone https://github.com/BaidoseeM/job-tracker.git
   cd job-tracker
   ```
2. Create a `.env` file:
   ```
   DB_PASSWORD=your_password
   ```
3. Start everything:
   ```
   docker compose up --build
   ```
4. Open http://localhost:5173