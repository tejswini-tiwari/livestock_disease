# JeevSarthi Backend API Documentation

Base URL (local development): `http://localhost:5000/api` (also proxied at `/api` via Vite dev server).

All authenticated sessions use **HTTP-only cookies** (`jeevsarthi_sid` by default). Include `credentials: "include"` in browser requests.

All seeded records carry `isDemoData: true` and `dataTag: "DEMO DATA"`.

---

## 1. Health Check

### `GET /api/health`
Returns service status.

**Response `200 OK`**
```json
{
  "success": true,
  "service": "jeevsarthi-api",
  "status": "ok",
  "demoData": true
}
```

---

## 2. Authentication (OTP)

### `POST /api/auth/otp/request`
Requests a 6-digit OTP for a registered Department ID.
- OTP is generated with `crypto.randomInt`.
- OTP is hashed with per-OTP random salt + HMAC-SHA256 before storage.
- Expires in **5 minutes** (`300s`).
- **60-second resend cooldown** per Department ID.
- In `development` mode, OTP is printed in the backend terminal only. Never returned in the API response or logged in `production`.

**Request Body**
```json
{
  "departmentId": "VET001"
}
```

**Response `200 OK`**
```json
{
  "success": true,
  "message": "OTP generated and dispatched to department verification channel.",
  "data": {
    "departmentId": "VET001",
    "expiresInSeconds": 300,
    "resendCooldownSeconds": 60
  }
}
```

**Error Responses**
- `400 VALIDATION_ERROR`: Missing or malformed `departmentId`.
- `404 USER_NOT_FOUND`: Department ID not registered.
- `429 OTP_COOLDOWN`: Requested again within 60 seconds (`retryAfterSeconds` included).
- `429 RATE_LIMIT_EXCEEDED`: IP rate limit exceeded.

---

### `POST /api/auth/otp/verify`
Verifies the 6-digit OTP, invalidates it immediately (single-use), and creates an HTTP-only cookie session.
- Maximum **5 verification attempts** per OTP.
- Rejects expired or reused OTPs.

**Request Body**
```json
{
  "departmentId": "VET001",
  "otp": "483921",
  "rememberDevice": true
}
```

**Response `200 OK`**
Sets `Set-Cookie: jeevsarthi_sid=...; HttpOnly; Path=/; SameSite=Lax`.
```json
{
  "success": true,
  "message": "OTP verified. Authenticated session established.",
  "data": {
    "user": {
      "departmentId": "VET001",
      "name": "Dr. Rahul Sharma",
      "role": "admin",
      "district": "Indore",
      "designation": "Joint Director (Veterinary Surveillance)",
      "email": "rahul.sharma@mpahd.demo.in",
      "permissions": ["dashboard:read", "..."],
      "isDemoData": true,
      "dataTag": "DEMO DATA"
    }
  }
}
```

**Error Responses**
- `400 VALIDATION_ERROR`: OTP is not 6 digits.
- `401 OTP_NOT_FOUND` / `OTP_EXPIRED` / `INVALID_OTP` (`attemptsRemaining` included).
- `429 OTP_MAX_ATTEMPTS`: 5 failed attempts reached; OTP invalidated.

---

### `POST /api/auth/logout`
Destroys the server-side session and clears the HTTP-only cookie.

**Response `200 OK`**
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```

---

### `GET /api/auth/me`
Returns the currently authenticated user's profile and permissions.

**Auth Required:** Yes (`401 UNAUTHORIZED` if missing/expired session cookie).

**Response `200 OK`**
```json
{
  "success": true,
  "data": {
    "user": {
      "departmentId": "VET001",
      "name": "Dr. Rahul Sharma",
      "role": "admin",
      "district": "Indore",
      "permissions": ["..."]
    }
  }
}
```

---

## 3. Role-Based Access Control (RBAC)

| Role | Scope | Read Permissions | Write Permissions |
|---|---|---|---|
| `admin` | All 10 MP districts | All dashboard resources | Cases, lab samples, alerts, outbreaks, drugs, vaccination, reports |
| `district_vet` | Assigned district only (e.g. Bhopal) | Overview, surveillance, cases, samples, vaccination, outbreaks, alerts, drugs, reports (assigned district) | Update cases, create/read alerts, generate reports in assigned district |
| `lab_officer` | State laboratory view | Overview, cases, lab samples, alerts, reports | Update lab sample results & mark samples verified |
| `read_only` | All 10 MP districts (view-only) | Overview, surveillance, cases, samples, vaccination, outbreaks, alerts, drugs, reports | None (`403 Forbidden` on all writes) |

---

## 4. Dashboard Endpoints

All `/api/dashboard/*` endpoints require authentication (`401` if unauthenticated) and enforce RBAC (`403` if unauthorized).

| Method & Path | Permission | Description |
|---|---|---|
| `GET /api/dashboard/overview` | `dashboard:read` | Computed KPIs, 10 MP districts, 8 diseases, active alerts, 2021–2025 trends, top risk areas. Pass `?refresh=true` to update timestamp. |
| `GET /api/dashboard/trends` | `dashboard:read` | Disease trends (2021–2025) for all 8 diseases. |
| `GET /api/dashboard/trends/:disease` | `dashboard:read` | Disease trend (2021–2025) for a specific disease code (`FMD`, `LSD`, `HS`, `PPR`, `BRU`, `BQ`, `ET`, `SPX`). |
| `GET /api/dashboard/surveillance` | `surveillance:read` | Filterable surveillance reports (`?disease=&district=&animal=&days=`). |
| `GET /api/dashboard/cases` | `cases:read` | 20 seeded livestock disease cases with filters (`?q=&disease=&district=&status=`). |
| `PATCH /api/dashboard/cases/:id` | `cases:write` | Update case investigation stage, status, or risk (district-checked for `district_vet`). |
| `GET /api/dashboard/samples` | `samples:read` | 10 laboratory samples and computed KPIs. |
| `PATCH /api/dashboard/samples/:id` | `samples:write` | Upload/update lab sample test status & result (`admin`, `lab_officer`). |
| `POST /api/dashboard/samples/:id/verify` | `samples:write` | Mark sample as verified (`admin`, `lab_officer`). |
| `GET /api/dashboard/vaccination` | `vaccination:read` | 15 vaccination records and computed district-wise vaccination coverage & KPIs. |
| `GET /api/dashboard/outbreaks` | `outbreaks:read` | 8 outbreak clusters and computed KPIs. |
| `PATCH /api/dashboard/outbreaks/:id` | `outbreaks:write` | Update outbreak cluster priority (`admin`). |
| `GET /api/dashboard/alerts` | `alerts:read` | 10 alerts and computed KPIs. |
| `POST /api/dashboard/alerts` | `alerts:write` | Issue a new alert (`admin`, or `district_vet` in assigned district). |
| `PATCH /api/dashboard/alerts/:id/read` | `alerts:write` | Mark alert as read. |
| `GET /api/dashboard/drugs` | `drugs:read` | 10 drug treatment & withdrawal records (`?status=`). |
| `PATCH /api/dashboard/drugs/:id` | `drugs:write` | Update drug withdrawal status (`admin`). |
| `GET /api/dashboard/risk-analysis` | `dashboard:read` | Risk factors, recommendation, and 7-day forecast computed from underlying records. |
| `GET /api/dashboard/reports` | `reports:read` | Recent reports & computed summary metrics. |
| `POST /api/dashboard/reports` | `reports:write` | Generate and store a new report (`admin`, `district_vet`). |
