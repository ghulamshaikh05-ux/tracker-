# Expense Tracker

A simple expense tracker application:
- Add **income** and **expense** transactions
- Dynamic total balance + summary
- Transaction history
- Stored in **MongoDB**
- Responsive dashboard UI

## Project structure
- `backend/` - Express API + MongoDB
- `frontend/` - Responsive UI (HTML/CSS/JS)

## Prerequisites
- Node.js (LTS recommended)
- MongoDB running locally

## Setup
### 1) Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
Backend runs on: `http://localhost:5000`

### 2) Frontend
```bash
cd ../frontend
npm install
npm run dev
```
Frontend runs on: `http://localhost:5173`

## API endpoints
- `POST /api/transactions` - add income/expense
- `GET /api/transactions` - transaction history
- `GET /api/summary` - totals + balance

