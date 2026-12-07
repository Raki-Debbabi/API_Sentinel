# API Sentinel

Angular + Node.js (Express) + MongoDB (Mongoose).

## Prerequisites
- Node.js 20+ and npm
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI
- Angular CLI: `npm i -g @angular/cli`

## Backend
```bash
cd backend
npm install
# edit .env (set a strong JWT_SECRET, and MONGODB_URI if not local)
npm run dev
# check: http://localhost:3000/api/health
```

## Frontend (created in the next step)
```bash
ng new frontend --routing --style=scss --standalone
cd frontend && ng add @angular/material
ng serve   # http://localhost:4200
```
