# QuizHub — Online Quiz Management System (OQMS)

> **Live App:** [https://oqms.vercel.app](https://oqms.vercel.app)  
> **Live API:** [https://quizhub-oqms-api.onrender.com/api/](https://quizhub-oqms-api.onrender.com/api/)

A full-stack **Online Quiz Management System** built with **Django REST Framework** (JWT authentication) and **React + Vite** (Bootstrap 5, Framer Motion, Lucide Icons, jsPDF).

## Features

- **Role-Based Access Control**: Separate Student and Administrator portals secured via JWT (`SimpleJWT`) with automatic token refresh.
- **Student Portal**:
  - Browse and search available quizzes.
  - View pre-quiz briefings (duration, question count).
  - Distraction-free timed assessment runner with live countdown, question navigator pills, and auto-submission on timeout.
  - Single-attempt lock after completion (with admin-controlled retake permissions).
  - Track attempt history, average score, and best score.
- **Admin Console**:
  - Live platform overview KPIs (quizzes, users, attempts).
  - Full Quiz & Question Bank Builder (create/edit/delete quizzes, questions, and multiple-choice options).
  - User Directory with search, sorting, pagination, and attempt counts.
  - All-Students Analytics & Reports with filtering, retake access toggles, and one-click **PDF export** (`jsPDF`).

## Tech Stack

- **Backend**: Python, Django 5+, Django REST Framework, `djangorestframework-simplejwt`, `django-cors-headers`, WhiteNoise, Gunicorn, SQLite / PostgreSQL
- **Frontend**: React 19, Vite 7, React Router 7, Axios, Bootstrap 5, Framer Motion, Lucide React, React Toastify, jsPDF

## Getting Started (Local)

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The API will run at `http://127.0.0.1:8000/api/`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app will run at `http://localhost:5173/`.

## Live Deployment (Free Hosting)

1. **Deploy Backend on [Render](https://render.com)**:
   - Connect your GitHub repo (`Yuva2304/OQMS`) using the included `render.yaml` Blueprint (or create a Web Service with Root Directory `backend`).
   - Copy your live backend URL (e.g., `https://quizhub-oqms-api.onrender.com`).
2. **Deploy Frontend on [Vercel](https://vercel.com)**:
   - Import `Yuva2304/OQMS` and set **Root Directory** to `frontend`.
   - Add Environment Variable: `VITE_API_URL` = `https://quizhub-oqms-api.onrender.com/api/` (include the trailing `/api/`).
   - Deploy and paste your live Vercel URL into the **Live Demo** link at the top of this README!
