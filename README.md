# 🏥 VIT-Health | V-Health

### AI-Powered Smart Campus Healthcare, Disease Surveillance & Emergency Response

<p align="center">

**One Campus. One Connected Healthcare Ecosystem.**

An intelligent healthcare platform designed to connect students, faculty, doctors, emergency responders, and campus administrators through AI-driven healthcare and real-time coordination.

</p>

<p align="center">

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![XGBoost](https://img.shields.io/badge/XGBoost-Machine_Learning-EC6B23?style=for-the-badge)

</p>

---

> **Academic Project | VIT Bhopal University**
>
> Developed as an academic prototype for a Project Exhibition at Vellore Institute of Technology (VIT), Bhopal Campus.
>
> This platform is proposed for VTOP integration. It is not an official VTOP or VIT system.

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [User Roles](#-user-roles--dashboards)
- [AI and Machine Learning](#-ai--machine-learning)
- [API Overview](#-api-overview)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Running the Application](#-running-the-application)
- [Documentation](#-documentation)
- [Project Disclaimer](#-project-disclaimer)

---

## 🌐 Overview

**VIT-Health (V-Health)** is an integrated smart campus healthcare platform that aims to make campus healthcare more accessible, coordinated, and intelligent.

Traditional campus healthcare systems often operate through disconnected processes. V-Health addresses this by bringing healthcare services, AI-assisted clinical assessment, emergency response, disease surveillance, and pharmacy workflows into a unified digital ecosystem.

The platform connects:

- Students and Faculty
- Campus Doctors
- Medical Administrators
- Security Officers
- Ambulance Officers
- Hostel Floor Representatives
- Pharmacy Staff

From identifying potential health risks to coordinating emergency responses, V-Health aims to provide a connected healthcare experience across the campus.

## 🚀 Key Features

### 🧠 1. AI-Powered Symptom Assessment

- NLP-based symptom extraction from user input.
- Neural-network-based condition prediction.
- XGBoost-based severity classification.
- Critical-symptom safety overrides.
- Explainable AI contributing factors.
- AI-assisted clinical insights for doctors.

### 🏥 2. Smart Clinical Triage

Two machine-learning triage models:

| Model | Features |
|---|---:|
| Basic Triage | 13 |
| Detailed Triage | 16 |

Both models provide predicted outcomes, Emergency Severity Index (ESI) levels, and confidence scores.

### 🦠 3. Hostel-Level Disease Surveillance

Monitors suspected and confirmed disease cases across the campus hierarchy:

`Hostel → Block → Floor → Room`

Features include:

- Disease case monitoring.
- Configurable outbreak thresholds.
- Campus disease cluster identification.
- Hostel-level surveillance.
- Next-day case forecasting.

### 🚑 4. Emergency Response & Live Ambulance Tracking

- Emergency SOS reporting.
- Real-time emergency updates using Socket.IO.
- Live ambulance location tracking.
- Interactive maps using Leaflet.
- Ambulance availability management.
- SMS and FCM notification logging.
- Emergency coordination between security and ambulance teams.

### 💚 5. Student Mental Health Screening

An XGBoost-based screening model using 15 student wellbeing features.

Classifies screening outcomes into:

- `LOW_CONCERN`
- `MODERATE_CONCERN`
- `HIGH_CONCERN`

### 💊 6. Campus Pharmacy Management

- Medicine inventory management.
- Prescription-based medicine orders.
- OTP-verified medicine orders.
- Pharmacy order tracking.
- Doctor consultation workflows.

### 📅 7. Smart Appointment Management

- Doctor availability.
- Appointment booking and cancellation.
- Priority-scored patient queues.
- Doctor consultation management.
- AI-assisted clinical feedback.

### 🔐 8. Role-Based Access Control

Dedicated dashboards and access permissions for different campus stakeholders.

---

## 🏗️ System Architecture

V-Health follows a modular architecture consisting of three primary application layers supported by a centralized database.

```text
                  ┌───────────────────────────┐
                  │       FRONTEND            │
                  │ React + TypeScript + Vite │
                  │       Port 5173           │
                  └─────────────┬─────────────┘
                                │
                         HTTP / REST
                         Socket.IO
                                │
                  ┌─────────────▼─────────────┐
                  │         BACKEND           │
                  │  Node.js + Express + TS   │
                  │        Port 5000          │
                  └─────────────┬─────────────┘
                                │
                 ┌──────────────┴──────────────┐
                 │                             │
       ┌─────────▼──────────┐       ┌──────────▼─────────┐
       │    PostgreSQL      │       │     AI SERVICE     │
       │    Database        │       │ Python + FastAPI   │
       │    Port 5432       │       │    Port 8000       │
       └────────────────────┘       └────────────────────┘
```

**Architecture highlights:**

- React frontend communicates with the Express backend.
- Express handles authentication, business logic, and API requests.
- Prisma ORM manages database interactions.
- FastAPI provides AI and machine-learning services.
- Socket.IO enables real-time communication and emergency updates.

---

## 💻 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| UI & Visualization | Recharts, Chart.js |
| Routing & State | React Router, TanStack Query |
| Maps | Leaflet, React-Leaflet |
| Backend | Node.js, Express, TypeScript |
| Real-time Communication | Socket.IO |
| Authentication | JWT, bcryptjs |
| Database | PostgreSQL 16 |
| ORM | Prisma |
| AI Framework | FastAPI, Uvicorn |
| Machine Learning | XGBoost, Scikit-learn, MLP |
| Data Processing | Pandas, NumPy, Joblib |
| DevOps | Docker, Docker Compose |

---

## 👥 User Roles & Dashboards

V-Health provides dedicated dashboards based on user roles.

| User Role | Main Capabilities |
|---|---|
| 🎓 Student | Symptom checker, appointments, health records, emergency SOS, mental health screening |
| 👨‍🏫 Faculty | Healthcare services, appointments, health records, emergency SOS |
| 🩺 Doctor | Patient queue, consultations, AI insights, prescriptions, surveillance |
| 🛡️ Admin | Disease heatmaps, outbreak alerts, emergency operations, analytics |
| 🚨 Security Officer | Emergency monitoring, location tracking, ambulance coordination |
| 🚑 Ambulance Officer | Emergency assignments, navigation, ambulance availability |
| 🏢 Floor Representative | Hostel health alerts, trends, emergency notifications |
| 💊 Pharmacy Staff | Medicine orders, inventory, prescriptions, delivery tracking |

---

## 🤖 AI & Machine Learning

The AI Service acts as the health intelligence engine of V-Health.

### Models and Applications

| AI Component | Technology | Purpose |
|---|---|---|
| Disease Prediction | MLP Neural Network | Predicts possible conditions |
| Severity Classification | XGBoost | Estimates patient acuity |
| Smart Triage | XGBoost | Predicts triage outcomes and ESI levels |
| Mental Health Screening | XGBoost | Classifies student wellbeing concerns |
| Outbreak Forecasting | Time-Series Forecasting | Predicts next-day case counts |
| Symptom Extraction | NLP | Extracts symptoms from user input |

### AI Service Capabilities

- Multiple trained machine-learning models.
- Feature-based clinical assessment.
- Explainable contributing factors.
- Critical-symptom safety overrides.
- Structured API responses.
- Independent model training scripts.

**Note:** AI predictions are intended as decision-support features in an academic prototype and should not replace professional medical assessment.

---

## 🔌 API Overview

### Backend REST API

Base URL: `http://localhost:5000/api/v1`

| Module | Main Operations |
|---|---|
| `/health` | Service health check |
| `/auth` | Login, registration, logout |
| `/users` | User profile, dashboard statistics, location |
| `/appointments` | Doctor listing, booking, cancellation |
| `/symptoms` | Symptom questions and reports |
| `/doctor` | Diagnosis and AI accuracy feedback |
| `/surveillance` | Case summaries, clusters, thresholds, forecasting |
| `/emergency` | Emergency reporting, ambulance tracking, notifications |
| `/pharmacy` | Medication listing and medicine orders |
| `/mental-health` | Mental health screening |
| `/health-records` | Health record management |

### AI Service API

Base URL: `http://localhost:8000`

| Endpoint | Description |
|---|---|
| `GET /health` | AI service health check |
| `POST /ai/assess` | AI symptom assessment and severity classification |
| `POST /ai/triage` | Basic and detailed smart triage |
| `POST /ai/mental-health/assess` | Student mental health screening |
| `POST /ai/predict-outbreak` | Disease outbreak forecasting |

Interactive API documentation:

**http://localhost:8000/docs**

---

## 📂 Project Structure

```text
VIT-Health/
│
├── frontend/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── config/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       └── services/
│
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       └── validators/
│
├── ai-service/
│   ├── app/
│   │   ├── data/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── training/
│   ├── Dockerfile
│   └── requirements.txt
│
├── database/
│   └── prisma/
│       ├── migrations/
│       ├── schema.prisma
│       └── seed.ts
│
├── smart triage-ml/
│
├── mental- health-ml/
│
├── docs/
│   ├── architecture.md
│   └── database.md
│
├── docker-compose.yml
├── .env.example
└── package.json
```

---

## ⚙️ Getting Started

Follow these steps to run V-Health locally.

### Prerequisites

Install the following:

- Node.js 18+ or 20+
- npm
- Python 3.11+
- PostgreSQL 16
- Git

Docker is optional.

### 1. Clone the Repository

```bash
git clone https://github.com/techkey07/VitB-Health.git
cd VitB-Health
```

### 2. Configure Environment Variables

Create the environment files using `.env.example` as a reference.

**Backend: `backend/.env`**

```env
PORT=5000
NODE_ENV=development

DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/vhealth_db?schema=public"

JWT_SECRET="replace_with_a_long_random_secret"
JWT_EXPIRES_IN="7d"

AI_SERVICE_URL="http://localhost:8000"
CORS_ORIGIN="http://localhost:5173"
```

**Frontend: `frontend/.env`**

```env
VITE_API_BASE_URL="http://localhost:5000/api/v1"
VITE_SOCKET_URL="http://localhost:5000"
VITE_APP_TITLE="V-Health | Smart Campus Healthcare"
```

Optional backend notification variables include Twilio and Firebase Cloud Messaging configuration.

Never commit real passwords, API keys, or secret environment variables.

### 3. Install Dependencies

Install root dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
cd backend
npm install
cd ..
```

Install frontend dependencies:

```bash
cd frontend
npm install
cd ..
```

Set up the AI service:

**Windows (PowerShell)**

```powershell
cd ai-service
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd ..
```

**Linux / macOS**

```bash
cd ai-service
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd ..
```

### 4. Initialize the Database

Make sure PostgreSQL is running and your `DATABASE_URL` is correctly configured.

From the project root:

```bash
npm run db:generate
npm run db:migrate
```

Optional database seeding:

```bash
npm run db:seed
```

Ensure the seed data's enum values match the current Prisma schema before running the seed command.

---

## ▶️ Running the Application

Start each service in a separate terminal from the project root.

**Terminal 1 — AI Service**

```bash
npm run dev:ai
```

<sub>Runs at http://localhost:8000</sub>

**Terminal 2 — Backend**

```bash
npm run dev:backend
```

<sub>Runs at http://localhost:5000</sub>

**Terminal 3 — Frontend**

```bash
npm run dev:frontend
```

<sub>Runs at http://localhost:5173</sub>

### Optional: Docker Compose

```bash
docker-compose up --build
```

Refer to `docker-compose.yml` for service configuration. The current configuration assumes backend and frontend Dockerfiles are available.

---

## 📚 Documentation

Additional technical documentation is available in the repository:

| Document | Description |
|---|---|
| [Architecture](docs/architecture.md) | System architecture and component interactions |
| [Database](docs/database.md) | Database schema and data organization |
| [AI Service](ai-service/) | AI models, routers, and prediction services |
| [Backend](backend/) | REST API and business logic |
| [Frontend](frontend/) | User interface and dashboards |

---

## 🧪 Machine Learning Workspaces

The repository also contains independent ML experimentation and training workspaces.

**Smart Triage ML**
- Dataset preparation and merging.
- Feature engineering.
- XGBoost model training.
- Model evaluation and prediction.

**Student Mental Health ML**
- Student wellbeing dataset.
- Label encoding.
- XGBoost model training.

**AI Service Training**
- MIMIC-IV-style dataset processing.
- Disease prediction model training.
- Acuity classification model training.

---

## 🎯 Project Vision

V-Health aims to explore how artificial intelligence, real-time communication, and integrated digital healthcare workflows can improve healthcare coordination within educational institutions.

The long-term vision is to develop a connected campus ecosystem where healthcare access, early risk identification, disease monitoring, and emergency response work together.

---

## ⚠️ Project Disclaimer

VIT-Health is an academic prototype developed for educational and demonstration purposes.

- It is not an officially deployed VIT healthcare platform.
- Proposed VTOP integration does not imply official approval or integration.
- AI-generated outputs are not medical diagnoses.
- Clinical decisions must be made by qualified healthcare professionals.
- Demonstration datasets and model outputs should not be treated as validated clinical evidence.

---

<p align="center">

### 🏥 VIT-Health | Building a Smarter, Healthier Campus

**AI • Healthcare • Surveillance • Emergency Response**

Developed at **VIT Bhopal University**

</p>
