const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getAuthToken() {
  return localStorage.getItem('tripnext_token');
}

export function setAuthToken(token) {
  if (token) localStorage.setItem('tripnext_token', token);
  else localStorage.removeItem('tripnext_token');
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'Invalid JSON response from server',
  }));

  if (!response.ok) {
    throw new Error(payload.message || `Request failed (${response.status})`);
  }

  return payload;
}

export const api = {
  // Auth & User
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getMe: () => request('/auth/me'),
  updateProfile: (body) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),

  // Destinations & Guides
  getDestinations: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
    ).toString();
    return request(`/destinations${qs ? `?${qs}` : ''}`);
  },
  getDestination: (id) => request(`/destinations/${id}`),
  getCategories: () => request('/destinations/categories'),
  getAiRecommendations: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/destinations/recommendations?${qs}`);
  },

  // Agencies & Unified Packages Hub
  getAgencies: () => request('/agencies'),
  getMyAgency: () => request('/agencies/my'),
  createAgency: (body) => request('/agencies', { method: 'POST', body: JSON.stringify(body) }),
  getPackages: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
    ).toString();
    return request(`/packages${qs ? `?${qs}` : ''}`);
  },
  matchPackages: (criteria) =>
    request('/packages/match', { method: 'POST', body: JSON.stringify(criteria) }),
  comparePackages: (packageIds) =>
    request('/packages/compare', { method: 'POST', body: JSON.stringify({ packageIds }) }),
  getPackage: (id) => request(`/packages/${id}`),
  createPackage: (body) => request('/packages', { method: 'POST', body: JSON.stringify(body) }),
  updatePackage: (id, body) => request(`/packages/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deletePackage: (id) => request(`/packages/${id}`, { method: 'DELETE' }),

  // AI Trip Planner
  generateTrip: (body) => request('/trips/generate', { method: 'POST', body: JSON.stringify(body) }),
  saveTrip: (body) => request('/trips', { method: 'POST', body: JSON.stringify(body) }),
  getMyTrips: () => request('/trips/my'),
  getTrip: (id) => request(`/trips/${id}`),
  updateTrip: (id, body) => request(`/trips/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTrip: (id) => request(`/trips/${id}`, { method: 'DELETE' }),

  // Budget & Expense Tracker
  getExpenses: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
    ).toString();
    return request(`/expenses${qs ? `?${qs}` : ''}`);
  },
  createExpense: (body) => request('/expenses', { method: 'POST', body: JSON.stringify(body) }),
  updateExpense: (id, body) => request(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),

  // Admin
  getAdminAnalytics: () => request('/admin/analytics'),
  getAdminUsers: () => request('/admin/users'),
  updateAdminUser: (id, body) => request(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  getAdminAgencies: () => request('/admin/agencies'),
  updateAdminAgency: (id, body) => request(`/admin/agencies/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  getAdminTrips: () => request('/admin/trips'),
  getAdminExpenses: () => request('/admin/expenses'),
  createAdminDestination: (body) => request('/admin/destinations', { method: 'POST', body: JSON.stringify(body) }),
  updateAdminDestination: (id, body) => request(`/admin/destinations/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteAdminDestination: (id) => request(`/admin/destinations/${id}`, { method: 'DELETE' }),
  createAdminCategory: (body) => request('/admin/categories', { method: 'POST', body: JSON.stringify(body) }),
  deleteAdminCategory: (id) => request(`/admin/categories/${id}`, { method: 'DELETE' }),

  // Contact
  submitContact: (body) => request('/contact', { method: 'POST', body: JSON.stringify(body) }),
};
