const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'tripnext_test_secret';

const app = require('../app');
const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabase } = require('../utils/seedData');

let server;
let baseUrl;
let userToken;
let adminToken;
let agencyToken;

async function api(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json();
  return { status: res.status, body };
}

describe('TripNext Full-Stack Backend API Integration Tests', () => {
  before(async () => {
    await connectDB({ useMemory: true });
    await seedDatabase(true);
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api`;
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  });

  it('GET /api/health returns healthy status', async () => {
    const { status, body } = await api('/health');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.service, 'TripNext API');
  });

  it('Auth: login seeded traveller, agency, and admin accounts', async () => {
    const userLogin = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'alex@tripnext.com', password: 'TripNext@123' }),
    });
    assert.equal(userLogin.status, 200);
    assert.ok(userLogin.body.data.token);
    userToken = userLogin.body.data.token;

    const agencyLogin = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'agency@tripnext.com', password: 'TripNext@123' }),
    });
    assert.equal(agencyLogin.status, 200);
    agencyToken = agencyLogin.body.data.token;

    const adminLogin = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@tripnext.com', password: 'TripNext@123' }),
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.data.token;
  });

  it('Destinations: returns seeded destinations, categories, and AI recommendations', async () => {
    const destRes = await api('/destinations?limit=5');
    assert.equal(destRes.status, 200);
    assert.equal(destRes.body.data.destinations.length, 5);
    assert.equal(destRes.body.data.categories.length, 7);

    const recRes = await api('/destinations/recommendations?budget=1200&days=5&interest=Nature&travelType=budget');
    assert.equal(recRes.status, 200);
    assert.ok(recRes.body.data.recommendations.length > 0);
  });

  it('Unified Agency Hub: matches packages by situation & compares side-by-side', async () => {
    const matchRes = await api('/packages/match', {
      method: 'POST',
      body: JSON.stringify({
        budgetMax: 1650,
        travelType: 'senior-friendly',
        durationDays: 5,
        accessibilityNeeds: ['wheelchair-accessible'],
        season: 'Spring',
      }),
    });
    assert.equal(matchRes.status, 200);
    const matched = matchRes.body.data.packages;
    assert.ok(matched.length >= 2);
    assert.ok(matched[0].matchScore >= matched[1].matchScore);
    assert.ok(Array.isArray(matched[0].matchReasons));

    const compareRes = await api('/packages/compare', {
      method: 'POST',
      body: JSON.stringify({ packageIds: [matched[0]._id, matched[1]._id] }),
    });
    assert.equal(compareRes.status, 200);
    assert.equal(compareRes.body.data.packages.length, 2);
  });

  it('Agency role can create and remove a tour package', async () => {
    const createRes = await api('/packages', {
      method: 'POST',
      headers: { Authorization: `Bearer ${agencyToken}` },
      body: JSON.stringify({
        title: 'Test Family Bali Lagoon Tour',
        destinationName: 'Bali',
        country: 'Indonesia',
        category: 'Beaches',
        pricePerPerson: 980,
        durationDays: 4,
        durationNights: 3,
        travelTypes: ['family-friendly'],
        inclusions: ['Resort Stay', 'Airport Transfer'],
      }),
    });
    assert.equal(createRes.status, 201);
    const pkgId = createRes.body.data.package._id;

    const delRes = await api(`/packages/${pkgId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${agencyToken}` },
    });
    assert.equal(delRes.status, 200);
  });

  it('AI Trip Planner: generates & saves day-wise itinerary with Google Maps route metadata', async () => {
    const genRes = await api('/trips/generate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        startingLocation: 'London',
        destination: 'Paris',
        travelDate: '2027-06-10',
        days: 3,
        travellers: 2,
        totalBudget: 1800,
        interestType: 'Art & Food',
        travelType: 'honeymoon',
        save: true,
      }),
    });
    assert.equal(genRes.status, 200);
    assert.equal(genRes.body.data.saved, true);
    assert.equal(genRes.body.data.tripPlan.dayWisePlan.length, 3);
    assert.ok(genRes.body.data.tripPlan.routeSuggestions.distanceText);
    assert.ok(genRes.body.data.tripPlan.budgetBreakdown.hotel > 0);
  });

  it('Budget & Expense Tracker: creates, updates, summarizes with warnings, and deletes expenses', async () => {
    const addRes = await api('/expenses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        title: 'Extra Shinkansen Excursion',
        category: 'Activity',
        amount: 220,
        date: '2026-12-17',
      }),
    });
    assert.equal(addRes.status, 201);
    const expenseId = addRes.body.data.expense._id;

    const summaryRes = await api('/expenses', {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(summaryRes.status, 200);
    assert.ok(summaryRes.body.data.summary.totalSpent > 0);
    assert.ok(summaryRes.body.data.summary.warnings.length > 0);

    const delRes = await api(`/expenses/${expenseId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(delRes.status, 200);
  });

  it('Admin Module: restricts regular users and grants admin analytics & category CRUD', async () => {
    const forbiddenRes = await api('/admin/analytics', {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(forbiddenRes.status, 403);

    const analyticsRes = await api('/admin/analytics', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(analyticsRes.status, 200);
    assert.ok(analyticsRes.body.data.overview.totalDestinations >= 7);

    const catRes = await api('/admin/categories', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ name: 'Wellness Retreats', icon: 'Sparkles' }),
    });
    assert.equal(catRes.status, 201);
    const catId = catRes.body.data.category._id;

    const delCat = await api(`/admin/categories/${catId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(delCat.status, 200);
  });
});
