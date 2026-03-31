import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PlusCircle, LogOut, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Dashboard = ({ user, handleLogout }) => {
  const [transactions, setTransactions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ text: '', amount: '', category: 'Other' });

  const fetchTransactions = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/transactions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTransactions(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const { text, amount, category } = formData;

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/transactions', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowModal(false);
      setFormData({ text: '', amount: '', category: 'Other' });
      fetchTransactions();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTransaction = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/transactions/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTransactions();
    } catch (err) {
      console.error(err);
    }
  };

  const income = transactions
    .filter(item => item.amount > 0)
    .reduce((acc, item) => (acc += item.amount), 0);

  const expense = transactions
    .filter(item => item.amount < 0)
    .reduce((acc, item) => (acc += Math.abs(item.amount)), 0);

  const balance = income - expense;

  const chartData = transactions.slice(0, 10).reverse().map(t => ({
    name: t.text,
    value: Math.abs(t.amount),
    type: t.amount > 0 ? 'income' : 'expense'
  }));

  return (
    <div className="dashboard-layout">
      <nav className="nav">
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--primary)' }}>Aether Pulse</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <p style={{ color: 'var(--text-muted)' }}>Hello, {user.name}</p>
          <LogOut style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={handleLogout} size={20} />
        </div>
      </nav>

      <div className="stats-grid">
        <div className="stat-card">
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Total Balance</p>
          <h2 style={{ fontSize: '32px', margin: '10px 0' }}>${balance.toFixed(2)}</h2>
          <div style={{ padding: '4px 10px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', display: 'inline-block', fontSize: '12px' }}>
            Current Portfolio
          </div>
        </div>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--income)' }}>
            <TrendingUp size={18} /> <span style={{ fontSize: '14px' }}>Income</span>
          </div>
          <h2 style={{ fontSize: '32px', margin: '10px 0' }}>+${income.toFixed(2)}</h2>
        </div>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--expense)' }}>
            <TrendingDown size={18} /> <span style={{ fontSize: '14px' }}>Expense</span>
          </div>
          <h2 style={{ fontSize: '32px', margin: '10px 0' }}>-${expense.toFixed(2)}</h2>
        </div>
      </div>

      <div className="pulse-card">
        <h3 style={{ marginBottom: '20px' }}>Activity Pulse</h3>
        <div style={{ height: '300px', width: '100%' }}>
          <ResponsiveContainer>
            <BarChart data={chartData}>
              <XAxis dataKey="name" hide />
              <Tooltip 
                contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '10px', color: 'white' }}
                itemStyle={{ color: 'white' }}
              />
              <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.type === 'income' ? 'var(--income)' : 'var(--expense)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="transaction-list">
        <h3 style={{ marginBottom: '16px' }}>Recent Transactions</h3>
        {transactions.map(item => (
          <div key={item._id} className={`transaction-item ${item.amount > 0 ? 'income-border' : 'expense-border'}`}>
            <div>
              <p style={{ fontWeight: '600' }}>{item.text}</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.category} • {new Date(item.createdAt).toLocaleDateString()}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <p style={{ fontWeight: 'bold', color: item.amount > 0 ? 'var(--income)' : 'var(--expense)' }}>
                {item.amount > 0 ? '+' : ''}{item.amount.toFixed(2)}
              </p>
              <button 
                onClick={() => deleteTransaction(item._id)}
                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="floating-btn" onClick={() => setShowModal(true)}>
        <PlusCircle size={32} />
      </div>

      {showModal && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 
        }}>
          <div className="auth-card">
            <h2 style={{ marginBottom: '20px' }}>Add Transaction</h2>
            <form onSubmit={onSubmit}>
              <input
                className="input-field"
                type="text"
                placeholder="Description"
                value={text}
                onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                required
              />
              <input
                className="input-field"
                type="number"
                placeholder="Amount (negative for expense)"
                value={amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
              />
              <select 
                className="input-field"
                value={category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="Salary">Salary</option>
                <option value="Food">Food</option>
                <option value="Rent">Rent</option>
                <option value="Transport">Transport</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Shopping">Shopping</option>
                <option value="Other">Other</option>
              </select>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn-primary">Add</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-primary" style={{ background: '#334155' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
