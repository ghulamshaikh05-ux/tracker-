const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || '*'
}));
app.use(express.json());
app.use(morgan('dev'));

const transactionsRoutes = require('./routes/transactions');

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api', transactionsRoutes);

const port = process.env.PORT || 5000;

async function start() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not set');
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDB connected');

  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});

