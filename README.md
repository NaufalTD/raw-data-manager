# Raw Data Manager

## Description
A full-stack application for managing raw data, built with Python FastAPI and Next.js.

## Structure
- `backend/`: FastAPI application
- `frontend/`: Next.js application

## Setup
1. Backend:
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

2. Frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. Docker:
   ```bash
   docker-compose up --build
   ```
