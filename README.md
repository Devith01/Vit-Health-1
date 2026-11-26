# VIT-Health (V-Health)

**AI-Powered Smart Campus Healthcare, Disease Surveillance & Emergency Response System**

> **Academic Project Disclaimer:**  
> This project is developed as an academic prototype for a Project Exhibition at **Vellore Institute of Technology (VIT), Bhopal Campus**.  
> It is **proposed for VTOP integration** and is **not** an official VTOP or VIT system.

---

## Overview

VIT-Health connects students, faculty, campus doctors, security officers, ambulance drivers, hostel floor representatives, pharmacy staff, and medical administrators in one unified platform. It combines:

- **AI Symptom Checker & Clinical Triage:** NLP symptom extraction, neural-network condition prediction, XGBoost acuity/severity scoring with critical-symptom safety overrides, and explainable contributing factors.
- **13- & 16-Feature Smart Triage:** Basic and detailed triage models returning Emergency Severity Index (ESI) levels and confidence scores.
- **Hostel-Level Disease Surveillance & Outbreak Forecasting:** Tracks suspected and confirmed cases across `Hostel → Block → Floor → Room`, evaluates configurable disease thresholds, and forecasts next-day case counts.
- **Emergency Dispatch & Live Ambulance Tracking:** Real-time emergency reporting, Socket.IO updates, Leaflet map tracking, and SMS/FCM notification logging.
- **Student Mental Health Screening:** 15-feature XGBoost screening model classifying concern levels (`LOW_CONCERN`, `MODERATE_CONCERN`, `HIGH_CONCERN`).
- **Campus Pharmacy & Clinical Workflow:** Priority-scored appointments, doctor consultations with AI feedback loops, medication inventory, and OTP-verified medicine orders.

---

## Architecture

```text
┌─────────────────────────┐      HTTP / REST + Socket.IO      ┌───────────────────────────┐
│   Frontend (Port 5173)  │ ◄───────────────────────────────► │   Backend (Port 5000)     │
│ React + Vite + Tailwind │                                   │ Express + TS + Prisma     │
└─────────────────────────┘                                   └─────────────┬─────────────┘
                                                                            │
                                              ┌─────────────────────────────┴─────────────────────────────┐
                                              │                                                           │
                                              ▼                                                           ▼
                                ┌──────────────────────────┐                                ┌──────────────────────────┐
                                │  PostgreSQL 16 (5432)    │                                │   AI Service (Port 8000) │
                                │  Prisma Schema & Models  │                                │ FastAPI + XGBoost + MLP  │
                                └──────────────────────────┘                                └──────────────────────────┘
```

See [docs/architecture.md](docs/architecture.md) and [docs/database.md](docs/database.md) for concise system and schema summaries.

---

## Repository Structure

