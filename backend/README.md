# Backend (Express + MongoDB)

## Setup
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Environment:
- `MONGODB_URI` defaults to `mongodb://localhost:27017/expense_tracker`
- `PORT` defaults to `5000`

## Endpoints
- `POST /api/transactions`
- `GET /api/transactions`
- `GET /api/summary`

