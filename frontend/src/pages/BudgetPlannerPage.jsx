import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BedDouble,
  Calculator,
  Calendar,
  Car,
  CheckCircle2,
  Download,
  Edit3,
  Lightbulb,
  Plane,
  Plus,
  Printer,
  Sparkles,
  Star,
  Trash2,
  TrendingDown,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const EXPENSE_CATEGORIES = ['Transportation', 'Food', 'Hotel', 'Activity', 'Other'];
const USD_TO_INR = 84;

const FALLBACK_DESTINATIONS = [
  { name: 'Bali', country: 'Indonesia', averageDailyBudget: 95, imageUrl: '/images/dest-bali.jpg' },
  { name: 'Paris', country: 'France', averageDailyBudget: 210, imageUrl: '/images/dest-paris.jpg' },
  { name: 'Santorini', country: 'Greece', averageDailyBudget: 230, imageUrl: '/images/dest-santorini.jpg' },
  { name: 'Tokyo', country: 'Japan', averageDailyBudget: 175, imageUrl: '/images/dest-tokyo.jpg' },
  { name: 'New York', country: 'USA', averageDailyBudget: 240, imageUrl: '/images/dest-newyork.jpg' },
  { name: 'Interlaken', country: 'Switzerland', averageDailyBudget: 260, imageUrl: '/images/dest-swissalps.jpg' },
  { name: 'Kyoto', country: 'Japan', averageDailyBudget: 155, imageUrl: '/images/dest-kyoto.jpg' },
];

const STYLE_CONFIG = {
  Budget: { multiplier: 0.72, weights: { hotel: 0.32, food: 0.28, transport: 0.2, activity: 0.14, other: 0.06 } },
  Comfort: { multiplier: 1.0, weights: { hotel: 0.38, food: 0.26, transport: 0.17, activity: 0.13, other: 0.06 } },
  Luxury: { multiplier: 1.65, weights: { hotel: 0.45, food: 0.23, transport: 0.14, activity: 0.12, other: 0.06 } },
  'Family-Friendly': { multiplier: 1.08, weights: { hotel: 0.39, food: 0.25, transport: 0.16, activity: 0.14, other: 0.06 } },
  'Senior-Friendly': { multiplier: 1.12, weights: { hotel: 0.4, food: 0.24, transport: 0.19, activity: 0.11, other: 0.06 } },
};

const PRO_TIPS = [
  'Book flights and hotels 4–6 weeks in advance to save up to 15% on your total trip budget!',
  'Mix iconic landmarks with free hidden local gems from TripNext Travel Guides to cut activity spending.',
  'Traveling in shoulder months (Spring/Autumn) lowers stay prices by 20–30% while keeping pleasant weather.',
  'Use multi-day metro or regional rail passes instead of point-to-point taxis to keep transport costs predictable.',
];

function formatMoney(usdAmount, currency) {
  if (currency === 'INR') {
    const inr = Math.round(usdAmount * USD_TO_INR);
    return `₹${inr.toLocaleString('en-IN')}`;
  }
  return `$${Math.round(usdAmount).toLocaleString('en-US')}`;
}

function formatCompact(usdAmount, currency) {
  if (currency === 'INR') {
    const inr = Math.round(usdAmount * USD_TO_INR);
    return inr >= 1000 ? `₹${Math.round(inr / 1000)}K` : `₹${inr}`;
  }
  return usdAmount >= 1000 ? `$${(usdAmount / 1000).toFixed(1)}K` : `$${Math.round(usdAmount)}`;
}

