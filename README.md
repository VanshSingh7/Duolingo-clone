# DuoClone — Full-Stack Language Learning App

A Duolingo-inspired language learning web application featuring **English → Spanish** and **English → French** courses, interactive exercise types, hybrid client/server grading, streaks, hearts regeneration, XP leaderboards, achievements, dark mode, and browser text-to-speech.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Zustand, TanStack Query v5, NextAuth (Google OAuth), `canvas-confetti` |
| **Backend** | FastAPI, SQLAlchemy 2.0, Pydantic v2 (discriminated unions), `python-jose` (HS256 JWT), `google-auth` |
| **Database** | SQLite (WAL mode + foreign keys enabled) |
| **Deployment** | Vercel (Frontend) + Render (Backend) |

---

## Architecture

- **Hybrid Lesson Validation**: The client grades each exercise immediately in [`frontend/src/lib/grading.ts`](frontend/src/lib/grading.ts) for instant feedback and re-queues wrong answers at the end of the lesson. On completion, the full attempt log is submitted to `POST /lessons/{lesson_id}/complete`, where the FastAPI backend re-grades every submission authoritatively in [`backend/app/services/grading.py`](backend/app/services/grading.py) before awarding XP, updating streaks, deducting hearts, recording `DailyXP`, unlocking achievements, and advancing skill crowns in a single transaction.
- **Polymorphic Exercises**: Exercises use a single `exercises` table with a JSON `payload` column validated by a Pydantic v2 discriminated union (`type`: `multiple_choice`, `translate_bank`, `match_pairs`, `fill_blank`, `type_answer`).
- **Stateless Cross-Origin Auth**: After Guest login or Google OAuth (NextAuth ID token exchanged at `POST /auth/google`), the backend issues a Bearer JWT stored client-side. This avoids cross-domain third-party cookie restrictions between Vercel and Render.
- **Lazy Hearts Regeneration**: Instead of a background cron job, [`refresh_hearts`](backend/app/services/hearts.py) computes elapsed 30-minute intervals from `hearts_updated_at` whenever the user authenticates or interacts with heart-sensitive endpoints.
- **Idempotent Startup Seeding**: On FastAPI startup (`lifespan`), [`run_seed`](backend/app/seed/__init__.py) creates tables and idempotently seeds Spanish & French (2 units × 3 skills × 2 levels × 5 exercises each = 120 exercises), 4 achievements, a `demo_learner` account, and 20 leaderboard users.

---

## Database Schema

```mermaid
erDiagram
    courses ||--o{ units : contains
    units ||--o{ skills : contains
    skills ||--o{ lessons : contains
    lessons ||--o{ exercises : contains

    users }o--|| courses : active_course
    users ||--o{ user_skill_progress : tracks
    skills ||--o{ user_skill_progress : tracks
    users ||--o{ user_lesson_attempts : logs
    lessons ||--o{ user_lesson_attempts : logs
    users ||--o{ daily_xp : earns
    users ||--o{ user_achievements : unlocks
    achievements ||--o{ user_achievements : unlocks

    courses {
        int id PK
        string from_language
        string to_language
        string title
        string flag
    }
    exercises {
        int id PK
        int lesson_id FK
        int position
        string type
        json payload
    }
    users {
        int id PK
        string username UK
        string google_sub UK
        string auth_provider
        int active_course_id FK
        int xp_total
        int gems
        int streak_count
        date streak_last_date
        int hearts
        datetime hearts_updated_at
    }
```

---

## API Overview

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Health check (`{"status": "ok"}`) |
| `POST` | `/auth/guest` | Public | Create a guest learner (or sign into `demo_learner` with `{"demo": true}`) |
| `POST` | `/auth/google` | Public | Verify Google ID token, upsert by `google_sub`, issue JWT |
| `GET` | `/me` | Bearer | Current user stats, lazy-regenerated hearts, active & available courses |
| `POST` | `/me/course` | Bearer | Switch active course (`{"course_id": ...}`) |
| `GET` | `/course/path` | Bearer | Active course units and skills with `locked`/`available`/`done` states and crowns |
| `GET` | `/lessons/{lesson_id}` | Bearer | Ordered lesson exercises with typed payloads |
| `POST` | `/lessons/{lesson_id}/complete` | Bearer | Server-side re-grade and atomic XP, streak, `DailyXP`, heart, skill, and achievement update |
| `GET` | `/leaderboard` | Bearer | 7-day rolling `DailyXP` standings across all learners |
| `GET` | `/profile` | Bearer | Detailed learner statistics and achievement unlock status |
| `POST` | `/hearts/refill` | Bearer | Refill hearts to 5 in exchange for 350 gems |
| `POST` | `/dev/set-date` | Public | Override logical date (`{"date": "YYYY-MM-DD"}` or `null`) for streak testing |

---

## Local Setup

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```

Interactive API docs are available at `http://localhost:8000/docs`.

### 2. Frontend (Next.js)

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000` in your browser. Click **Start as Guest** or **Try Demo Learner** to jump right in.

---

## Deployment (Render + Vercel)

1. **Backend on Render** (configured via [`render.yaml`](render.yaml)):
   - Root directory: `backend`
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Set `JWT_SECRET`, `CORS_ORIGINS` (include your Vercel domain, e.g. `https://your-app.vercel.app`), and optionally `GOOGLE_CLIENT_ID`.
2. **Frontend on Vercel** (configured via [`frontend/vercel.json`](frontend/vercel.json)):
   - Root directory: `frontend`
   - Set `NEXT_PUBLIC_API_URL` to your Render backend URL, plus `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`.
   - In Google Cloud Console, add `https://your-app.vercel.app/api/auth/callback/google` (and `http://localhost:3000/api/auth/callback/google` for local dev) as authorized redirect URIs.

---

## Assumptions & SQLite Tradeoff

- **SQLite on Render**: On Render's free web service tier, the local filesystem is ephemeral and resets on redeploys or restarts. The startup `lifespan` hook automatically recreates and re-seeds the SQLite database so the demo stays functional out of the box, at the cost of non-persistent runtime progress across restarts. Attaching a Render Persistent Disk (e.g. `DATABASE_URL=sqlite:////var/data/app.db`) or switching `DATABASE_URL` to PostgreSQL provides full durability.
- **Audio TTS**: Exercise pronunciation uses the browser Web Speech API (`window.speechSynthesis`). Speaker buttons automatically hide if no matching voice is available or if sound is disabled in Settings.
