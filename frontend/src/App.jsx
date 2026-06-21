import React, { useEffect, useMemo, useState } from 'react';

const API_BASE = 'http://localhost:5000/api';

function formatMoney(n) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n);
}

export default function App() {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');

  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const balanceClass = useMemo(() => (summary.balance >= 0 ? 'pos' : 'neg'), [summary.balance]);

  async function refresh() {
    setLoading(true);
    setError('');
    try {
      const [sRes, tRes] = await Promise.all([
        fetch(`${API_BASE}/summary`),
        fetch(`${API_BASE}/transactions`)
      ]);
      if (!sRes.ok) throw new Error('Failed to load summary');
      if (!tRes.ok) throw new Error('Failed to load transactions');

      const s = await sRes.json();
      const t = await tRes.json();

      setSummary(s);
      setTransactions(t);
    } catch (e) {
      setError(e.message || 'Error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');

    const payload = {
      type,
      amount,
      description,
      ...(date ? { date } : {})
    };

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to add transaction');
      }

      setAmount('');
      setDescription('');
      setDate('');
      await refresh();
    } catch (e) {
      setError(e.message || 'Error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <header className="header">
        <h1>Expense Tracker</h1>
        <p className="subtitle">Add transactions and see balance update instantly.</p>
      </header>

      <section className="grid">
        <div className="card">
          <h2>Summary</h2>
          <div className="summary">
            <div className="metric">
              <div className="label">Income</div>
              <div className="value">{formatMoney(summary.totalIncome)}</div>
            </div>
            <div className="metric">
              <div className="label">Expenses</div>
              <div className="value">{formatMoney(summary.totalExpense)}</div>
            </div>
            <div className={`metric balance ${balanceClass}`}>
              <div className="label">Balance</div>
              <div className="value">{formatMoney(summary.balance)}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <h2>Add Transaction</h2>
          <form className="form" onSubmit={onSubmit}>
            <label>
              Type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </label>

            <label>
              Amount
              <input
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 25.50"
                required
              />
            </label>

            <label>
              Description
              <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Salary" />
            </label>

            <label>
              Date
              <input value={date} onChange={(e) => setDate(e.target.value)} type="date" />
            </label>

            <button className="btn" type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Add'}
            </button>

            {error ? <div className="error">{error}</div> : null}
          </form>
        </div>
      </section>

      <section className="card history">
        <div className="history-head">
          <h2>Transaction History</h2>
          <div className="hint">Most recent first</div>
        </div>

        {loading && transactions.length === 0 ? (
          <div className="muted">Loading...</div>
        ) : transactions.length === 0 ? (
          <div className="muted">No transactions yet.</div>
        ) : (
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Date</th>
                  <th className="right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const isIncome = tx.type === 'income';
                  const cls = isIncome ? 'pos' : 'neg';
                  return (
                    <tr key={tx._id}>
                      <td className={`type ${cls}`}>{tx.type}</td>
                      <td>{tx.description || '-'}</td>
                      <td>{new Date(tx.date).toLocaleDateString()}</td>
                      <td className={`right amount ${cls}`}>{isIncome ? '+' : '-'}{formatMoney(tx.amount)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="footer">
        <span>Stored in MongoDB</span>
      </footer>
    </div>
  );
}

