const API_BASE = import.meta.env.VITE_API_URL;

function getToken() {
  return localStorage.getItem('gsc_token');
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const api = {
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  signupMember: (data) =>
    request('/auth/signup/member', { method: 'POST', body: JSON.stringify(data) }),

  signupAdmin: (data) =>
    request('/auth/signup/admin', { method: 'POST', body: JSON.stringify(data) }),

  getMe: () => request('/auth/me'),

  getCompany: () => request('/company'),

  getMembers: () => request('/members'),

  getMember: (id) => request(`/members/${id}`),

  updateMemberStatus: (id, status) =>
    request(`/members/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  getContributions: () => request('/contributions'),

  addContribution: (data) =>
    request('/contributions', { method: 'POST', body: JSON.stringify(data) }),

  getContributionSummary: () => request('/contributions/summary'),

  getInvestments: () => request('/investments'),

  addInvestment: (data) =>
    request('/investments', { method: 'POST', body: JSON.stringify(data) }),
};
