# NaukriPulse — India Career Hub

A full-stack Naukri.com-inspired Job Portal built with **React (Vite + Tailwind CSS)**, **Node.js + Express**, **MongoDB (Mongoose)**, **Email/Password JWT Authentication**, an **Automated Issue-to-Solution Desk**, and a **Postman API Collection**.

## Folder Structure

- `/backend` — Express REST API (`/api/v1`), Mongoose schemas (`User`, `Job`, `Application`, `Issue`), scrypt password hashing + JWT auth (`7d`), automated Issue-to-Solution engine, and seed script.
- `/frontend` — React + Vite + Tailwind CSS SPA featuring `InteractiveLogo.jsx` (3D hover tilt & click pulse toggle), `/login`, `/`, `/jobs`, `/issues`, and `/profile`.
- `/postman` — `NaukriPulse.postman_collection.json` and `NaukriPulse.postman_environment.json` with automated Postman `Tests` scripts.

## Prerequisites

- **Node.js** v18+ (tested on Node v26)
- **MongoDB** (local `mongod` on `127.0.0.1:27017` or MongoDB Atlas connection string with IP access whitelisted)

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MONGODB_URI and JWT_SECRET
npm install
npm run seed
npm run dev
```

The API server runs at `http://localhost:5000` (health check: `GET http://localhost:5000/api/v1/health`).

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. Unauthenticated visitors land on `/login` (with both Sign In and Create Account modes), while `/issues` remains accessible even before sign-in.

### 3. Postman Setup

1. Import `postman/NaukriPulse.postman_collection.json` and `postman/NaukriPulse.postman_environment.json`.
2. Select the **NaukriPulse Local Environment**.
3. Run the collection folders in order: **Auth** (`Register User` / `Login User`), **Jobs**, **Applications**, **Issues & Solutions**.
4. Collection tests automatically assert status codes and persist `token`, `job_id`, and `issue_id` into environment variables.

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register user with email/password, return `{ token, user }` |
| `POST` | `/auth/login` | Public | Sign in with email/password, return `{ token, user }` |
| `GET` | `/auth/me` | Auth | Fetch current user profile |
| `PATCH` | `/auth/me` | Auth | Update `name`, `headline`, and `role` |
| `GET` | `/jobs` | Public / Optional Auth | Search & filter jobs (`?q=&location=`) |
| `POST` | `/jobs` | Employer | Create a new job listing in ₹ LPA |
| `DELETE` | `/jobs/:id` | Employer (Owner) | Delete a posted job listing and its applications |
| `POST` | `/jobs/:id/apply` | Job Seeker | Apply to job (`409 Conflict` on duplicates) |
| `GET` | `/applications/me` | Auth | List authenticated user's job applications |
| `GET` | `/applications/employer` | Employer | List incoming applications & pending counts for employer's jobs |
| `PATCH` | `/applications/:id/status` | Employer (Owner) | Accept (`accepted`), shortlist, or reject (`rejected`) an application |
| `POST` | `/issues` | Public / Optional Auth | Submit issue, compute step-by-step solution, save ticket |
| `GET` | `/issues` | Public / Optional Auth | List resolved issues (`?mine=true` for current user) |
| `GET` | `/issues/:id` | Public | Fetch single ticket by `_id` or `ticketId` |
