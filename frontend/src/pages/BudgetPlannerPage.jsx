import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  Download,
  Edit3,
  Plus,
  Printer,
  Trash2,
  TrendingDown,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const EXPENSE_CATEGORIES = ['Transportation', 'Food', 'Hotel', 'Activity', 'Other'];

export default function BudgetPlannerPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [plannedBudget, setPlannedBudget] = useState(2400);
  const [breakdown, setBreakdown] = useState({
    transportation: 650,
    hotel: 850,
    food: 420,
    activity: 310,
    other: 170,
  });

  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filterCategory, setFilterCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [expenseForm, setExpenseForm] = useState({
    title: '',
    category: 'Food',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'Card',
    notes: '',
  });

  const fetchAll = async (tripIdOverride = selectedTripId, catOverride = filterCategory, budgetOverride = plannedBudget) => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [tripsRes, expRes] = await Promise.all([
        api.getMyTrips(),
        api.getExpenses({
          tripPlanId: tripIdOverride || undefined,
          category: catOverride,
          plannedBudget: !tripIdOverride ? budgetOverride : undefined,
        }),
      ]);
      const tripList = tripsRes.data.tripPlans || [];
      setTrips(tripList);
      setExpenses(expRes.data.expenses || []);
      setSummary(expRes.data.summary || null);

      const activeTrip = tripList.find((t) => t._id === (tripIdOverride || expRes.data.summary?.linkedTripId));
      if (activeTrip) {
        if (!tripIdOverride) setSelectedTripId(activeTrip._id);
        setPlannedBudget(activeTrip.totalBudget);
        if (activeTrip.budgetBreakdown) {
          setBreakdown({
            transportation: activeTrip.budgetBreakdown.transportation || 0,
            hotel: activeTrip.budgetBreakdown.hotel || 0,
            food: activeTrip.budgetBreakdown.food || 0,
            activity: activeTrip.budgetBreakdown.activity || 0,
            other: activeTrip.budgetBreakdown.other || 0,
          });
        }
      }
    } catch (_err) {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [user]);

  const handleSaveBudgetAllocation = async (e) => {
    e.preventDefault();
    const total =
      Number(breakdown.transportation) +
      Number(breakdown.hotel) +
      Number(breakdown.food) +
      Number(breakdown.activity) +
      Number(breakdown.other);
    setPlannedBudget(total);

    if (selectedTripId) {
      await api.updateTrip(selectedTripId, {
        totalBudget: total,
        budgetBreakdown: {
          transportation: Number(breakdown.transportation),
          hotel: Number(breakdown.hotel),
          food: Number(breakdown.food),
          activity: Number(breakdown.activity),
          other: Number(breakdown.other),
        },
      });
      setFeedback('Budget breakdown saved and synced with your trip plan!');
      await fetchAll(selectedTripId, filterCategory, total);
    } else {
      await fetchAll('', filterCategory, total);
      setFeedback('Custom budget limits updated!');
    }
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...expenseForm,
      amount: Number(expenseForm.amount),
      tripPlan: selectedTripId || undefined,
      tripName: trips.find((t) => t._id === selectedTripId)?.title || 'Active Trip Budget',
    };

    if (editingId) {
      await api.updateExpense(editingId, payload);
      setFeedback('Expense updated successfully.');
      setEditingId(null);
    } else {
      await api.createExpense(payload);
      setFeedback('Daily expense recorded!');
    }

    setExpenseForm({
      title: '',
      category: 'Food',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'Card',
      notes: '',
    });
    await fetchAll(selectedTripId, filterCategory, plannedBudget);
  };

  const handleEditClick = (item) => {
    setEditingId(item._id);
    setExpenseForm({
      title: item.title,
      category: item.category,
      amount: item.amount,
      date: new Date(item.date).toISOString().split('T')[0],
      paymentMethod: item.paymentMethod || 'Card',
      notes: item.notes || '',
    });
  };

  const handleDeleteExpense = async (id) => {
    await api.deleteExpense(id);
    setFeedback('Expense removed.');
    await fetchAll(selectedTripId, filterCategory, plannedBudget);
  };

  const exportCsvReport = () => {
    const header = 'Date,Title,Category,Payment Method,Amount (USD),Notes\n';
    const rows = expenses
      .map(
        (e) =>
          `${new Date(e.date).toISOString().split('T')[0]},"${e.title.replace(/"/g, '""')}",${e.category},${e.paymentMethod},${e.amount},"${(e.notes || '').replace(/"/g, '""')}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'TripNext-Expense-Report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!user) {
    return (
      <div className="container section-block">
        <div className="surface-card" style={{ maxWidth: '640px', marginInline: 'auto', textAlign: 'center', padding: '2.5rem' }}>
          <Wallet size={40} color="var(--brand-ocean)" style={{ marginInline: 'auto' }} aria-hidden="true" />
          <h1 style={{ marginTop: '0.85rem', fontSize: '1.75rem' }}>Smart Budget & Expense Planner</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Sign in with your account (or try the 1-click Demo Traveller on the Login page) to allocate budgets across Transport, Food, Hotel & Activities, track daily expenses, and receive real-time budget warning alerts.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '1.25rem' }}>
            <Link to="/login" className="btn-pill btn-primary">Sign In / Use Demo Account</Link>
            <Link to="/register" className="btn-pill btn-outline">Create Free Account</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container section-block">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="tag-pill" style={{ marginBottom: '0.4rem' }}>
            <Wallet size={13} aria-hidden="true" />
            Smart Budget & Travel Expense Tracker
          </span>
          <h1 style={{ fontSize: '2rem', color: 'var(--brand-navy)' }}>Budget & Expense Planner</h1>
          <p className="section-sub">
            Compare estimated vs. actual trip spending, log daily expenses, review date-wise history, and export expense reports.
          </p>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn-pill btn-outline" onClick={exportCsvReport}>
            <Download size={15} aria-hidden="true" />
            <span>Export CSV Report</span>
          </button>
          <button type="button" className="btn-pill btn-dark" onClick={() => window.print()}>
            <Printer size={15} aria-hidden="true" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="alert-banner success no-print">{feedback}</div>
      )}

      {/* Budget Warning Notifications */}
      {(summary?.warnings || []).map((warn, idx) => (
        <div key={idx} className={`alert-banner ${warn.level}`} role="alert">
          <AlertTriangle size={19} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
          <div>
            <strong>{warn.scope} Alert:</strong> {warn.message}
          </div>
        </div>
      ))}

      {/* KPI Summary Cards */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="surface-card">
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Total Planned Budget</div>
          <strong style={{ fontSize: '1.65rem', color: 'var(--brand-navy)' }}>
            ${Number(summary?.totalBudget || plannedBudget).toLocaleString()}
          </strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            {summary?.linkedTripTitle || 'General Budget'}
          </div>
        </div>

        <div className="surface-card">
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Total Actual Spending</div>
          <strong style={{ fontSize: '1.65rem', color: 'var(--brand-coral)' }}>
            ${Number(summary?.totalSpent || 0).toLocaleString()}
          </strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            {expenses.length} recorded expense entries
          </div>
        </div>

        <div className="surface-card">
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Remaining Balance</div>
          <strong
            style={{
              fontSize: '1.65rem',
              color: (summary?.remainingBalance ?? 0) < 0 ? '#c92a2a' : '#146c43',
            }}
          >
            ${Number(summary?.remainingBalance ?? plannedBudget).toLocaleString()}
          </strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            {(summary?.remainingBalance ?? 0) < 0 ? 'Over budget limit' : 'Available to spend'}
          </div>
        </div>

        <div className="surface-card">
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Budget Utilization</div>
          <strong style={{ fontSize: '1.65rem', color: 'var(--brand-ocean)' }}>
            {summary?.percentUsed ?? 0}%
          </strong>
          <div className="progress-track" style={{ marginTop: '0.55rem' }}>
            <div
              className={`progress-fill ${
                (summary?.percentUsed || 0) >= 100 ? 'over' : (summary?.percentUsed || 0) >= 80 ? 'warn' : ''
              }`}
              style={{ width: `${Math.min(100, summary?.percentUsed || 0)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Budget Breakdown Editor + Estimated vs Actual Bars */}
      <div className="grid-2" style={{ marginBottom: '1.75rem' }}>
        <form className="surface-card no-print" onSubmit={handleSaveBudgetAllocation}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <h2 style={{ fontSize: '1.15rem' }}>Budget Category Allocation</h2>
            {trips.length > 0 && (
              <select
                aria-label="Select Trip Plan"
                className="sort-select"
                value={selectedTripId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedTripId(nextId);
                  fetchAll(nextId, filterCategory, plannedBudget);
                }}
              >
                <option value="">General Budget</option>
                {trips.map((t) => (
                  <option key={t._id} value={t._id}>{t.title}</option>
                ))}
              </select>
            )}
          </div>

          <div className="grid-2">
            {EXPENSE_CATEGORIES.map((cat) => {
              const key = cat.toLowerCase();
              return (
                <div key={cat} className="form-field">
                  <label htmlFor={`alloc-${key}`}>{cat} Budget ($)</label>
                  <input
                    id={`alloc-${key}`}
                    type="number"
                    min="0"
                    className="form-input"
                    value={breakdown[key] ?? 0}
                    onChange={(e) =>
                      setBreakdown((prev) => ({ ...prev, [key]: Number(e.target.value) || 0 }))
                    }
                  />
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.35rem' }}>
            <span style={{ fontWeight: 700, color: 'var(--brand-navy)' }}>
              Total Allocated: $
              {(
                Number(breakdown.transportation) +
                Number(breakdown.hotel) +
                Number(breakdown.food) +
                Number(breakdown.activity) +
                Number(breakdown.other)
              ).toLocaleString()}
            </span>
            <button type="submit" className="btn-pill btn-primary">
              Update Budget Plan
            </button>
          </div>
        </form>

        <div className="surface-card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <TrendingDown size={18} color="var(--brand-ocean)" aria-hidden="true" />
            Estimated vs. Actual Category Comparison
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {(summary?.categoryComparison || []).map((row) => (
              <div key={row.category}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.25rem' }}>
                  <strong>{row.category}</strong>
                  <span>
                    ${row.actual.toLocaleString()} / ${row.planned.toLocaleString()} ({row.percentUsed}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill ${
                      row.percentUsed >= 100 ? 'over' : row.percentUsed >= 85 ? 'warn' : ''
                    }`}
                    style={{ width: `${Math.min(100, row.percentUsed)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Daily Expense + Date-wise History */}
      <div className="grid-2" style={{ marginBottom: '1.75rem' }}>
        <form className="surface-card no-print" onSubmit={handleExpenseSubmit}>
          <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>
            {editingId ? 'Edit Travel Expense' : 'Add Daily Travel Expense'}
          </h2>
          <div className="grid-2">
            <div className="form-field">
              <label htmlFor="exp-title">Expense Description</label>
              <input
                id="exp-title"
                className="form-input"
                required
                placeholder="e.g., Museum Tickets, Street Lunch"
                value={expenseForm.title}
                onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="exp-cat">Category</label>
              <select
                id="exp-cat"
                className="form-select"
                value={expenseForm.category}
                onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="exp-amt">Amount ($ USD)</label>
              <input
                id="exp-amt"
                type="number"
                min="0"
                step="0.01"
                className="form-input"
                required
                value={expenseForm.amount}
                onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="exp-date">Date</label>
              <input
                id="exp-date"
                type="date"
                className="form-input"
                required
                value={expenseForm.date}
                onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-field">
              <label htmlFor="exp-method">Payment Method</label>
              <select
                id="exp-method"
                className="form-select"
                value={expenseForm.paymentMethod}
                onChange={(e) => setExpenseForm({ ...expenseForm, paymentMethod: e.target.value })}
              >
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
                <option value="Digital Wallet">Digital Wallet</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="exp-notes">Notes (optional)</label>
              <input
                id="exp-notes"
                className="form-input"
                placeholder="Receipt or location note"
                value={expenseForm.notes}
                onChange={(e) => setExpenseForm({ ...expenseForm, notes: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button type="submit" className="btn-pill btn-primary">
              <Plus size={15} aria-hidden="true" />
              <span>{editingId ? 'Save Changes' : 'Record Expense'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                className="btn-pill btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setExpenseForm({
                    title: '',
                    category: 'Food',
                    amount: '',
                    date: new Date().toISOString().split('T')[0],
                    paymentMethod: 'Card',
                    notes: '',
                  });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Daily Expense Summary */}
        <div className="surface-card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Calendar size={18} color="var(--brand-coral)" aria-hidden="true" />
            Date-Wise Daily Expense Summary
          </h2>
          {(summary?.dailyHistory || []).length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No daily expenses logged yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '300px', overflowY: 'auto' }}>
              {summary.dailyHistory.map((day) => (
                <div
                  key={day.date}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '10px',
                    background: 'var(--bg-muted)',
                  }}
                >
                  <div>
                    <strong>{day.date}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {day.count} expense item{day.count > 1 ? 's' : ''}
                    </div>
                  </div>
                  <strong style={{ color: 'var(--brand-ocean)', fontSize: '1.02rem' }}>
                    ${Number(day.total).toLocaleString()}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Expense History Table */}
      <div className="surface-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.9rem' }}>
          <h2 style={{ fontSize: '1.15rem' }}>Detailed Expense History</h2>
          <div className="category-chips-group no-print">
            {['All', ...EXPENSE_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`category-chip ${filterCategory === cat ? 'is-active' : ''}`}
                onClick={() => {
                  setFilterCategory(cat);
                  fetchAll(selectedTripId, cat, plannedBudget);
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrapper" tabIndex={0} role="region" aria-labelledby="expense-table-caption">
          <table className="data-table responsive-stack-table">
            <caption id="expense-table-caption" className="visually-hidden">
              Travel expense history with date, category, amount, and actions
            </caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Description</th>
                <th scope="col">Category</th>
                <th scope="col">Payment</th>
                <th scope="col">Amount</th>
                <th scope="col" className="no-print">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6}>Loading expense history...</td></tr>
              ) : expenses.length === 0 ? (
                <tr><td colSpan={6}>No expenses recorded for this filter.</td></tr>
              ) : (
                expenses.map((exp) => (
                  <tr key={exp._id}>
                    <td data-label="Date">{new Date(exp.date).toISOString().split('T')[0]}</td>
                    <td data-label="Description">
                      <strong>{exp.title}</strong>
                      {exp.notes && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{exp.notes}</div>}
                    </td>
                    <td data-label="Category"><span className="tag-pill">{exp.category}</span></td>
                    <td data-label="Payment">{exp.paymentMethod}</td>
                    <td data-label="Amount"><strong>${Number(exp.amount).toLocaleString()}</strong></td>
                    <td data-label="Actions" className="no-print">
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="btn-pill btn-outline"
                          style={{ padding: '0.3rem 0.6rem' }}
                          aria-label={`Edit ${exp.title}`}
                          onClick={() => handleEditClick(exp)}
                        >
                          <Edit3 size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn-pill btn-exit"
                          style={{ padding: '0.3rem 0.6rem' }}
                          aria-label={`Delete ${exp.title}`}
                          onClick={() => handleDeleteExpense(exp._id)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