```text
PE-1/
├── frontend/                   # React 18, TypeScript, Vite, Tailwind CSS, Leaflet, Recharts
│   └── src/
│       ├── api/                # Axios API clients per domain module
│       ├── components/         # LiveAmbulanceMap, HostelOnboardingModal, ProtectedRoute, etc.
│       ├── config/             # Role-based navigation (roleConfig.ts) & timetables
│       ├── context/            # AuthContext
│       ├── layouts/            # DashboardLayout
│       ├── pages/              # 8 role dashboards + shared clinical/emergency/surveillance pages
│       └── services/           # Frontend routing helpers
├── backend/                    # Node.js, Express, TypeScript, Prisma Client, Socket.IO
│   └── src/
│       ├── config/             # Environment config (reads backend/.env)
│       ├── controllers/        # Route handlers for 11 API modules
│       ├── middleware/         # JWT auth, role authorization, global error handler
│       ├── routes/             # Express routers under /api/v1/*
│       ├── services/           # Business logic, AI bridge, Twilio SMS / FCM notifications
│       ├── utils/              # JWT helpers & mock fallback dataset
│       └── validators/         # Zod request schemas
├── ai-service/                 # Python FastAPI AI Health Intelligence Engine
│   ├── app/
│   │   ├── data/               # Training/reference CSV datasets & dataset generator
│   │   ├── models/             # Pre-trained .pkl / .joblib / .json models
│   │   ├── routers/            # /health, /ai/assess, /ai/triage, /ai/mental-health/assess, /ai/predict-outbreak
│   │   ├── schemas/            # Pydantic request/response models
│   │   ├── services/           # NLP extractor, disease predictor, severity classifier, forecaster, triage
│   │   └── training/           # MIMIC-IV model training script
│   ├── Dockerfile
│   └── requirements.txt
├── database/
│   └── prisma/
│       ├── schema.prisma       # PostgreSQL data model
│       ├── migrations/         # Prisma SQL migrations
│       └── seed.ts             # Campus hierarchy, demo users, symptoms, meds, ambulances
├── smart triage-ml/            # Standalone ML experiments & training scripts for smart triage models
├── mental- health-ml/          # Standalone ML training scripts & dataset for student mental health
├── docs/                       # Architecture & database documentation
├── docker-compose.yml          # Multi-service Docker Compose setup (postgres, ai-service, backend, frontend)
├── .env.example                # Environment configuration template
└── package.json                # Monorepo npm workspace scripts
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS, TanStack Query, React Router v6, Axios, Socket.IO Client, Leaflet / React-Leaflet, Recharts, Chart.js, Zod, React Hook Form |
| **Backend** | Node.js, Express, TypeScript (`tsx`), Prisma ORM, Socket.IO, JWT (`jsonwebtoken`), `bcryptjs`, Zod |
| **AI / ML Service** | Python 3.11+, FastAPI, Uvicorn, Pydantic v2, Scikit-learn, XGBoost, Pandas, NumPy, Joblib |
| **Database** | PostgreSQL 16 |
| **DevOps** | Docker, Docker Compose |

---

## System Roles & Dashboards

Role-based access control is defined in `database/prisma/schema.prisma` (`UserRole`) and mapped in `frontend/src/App.tsx` and `frontend/src/config/roleConfig.ts`:

| Role | Primary Route | Capabilities |
| :--- | :--- | :--- |
| `STUDENT` | `/student/dashboard` | AI symptom checker, appointments, health records, emergency SOS, mental health screening |
| `FACULTY` | `/faculty/dashboard` | Symptom checker, appointments, health records, emergency SOS, mental health screening |
| `DOCTOR` | `/doctor/dashboard` | Patient queue, AI clinical insights & accuracy feedback, consultations, prescriptions, medical leave, surveillance |
| `ADMIN` | `/admin/dashboard` | Campus disease heatmap, outbreak alerts, emergency & ambulance operations, user/role overview, analytics, AI performance |
| `SECURITY_OFFICER` | `/security/dashboard` | Active emergencies, live location, ambulance coordination, incident reports |
| `AMBULANCE_OFFICER` | `/ambulance/dashboard` | Active assignment, live navigation map, ambulance availability status, emergency history |
| `FLOOR_REPRESENTATIVE` | `/floor-representative/dashboard` | Floor health alerts, trends, emergency alerts, environmental issue reporting |
| `PHARMACY_DESK` | `/pharmacy/dashboard` | Medicine orders, prescription queue, inventory management, delivery tracking |

---

## API Overview

### Backend REST API (`http://localhost:5000/api/v1`)

| Prefix | Endpoints |
| :--- | :--- |
| `/health` | `GET /` |
| `/auth` | `POST /login`, `POST /register`, `GET /me`, `POST /logout` |
| `/users` | `GET /profile`, `GET /dashboard-stats`, `PATCH /location` |
| `/appointments` | `GET /doctors`, `POST /book`, `GET /my-appointments`, `PATCH /:id/cancel` |
| `/symptoms` | `GET /questions`, `POST /reports`, `GET /reports/:id` |
| `/doctor` | `POST /diagnosis`, `GET /ai-accuracy` |
| `/surveillance` | `GET /summary`, `GET /clusters`, `GET /thresholds`, `GET /forecasting` |
| `/emergency` | `POST /report`, `GET /active`, `PATCH /ambulances/:id/location`, `GET /notification-logs`, `POST /notification-logs/:id/retry`, `POST /test-notification` |
| `/pharmacy` | `GET /medications`, `POST /orders`, `GET /my-orders` |
| `/mental-health` | `POST /screen` |
| `/health-records` | `GET /` |

