# EduBMI — IELTS Mock Test Platform

Full-stack web app: Django REST API + React/Vite frontend.

## Tech Stack
- **Backend:** Django 5, DRF, SimpleJWT, PostgreSQL (prod) / SQLite (dev)
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router v7
- **Deploy:** Railway (backend) + Vercel (frontend)

---

## Local Development

### Requirements
- Python 3.11+
- Node.js 18+

### Quick Start
```bash
# Root da start.bat ni ishga tushiring (Windows)
start.bat
```

Yoki qo'lda:
```bash
# Backend
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 8001

# Frontend (yangi terminal)
cd frontend
npm install
npm run dev
```

### Demo accounts
| Role | Login | Password |
|------|-------|----------|
| Teacher | `teacher_demo` | `demo12345` |
| Student | `student_demo` | `demo12345` |

---

## Deployment

### Backend → Railway
1. [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub**
2. Root directory: `backend`
3. **Add PostgreSQL** plugin
4. Environment Variables:
   ```
   SECRET_KEY=<generate a strong key>
   DEBUG=False
   ALLOWED_HOSTS=your-app.up.railway.app
   DATABASE_URL=<auto-filled by Railway PostgreSQL plugin>
   CORS_ALLOWED_ORIGINS=https://your-app.vercel.app
   ```

### Frontend → Vercel
1. [vercel.com](https://vercel.com) → **New Project** → Import from GitHub
2. Root directory: `frontend`
3. Environment Variable:
   ```
   VITE_API_URL=https://your-app.up.railway.app/api
   ```

---

## Project Structure
```
Edu/
├── backend/          # Django project
│   ├── config/       # settings, urls, wsgi
│   ├── users/        # Custom user model + auth
│   ├── courses/      # Course & Lesson models
│   ├── materials/    # Lesson materials
│   ├── mocktests/    # Mock tests, questions, answers
│   ├── results/      # Test attempts & student answers
│   ├── prediction/   # CEFR level & IELTS band prediction
│   ├── Procfile      # Railway start command
│   └── requirements.txt
├── frontend/         # React + Vite app
│   ├── src/
│   ├── vercel.json   # Vercel SPA routing
│   └── package.json
└── start.bat         # Local dev quick-start
```