export default function BudgetPlannerPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'expenses' ? 'expenses' : 'calculator';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [currency, setCurrency] = useState('INR');
  const [destinations, setDestinations] = useState(FALLBACK_DESTINATIONS);

  // Smart Estimator State (matching uploaded photo)
  const [calcInput, setCalcInput] = useState({
    destinationName: 'Bali',
    days: 7,
    travellers: 2,
    travelStyle: 'Comfort',
  });
  const [tipIndex, setTipIndex] = useState(0);
  const [calcFeedback, setCalcFeedback] = useState('');

  // Linked MongoDB Trip & Expense Tracker State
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

  useEffect(() => {
    api
      .getDestinations()
      .then((res) => {
        const list = res.data.destinations || [];
        if (list.length > 0) setDestinations(list);
      })
      .catch(() => {});
  }, []);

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

  const selectedDestObj = useMemo(
    () => destinations.find((d) => d.name === calcInput.destinationName) || destinations[0] || FALLBACK_DESTINATIONS[0],
    [destinations, calcInput.destinationName]
  );

  // Dynamic Smart Budget Estimation (USD base, rendered cleanly in INR or USD)
  const estimate = useMemo(() => {
    const style = STYLE_CONFIG[calcInput.travelStyle] || STYLE_CONFIG.Comfort;
    const baseDaily = Number(selectedDestObj?.averageDailyBudget || 95);
    // Shared accommodation efficiency for multiple travellers
    const groupFactor = calcInput.travellers === 1 ? 0.65 : 0.65 + (calcInput.travellers - 1) * 0.28;
    const rawUsd = Math.round((baseDaily * calcInput.days * groupFactor * style.multiplier) / 10) * 10;

    const w = style.weights;
    const hotel = Math.round(rawUsd * w.hotel);
    const food = Math.round(rawUsd * w.food);
    const transport = Math.round(rawUsd * w.transport);
    const activity = Math.round(rawUsd * w.activity);
    const other = Math.max(10, rawUsd - (hotel + food + transport + activity));

    const segments = [
      { key: 'hotel', label: 'Accommodation', pct: Math.round(w.hotel * 100), usd: hotel, color: '#5b8def' },
      { key: 'food', label: 'Food & Dining', pct: Math.round(w.food * 100), usd: food, color: '#f59e0b' },
      { key: 'transport', label: 'Transport', pct: Math.round(w.transport * 100), usd: transport, color: '#34a877' },
      { key: 'activity', label: 'Activities & Tours', pct: Math.round(w.activity * 100), usd: activity, color: '#8b5cf6' },
      { key: 'other', label: 'Others', pct: Math.round(w.other * 100), usd: other, color: '#38bdf8' },
    ];

    const earlySavingsUsd = Math.round(rawUsd * 0.15);

    return {
      totalUsd: rawUsd,
      earlySavingsUsd,
      hotel,
      food,
      transport,
      activity,
      other,
      segments,
    };
  }, [calcInput, selectedDestObj]);

  const handleCalculateSubmit = (e) => {
    e.preventDefault();
    setCalcFeedback(
      `Estimated ${formatMoney(estimate.totalUsd, currency)} for ${calcInput.days} days in ${selectedDestObj.name}, ${selectedDestObj.country} (${calcInput.travellers} ${
        calcInput.travellers === 1 ? 'person' : 'people'
      }, ${calcInput.travelStyle} style).`
    );
  };

  const handleApplyEstimateToTracker = async () => {
    const newBreakdown = {
      transportation: estimate.transport,
      hotel: estimate.hotel,
      food: estimate.food,
      activity: estimate.activity,
      other: estimate.other,
    };
    setBreakdown(newBreakdown);
    setPlannedBudget(estimate.totalUsd);

    if (user && selectedTripId) {
      await api.updateTrip(selectedTripId, {
        totalBudget: estimate.totalUsd,
        budgetBreakdown: newBreakdown,
      });
      await fetchAll(selectedTripId, filterCategory, estimate.totalUsd);
      setFeedback(`Applied ${selectedDestObj.name} budget estimate to your active trip tracker!`);
    } else {
      setFeedback(`Budget estimate loaded into tracker! Log in to save and track daily expenses.`);
    }
    setActiveTab('expenses');
  };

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

  // SVG Donut Calculations
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;

  return (
    <div className="container section-block">
      {/* Scenic Budget Planner Header Banner matching uploaded design */}
      <section className="budget-hero-banner no-print" aria-label="Budget Planner Header">
        <div>
          <div className="budget-banner-eyebrow">Budget Planner</div>
          <h1 className="budget-banner-title">Plan Your Trip Budget with Ease ✨</h1>
          <p className="budget-banner-sub">
            Get a smart estimate, explore category insights, and manage your daily travel expenses effortlessly!
          </p>
        </div>
        <div className="budget-banner-tagline">
          Travel More,
          <br />
          Spend Smart ♡
        </div>
      </section>

      {/* Top Controls: Tab Switcher + Currency Switcher */}
      <div
        className="no-print"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.25rem',
        }}
      >
        <div className="tablist" role="tablist" aria-label="Budget Planner Sections" style={{ marginBottom: 0 }}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'calculator'}
            className="tab-btn"
            onClick={() => setActiveTab('calculator')}
          >
            Smart Budget Calculator
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'expenses'}
            className="tab-btn"
            onClick={() => setActiveTab('expenses')}
          >
            Travel Expenses & Alerts {user ? `(${expenses.length})` : ''}
          </button>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Currency:</span>
          <button
            type="button"
            className={`category-chip ${currency === 'INR' ? 'is-active' : ''}`}
            onClick={() => setCurrency('INR')}
          >
            ₹ INR
          </button>
          <button
            type="button"
            className={`category-chip ${currency === 'USD' ? 'is-active' : ''}`}
            onClick={() => setCurrency('USD')}
          >
            $ USD
          </button>
        </div>
      </div>

      {feedback && (
        <div className="alert-banner success no-print" role="status">
          <CheckCircle2 size={17} aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {/* ==================== TAB 1: SMART BUDGET CALCULATOR (MATCHES PHOTO) ==================== */}
      {activeTab === 'calculator' && (
        <div className="budget-dashboard-grid">
          {/* Left Column: Plan Your Budget + Budget Insights */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', minWidth: 0 }}>
            <form className="surface-card" onSubmit={handleCalculateSubmit}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
                <span className="budget-tile-icon" style={{ background: '#e3ece6', color: '#243f34' }}>
                  <Calculator size={19} aria-hidden="true" />
                </span>
                <div>
                  <h2 style={{ fontSize: '1.25rem', color: 'var(--brand-navy)' }}>Plan Your Budget</h2>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    Tell us about your trip and let&apos;s plan your expenses!
                  </p>
                </div>
              </div>

              <div className="grid-2" style={{ marginTop: '1.1rem' }}>
                <div className="budget-input-tile">
                  <img
                    src={selectedDestObj.imageUrl}
                    alt={selectedDestObj.name}
                    className="budget-dest-thumb"
                  />
                  <div className="budget-tile-field">
                    <label htmlFor="calc-dest">Destination</label>
                    <select
                      id="calc-dest"
                      value={calcInput.destinationName}
                      onChange={(e) => setCalcInput({ ...calcInput, destinationName: e.target.value })}
                    >
                      {destinations.map((d) => (
                        <option key={d.name} value={d.name}>
                          {d.name}, {d.country}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="budget-input-tile">
                  <span className="budget-tile-icon">
                    <Calendar size={18} aria-hidden="true" />
                  </span>
                  <div className="budget-tile-field">
                    <label htmlFor="calc-days">Trip Duration</label>
                    <select
                      id="calc-days"
                      value={calcInput.days}
                      onChange={(e) => setCalcInput({ ...calcInput, days: Number(e.target.value) })}
                    >
                      {[3, 5, 7, 10, 14].map((d) => (
                        <option key={d} value={d}>
                          {d} Days
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="budget-input-tile">
                  <span className="budget-tile-icon">
                    <Users size={18} aria-hidden="true" />
                  </span>
                  <div className="budget-tile-field">
                    <label htmlFor="calc-travellers">Travellers</label>
                    <select
                      id="calc-travellers"
                      value={calcInput.travellers}
                      onChange={(e) => setCalcInput({ ...calcInput, travellers: Number(e.target.value) })}
                    >
                      <option value={1}>1 Person</option>
                      <option value={2}>2 People</option>
                      <option value={3}>3 People</option>
                      <option value={4}>4 People</option>
                      <option value={6}>6 Group / Family</option>
                    </select>
                  </div>
                </div>

                <div className="budget-input-tile">
                  <span className="budget-tile-icon">
                    <BedDouble size={18} aria-hidden="true" />
                  </span>
                  <div className="budget-tile-field">
                    <label htmlFor="calc-style">Travel Style</label>
                    <select
                      id="calc-style"
                      value={calcInput.travelStyle}
                      onChange={(e) => setCalcInput({ ...calcInput, travelStyle: e.target.value })}
                    >
                      {Object.keys(STYLE_CONFIG).map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="btn-pill btn-forest"
                style={{ width: '100%', padding: '0.82rem 1.25rem', marginTop: '1.15rem', fontSize: '0.98rem' }}
              >
                <Sparkles size={17} aria-hidden="true" />
                <span>Calculate My Budget</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>

              {calcFeedback && (
                <p style={{ margin: '0.75rem 0 0', fontSize: '0.86rem', color: '#1b5e3b', fontWeight: 600 }}>
                  {calcFeedback}
                </p>
              )}
            </form>

            {/* Budget Insights Card (4 colorful mini cards) */}
            <div className="surface-card" style={{ background: '#f7faf6' }}>
              <h2 style={{ fontSize: '1.12rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Lightbulb size={18} color="#d98218" aria-hidden="true" />
                <span>Budget Insights</span>
              </h2>

              <div className="insights-4grid">
                <div className="insight-mini-card" style={{ background: '#e9f2fe' }}>
                  <span className="budget-tile-icon" style={{ background: '#d7e7fd', color: '#2b6cb0' }}>
                    <Plane size={18} aria-hidden="true" />
                  </span>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Save up to</div>
                  <strong style={{ fontSize: '0.98rem', color: 'var(--brand-navy)' }}>
                    {formatMoney(estimate.earlySavingsUsd, currency)}
                  </strong>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>with early booking</div>
                </div>

                <div className="insight-mini-card" style={{ background: '#fff1e4' }}>
                  <span className="budget-tile-icon" style={{ background: '#fde0c6', color: '#c05621' }}>
                    <Utensils size={18} aria-hidden="true" />
                  </span>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Food Cost</div>
                  <strong style={{ fontSize: '0.94rem', color: 'var(--brand-navy)' }}>
                    {formatMoney(estimate.food * 0.85, currency)} – {formatMoney(estimate.food * 1.15, currency)}
                  </strong>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    (for {calcInput.travellers} {calcInput.travellers === 1 ? 'person' : 'people'})
                  </div>
                </div>

                <div className="insight-mini-card" style={{ background: '#f2ecff' }}>
                  <span className="budget-tile-icon" style={{ background: '#e2d7fb', color: '#6b46c1' }}>
                    <BedDouble size={18} aria-hidden="true" />
                  </span>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Stay Cost</div>
                  <strong style={{ fontSize: '0.94rem', color: 'var(--brand-navy)' }}>
                    {formatMoney(estimate.hotel * 0.85, currency)} – {formatMoney(estimate.hotel * 1.15, currency)}
                  </strong>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    ({Math.max(1, calcInput.days - 1)} nights)
                  </div>
                </div>

                <div className="insight-mini-card" style={{ background: '#e8f7ee' }}>
                  <span className="budget-tile-icon" style={{ background: '#cdecd9', color: '#246b45' }}>
                    <Car size={18} aria-hidden="true" />
                  </span>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Transport</div>
                  <strong style={{ fontSize: '0.94rem', color: 'var(--brand-navy)' }}>
                    {formatMoney(estimate.transport * 0.85, currency)} – {formatMoney(estimate.transport * 1.15, currency)}
                  </strong>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>(local &amp; travel)</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Your Estimated Budget + Expense Breakdown Donut + Pro Travel Tip */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', minWidth: 0 }}>
            <div className="estimate-hero-card">
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.92rem', fontWeight: 700, color: '#243f34' }}>
                  <Sparkles size={16} color="#588157" aria-hidden="true" />
                  <span>Your Estimated Budget</span>
                </div>
                <div className="estimate-amount-display">
                  {formatMoney(estimate.totalUsd, currency)}
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#3b5244', marginBottom: '0.8rem' }}>
                  for {calcInput.days} Days • {calcInput.travellers} {calcInput.travellers === 1 ? 'Person' : 'People'}
                </div>
                <button
                  type="button"
                  className="btn-pill btn-forest"
                  onClick={handleApplyEstimateToTracker}
                >
                  <Wallet size={15} aria-hidden="true" />
                  <span>Track Expenses with This Budget</span>
                </button>
              </div>

              <img
                src="/images/budget-suitcase.jpg"
                alt="Packed travel suitcase under palm trees"
                className="estimate-suitcase-img"
              />
            </div>

            {/* Expense Breakdown Donut Card */}
            <div className="surface-card">
              <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem', color: 'var(--brand-navy)' }}>
                Expense Breakdown
              </h2>

              <div className="donut-layout">
                <div className="donut-chart-wrap" aria-label="Expense breakdown donut chart">
                  <svg width="158" height="158" viewBox="0 0 160 160" role="img" aria-label="Category breakdown percentages">
                    <circle cx="80" cy="80" r={radius} fill="none" stroke="#eef2f6" strokeWidth="22" />
                    {estimate.segments.map((seg) => {
                      const dash = (seg.pct / 100) * circumference;
                      const offset = -cumulativePct * (circumference / 100);
                      cumulativePct += seg.pct;
                      return (
                        <circle
                          key={seg.key}
                          cx="80"
                          cy="80"
                          r={radius}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth="22"
                          strokeDasharray={`${dash} ${circumference}`}
                          strokeDashoffset={offset}
                          transform="rotate(-90 80 80)"
                        />
                      );
                    })}
                  </svg>
                  <div className="donut-center-text">
                    <strong style={{ fontSize: '1.15rem', color: 'var(--brand-navy)', display: 'block' }}>
                      {formatCompact(estimate.totalUsd, currency)}
                    </strong>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', width: '100%' }}>
                  {estimate.segments.map((seg) => (
                    <div
                      key={seg.key}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr auto auto',
                        gap: '0.65rem',
                        alignItems: 'center',
                        fontSize: '0.88rem',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                        <span
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            background: seg.color,
                            flexShrink: 0,
                          }}
                          aria-hidden="true"
                        />
                        {seg.label}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{seg.pct}%</span>
                      <strong style={{ color: 'var(--brand-navy)' }}>{formatMoney(seg.usd, currency)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Pro Travel Tip Card */}
            <div className="pro-tip-card">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <span
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                  }}
                >
                  <Star size={18} fill="#f59e0b" color="#f59e0b" aria-hidden="true" />
                </span>
                <div>
                  <strong style={{ fontSize: '0.94rem', color: 'var(--brand-navy)' }}>Pro Travel Tip</strong>
                  <p style={{ margin: '0.18rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {PRO_TIPS[tipIndex]}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="btn-pill btn-forest"
                style={{ width: '38px', height: '38px', padding: 0, flexShrink: 0 }}
                aria-label="Next travel budget tip"
                onClick={() => setTipIndex((prev) => (prev + 1) % PRO_TIPS.length)}
              >
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: TRAVEL EXPENSE TRACKER & WARNINGS ==================== */}
      {activeTab === 'expenses' && (
        <div>
          {!user ? (
            <div className="surface-card" style={{ maxWidth: '640px', marginInline: 'auto', textAlign: 'center', padding: '2.25rem' }}>
              <Wallet size={40} color="var(--brand-ocean)" style={{ marginInline: 'auto' }} aria-hidden="true" />
              <h2 style={{ marginTop: '0.85rem', fontSize: '1.6rem' }}>Save &amp; Track Daily Travel Expenses</h2>
              <p style={{ color: 'var(--text-secondary)' }}>
                Sign in with your account (or use the 1-click Demo Traveller on the Login page) to record daily spending, view date-wise history, and receive automated over-budget alerts.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.25rem' }}>
                <Link to="/login" className="btn-pill btn-primary">Sign In / Use Demo Account</Link>
                <Link to="/register" className="btn-pill btn-outline">Create Free Account</Link>
              </div>
            </div>
          ) : (
            <>
              <div
                className="no-print"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                }}
              >
                <h2 style={{ fontSize: '1.35rem', color: 'var(--brand-navy)' }}>
                  Live Budget Comparison &amp; Daily Expense Tracker
                </h2>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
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

              {(summary?.warnings || []).map((warn, idx) => (
                <div key={idx} className={`alert-banner ${warn.level}`} role="alert">
                  <AlertTriangle size={19} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                  <div>
                    <strong>{warn.scope} Alert:</strong> {warn.message}
                  </div>
                </div>
              ))}

              <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
                <div className="surface-card">
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Total Planned Budget</div>
                  <strong style={{ fontSize: '1.6rem', color: 'var(--brand-navy)' }}>
                    {formatMoney(summary?.totalBudget || plannedBudget, currency)}
                  </strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {summary?.linkedTripTitle || 'General Budget'}
                  </div>
                </div>

                <div className="surface-card">
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Total Actual Spending</div>
                  <strong style={{ fontSize: '1.6rem', color: 'var(--brand-coral)' }}>
                    {formatMoney(summary?.totalSpent || 0, currency)}
                  </strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {expenses.length} recorded expense entries
                  </div>
                </div>

                <div className="surface-card">
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Remaining Balance</div>
                  <strong
                    style={{
                      fontSize: '1.6rem',
                      color: (summary?.remainingBalance ?? 0) < 0 ? '#c92a2a' : '#146c43',
                    }}
                  >
                    {formatMoney(summary?.remainingBalance ?? plannedBudget, currency)}
                  </strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {(summary?.remainingBalance ?? 0) < 0 ? 'Over budget limit' : 'Available to spend'}
                  </div>
                </div>

                <div className="surface-card">
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Budget Utilization</div>
                  <strong style={{ fontSize: '1.6rem', color: 'var(--brand-ocean)' }}>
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

              <div className="grid-2" style={{ marginBottom: '1.75rem' }}>
                <form className="surface-card no-print" onSubmit={handleSaveBudgetAllocation}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                    <h3 style={{ fontSize: '1.12rem' }}>Budget Category Allocation ($ USD)</h3>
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

                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem' }}>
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
                  <h3 style={{ fontSize: '1.12rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <TrendingDown size={18} color="var(--brand-ocean)" aria-hidden="true" />
                    Estimated vs. Actual Category Comparison
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {(summary?.categoryComparison || []).map((row) => (
                      <div key={row.category}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.25rem' }}>
                          <strong>{row.category}</strong>
                          <span>
                            {formatMoney(row.actual, currency)} / {formatMoney(row.planned, currency)} ({row.percentUsed}%)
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

              <div className="grid-2" style={{ marginBottom: '1.75rem' }}>
                <form className="surface-card no-print" onSubmit={handleExpenseSubmit}>
                  <h3 style={{ fontSize: '1.12rem', marginBottom: '0.9rem' }}>
                    {editingId ? 'Edit Travel Expense' : 'Add Daily Travel Expense'}
                  </h3>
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

                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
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

                <div className="surface-card">
                  <h3 style={{ fontSize: '1.12rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Calendar size={18} color="var(--brand-coral)" aria-hidden="true" />
                    Date-Wise Daily Expense Summary
                  </h3>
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
                            {formatMoney(day.total, currency)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="surface-card">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.9rem' }}>
                  <h3 style={{ fontSize: '1.12rem' }}>Detailed Expense History</h3>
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
                            <td data-label="Amount"><strong>{formatMoney(exp.amount, currency)}</strong></td>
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
            </>
          )}
        </div>
      )}
    </div>
  );
}