### AI Service API (`http://localhost:8000`)

Interactive Swagger documentation is available at `http://localhost:8000/docs`.

| Method & Path | Description |
| :--- | :--- |
| `GET /health` | Service status check |
| `POST /ai/assess` | Extracts symptoms via NLP, predicts top conditions (`mimic_mlp_disease_model.joblib`), classifies severity (`mimic_xgboost.joblib` + critical safety override), and returns explainable factors |
| `POST /ai/triage` | Runs basic (13-feature) or detailed (16-feature) website triage XGBoost models to predict outcome and ESI level |
| `POST /ai/mental-health/assess` | Evaluates 15 student wellbeing features using `mental_health_student_xgb.pkl` |
| `POST /ai/predict-outbreak` | Forecasts next-day case counts and outbreak risk from historical daily cases |

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ or v20+) & **npm**
- **Python** (3.11+)
- **PostgreSQL 16** (local instance or Docker)

### 1. Configure Environment Variables

Copy `.env.example` into the service folders or configure your local `.env` files:

- **`backend/.env`** (loaded by `backend/src/config/env.ts`):
  ```env
  PORT=5000
  NODE_ENV=development
  DATABASE_URL="postgresql://postgres:postgres@localhost:5432/vhealth_db?schema=public"
  JWT_SECRET="vhealth_super_secret_jwt_key_2026"
  JWT_EXPIRES_IN="7d"
  AI_SERVICE_URL="http://localhost:8000"
  CORS_ORIGIN="http://localhost:5173"
  ```
  Optional notification keys supported in `backend/src/config/env.ts`: `FRONTEND_BASE_URL`, `TEST_EMERGENCY_NOTIFICATION`, `TEST_NOTIFICATION_RECIPIENT_PHONE`, `TEST_NOTIFICATION_RECIPIENT_FCM`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`, `FCM_SERVER_KEY`.

- **`frontend/.env`**:
  ```env
  VITE_API_BASE_URL="http://localhost:5000/api/v1"
  VITE_SOCKET_URL="http://localhost:5000"
  VITE_APP_TITLE="V-Health | Smart Campus Healthcare"
  ```

### 2. Install Dependencies

```bash
# Install root, frontend, and backend npm packages
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..
```

Set up the Python virtual environment for `ai-service`:

```powershell
# Windows (PowerShell)
cd ai-service
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd ..
```

```bash
# macOS / Linux
cd ai-service
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd ..
```

### 3. Initialize the Database

Make sure PostgreSQL is running and `DATABASE_URL` in `backend/.env` points to your database, then run from the repository root:

```bash
npm run db:generate
npm run db:migrate
```

> **Note on seeding:** `npm run db:seed` runs `database/prisma/seed.ts`. Ensure enum values in `seed.ts` match `UserRole` in `database/prisma/schema.prisma` if you run it against the latest schema.

### 4. Run All Services Locally

Open three terminals from the repository root:

```bash
# Terminal 1: AI Service (http://localhost:8000)
npm run dev:ai

# Terminal 2: Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 3: Frontend App (http://localhost:5173)
npm run dev:frontend
```

> On macOS/Linux, start the AI service directly with `cd ai-service && ./venv/bin/uvicorn app.main:app --reload --port 8000`.

### 5. Run with Docker Compose (Optional)

```bash
docker-compose up --build
```

*(Note: `docker-compose.yml` assumes `backend/Dockerfile` and `frontend/Dockerfile` exist when building those containers.)*

---

## Standalone ML Training Workspaces

- **`smart triage-ml/`**: Contains data merging (`merge_data.py`), evaluation (`evaluate_4_outcomes.py`), and XGBoost training scripts (`train_website_models.py`, `train_final_model.py`) used to produce the triage `.pkl` artifacts.
- **`mental- health-ml/`**: Contains `train_model.py` and `dataset/student_mental_health.csv` used to train the student mental health XGBoost classifier.
- **`ai-service/app/training/train_mimic_models.py`**: Training script for MIMIC-IV-style disease prediction (MLP) and acuity classification (XGBoost) models.
