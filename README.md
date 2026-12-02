# JeevSarthi — Livestock Disease Monitoring Dashboard

**Government Digital Livestock Health Initiative (Madhya Pradesh Prototype — DEMO DATA)**

JeevSarthi is a full-stack Livestock Health & Disease Monitoring Portal built with **React + TypeScript + TanStack Router/Start** on the frontend and **Node.js + Express + TypeScript** on the backend, featuring secure **OTP-based authentication**, **HTTP-only cookie sessions**, **Role-Based Access Control (RBAC)**, and internally consistent **Madhya Pradesh veterinary surveillance DEMO DATA**.

---

## Features

- **OTP Authentication Backend**:
  - Cryptographically secure 6-digit OTP generation (`crypto.randomInt`)
  - Salted HMAC-SHA256 OTP hashing & constant-time verification (`crypto.timingSafeEqual`)
  - 5-minute OTP expiry, 60-second resend cooldown, max 5 attempts lockout, and single-use invalidation
  - Development-only terminal OTP printing (never exposed in API responses or production logs)
  - HTTP-only session cookies + IP & OTP rate limiting
- **Role-Based Access Control (RBAC)** enforced on all backend APIs:
  - `admin`: Full access across all 10 Madhya Pradesh districts and all write operations
  - `district_vet`: Scoped to assigned district (`Bhopal`), surveillance, case investigation, district alerts & reports
  - `lab_officer`: Laboratory sample inspection, result upload, and verification
  - `read_only`: View-only access across dashboard data (`403 Forbidden` on all mutations)
- **Madhya Pradesh DEMO DATA**:
  - 10 Madhya Pradesh districts (`Indore`, `Bhopal`, `Ujjain`, `Dewas`, `Jabalpur`, `Gwalior`, `Sagar`, `Rewa`, `Satna`, `Ratlam`)
  - 8 livestock diseases (`FMD`, `LSD`, `HS`, `PPR`, `BRU`, `BQ`, `ET`, `SPX`)
  - 20 disease cases, 10 lab samples, 15 vaccination records, 8 outbreak clusters, 10 alerts, 10 drug treatment records, and 2021–2025 disease trends
  - Dashboard KPIs computed dynamically from underlying records

---

## Demo User Accounts

All seeded users can log in using the OTP printed in the backend terminal during development:

| Department ID | Name | Role | District |
|---|---|---|---|
| `VET001` | Dr. Rahul Sharma | `admin` | Indore |
| `VET002` | Dr. Priya Verma | `district_vet` | Bhopal |
| `LAB001` | Dr. Amit Patel | `lab_officer` | Ujjain |
| `VIEW001` | Rohan Singh | `read_only` | Dewas |

---

## Project Structure

```text
livestock_disease/
├── server/
│   ├── src/
│   │   ├── config/          # Environment loader & RBAC permissions matrix
│   │   ├── controllers/     # Auth & dashboard route handlers
│   │   ├── data/            # Seeded Madhya Pradesh DEMO DATA & demo users
│   │   ├── middleware/      # Auth, RBAC, rate limiter, validation, error handler
│   │   ├── routes/          # Express routers (/api/auth, /api/dashboard)
│   │   ├── services/        # OTP, session, auth, store, and KPI/dashboard logic
│   │   ├── app.ts           # Express app factory
│   │   └── index.ts         # Backend server entry point
│   ├── tests/               # Vitest + Supertest tests (OTP, RBAC, dashboard KPIs)
│   └── tsconfig.json
├── src/
│   ├── components/          # UI & governance layout components
│   ├── hooks/               # useAuth hook
│   ├── lib/api.ts           # Typed API client with credentials: "include"
│   └── routes/admin/        # Login & 10 dashboard pages connected to backend APIs
├── docs/API.md              # Complete REST API documentation
├── .env.example             # Environment variable template
└── package.json
```

---

## Local Setup & Running

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` (already pre-configured for local development):
```bash
cp .env.example .env
```

### 3. Run Both Frontend & Backend
```bash
npm run dev
```
This starts:
- **Backend API**: `http://localhost:5000`
- **Frontend App**: `http://localhost:8080` (with `/api` proxied to `http://localhost:5000`)

You can also run them separately:
```bash
npm run dev:backend
npm run dev:frontend
```

### 4. Login with OTP (Development Flow)
1. Open `http://localhost:8080/admin/login`
2. Enter a Demo Department ID (e.g. `VET001`) and click **REQUEST OTP**
3. Look at the backend terminal output:
   ```text
   [OTP REQUESTED]
   Department ID: VET001
   User: Dr. Rahul Sharma
   OTP: 483921
   Expires in: 5 minutes
   ```
4. Enter the 6-digit OTP on the verification screen and click **VERIFY & LOGIN**

---

## Testing & Verification

### Run Backend Tests (OTP, Expiry, Invalid OTP, Login, RBAC, Dataset)
```bash
npm test
```

### Typecheck Frontend & Backend
```bash
npm run typecheck
```

### Build Frontend & Backend
```bash
npm run build
npm run build:backend
```

---

## API Documentation

See [docs/API.md](./docs/API.md) for full endpoint specifications, request/response schemas, error codes, and RBAC details.
