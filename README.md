# ApplyPilot

> Put your job applications on autopilot.

A full-stack web app where Claude only needs **one public URL** to fetch everything it needs at runtime — candidate profile, CV JSON, referees, instructions, and the live applied-jobs log.

## Stack

- **Frontend:** React + TypeScript + Vite + Tailwind + React Router + Axios
- **Backend:** Node.js + Express + TypeScript + Prisma + JWT
- **DB:** PostgreSQL on Neon.tech
- **Deploy:** Vercel (frontend) + Railway (backend)

## Local development

```bash
# 1. Install
npm install -g concurrently
cd backend && npm install
cd ../frontend && npm install
cd ..

# 2. Database
cd backend
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
cd ..

# 3. Run both
npm run dev
```

- Backend: http://localhost:3001
- Frontend: http://localhost:5173
- Live context endpoint: http://localhost:3001/api/claude-context
- Login: `admin` / `changeme123`

## The "one URL" Claude prompt

```
Fetch my job application context from
https://YOUR_BACKEND.railway.app/api/claude-context
and begin searching for new KTP jobs to apply for.
```
