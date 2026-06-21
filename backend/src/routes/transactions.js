const express = require('express');
const router = express.Router();

const Transaction = require('../models/Transaction');

function parseBody(req, res) {
  const { type, amount, description, date } = req.body || {};

  if (!type || !['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'type must be "income" or "expense"' });
  }

  const parsedAmount = typeof amount === 'string' ? Number(amount) : amount;
  if (parsedAmount === undefined || parsedAmount === null || Number.isNaN(parsedAmount) || parsedAmount < 0) {
    return res.status(400).json({ error: 'amount must be a number >= 0' });
  }

  const parsedDate = date ? new Date(date) : undefined;
  if (date && Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ error: 'date must be a valid date' });
  }

  return {
    type,
    amount: parsedAmount,
    description: description ?? '',
    date: parsedDate
  };
}

router.post('/transactions', async (req, res) => {
  try {
    const parsed = parseBody(req, res);
    if (!parsed) return;

    const tx = await Transaction.create(parsed);
    res.status(201).json(tx);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/transactions', async (req, res) => {
  try {
    const transactions = await Transaction.find().sort({ date: -1, createdAt: -1 }).limit(200);
    res.json(transactions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/summary', async (req, res) => {
  try {
    const [incomeAgg] = await Transaction.aggregate([
      { $match: { type: 'income' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const [expenseAgg] = await Transaction.aggregate([
      { $match: { type: 'expense' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalIncome = incomeAgg?.total ?? 0;
    const totalExpense = expenseAgg?.total ?? 0;
    const balance = totalIncome - totalExpense;

    res.json({ totalIncome, totalExpense, balance });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

