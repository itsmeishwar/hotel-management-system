import { API_BASE } from '../config';
import { handleMockRequest } from './mockApi';

let unauthorizedHandler = null;
let accessToken = localStorage.getItem('hms_access_token');

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getToken() {
  return accessToken;
}

export function setToken(token) {
  accessToken = token;
  localStorage.setItem('hms_access_token', token);
}

export function clearToken() {
  accessToken = null;
  localStorage.removeItem('hms_access_token');
}

async function request(path, options = {}) {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...(options.headers || {})
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    const method = options.method || 'GET';
    const body = options.body ? JSON.parse(options.body) : null;
    return handleMockRequest(path, method, body);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`The server returned an invalid response (${response.status}).`);
  }

  if (response.status === 401) {
    clearToken();
    unauthorizedHandler?.();
  }

  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || payload.error || 'The request could not be completed.');
  }

  return payload;
}

function queryString(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const value = search.toString();
  return value ? `?${value}` : '';
}

const get = (path, params) => request(`${path}${queryString(params)}`);
const post = (path, body) => request(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined });
const put = (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) });
const del = (path, body) => request(path, { method: 'DELETE', body: body ? JSON.stringify(body) : undefined });

export const authApi = {
  login: (email, password) => post('/auth/login', { email, password }),
  logout: () => post('/auth/logout'),
  profile: () => get('/auth/profile'),
  refreshToken: (refreshToken) => post('/auth/refresh-token', { refreshToken }),
  updateProfile: (body) => put('/auth/profile', body),
  changePassword: (body) => put('/auth/change-password', body)
};

export const guestsApi = {
  list: (params) => get('/guests', params),
  get: (id) => get(`/guests/${id}`),
  create: (body) => post('/guests', body),
  update: (id, body) => put(`/guests/${id}`, body),
  remove: (id) => del(`/guests/${id}`),
  search: (query) => get('/guests/search', { query }),
  updateLoyalty: (id, body) => put(`/guests/${id}/loyalty`, body),
  toggleBlacklist: (id, body) => put(`/guests/${id}/blacklist`, body)
};

export const reservationsApi = {
  list: (params) => get('/reservations', params),
  get: (id) => get(`/reservations/${id}`),
  create: (body) => post('/reservations', body),
  update: (id, body) => put(`/reservations/${id}`, body),
  cancel: (id, reason) => post(`/reservations/${id}/cancel`, reason ? { reason } : {}),
  checkIn: (id, body) => post(`/reservations/${id}/checkin`, body),
  checkOut: (id, body) => post(`/reservations/${id}/checkout`, body),
  availability: (params) => get('/reservations/availability', params),
  statistics: () => get('/reservations/statistics')
};

export const roomsApi = {
  list: (params) => get('/rooms', params),
  get: (id) => get(`/rooms/${id}`),
  create: (body) => post('/rooms', body),
  update: (id, body) => put(`/rooms/${id}`, body),
  remove: (id) => del(`/rooms/${id}`),
  availability: (params) => get('/rooms/availability', params),
  statistics: () => get('/rooms/statistics'),
  floorOverview: () => get('/rooms/floor-overview'),
  search: (query) => get('/rooms/search', { query }),
  updateStatus: (id, body) => put(`/rooms/${id}/status`, body),
  updateHousekeepingStatus: (id, body) => put(`/rooms/${id}/housekeeping-status`, body)
};

export const frontDeskApi = {
  dashboard: () => get('/frontdesk/dashboard'),
  searchGuests: (query) => get('/frontdesk/search-guests', { query }),
  quickCheckIn: (body) => post('/frontdesk/quick-checkin', body),
  quickCheckOut: (body) => post('/frontdesk/quick-checkout', body),
  walkIn: (body) => post('/frontdesk/walk-in', body)
};

export const housekeepingApi = {
  tasks: (params) => get('/housekeeping', params),
  myTasks: () => get('/housekeeping/my-tasks'),
  dashboard: () => get('/housekeeping/dashboard'),
  report: () => get('/housekeeping/report'),
  get: (id) => get(`/housekeeping/${id}`),
  create: (body) => post('/housekeeping', body),
  updateTask: (id, body) => put(`/housekeeping/${id}`, body),
  remove: (id) => del(`/housekeeping/${id}`),
  assign: (body) => post('/housekeeping/assign', body),
  inspect: (id, body) => post(`/housekeeping/${id}/inspect`, body)
};

export const billingApi = {
  list: (params) => get('/billing', params),
  get: (id) => get(`/billing/${id}`),
  create: (body) => post('/billing', body),
  update: (id, body) => put(`/billing/${id}`, body),
  summary: (params) => get('/billing/summary', params),
  overdue: (params) => get('/billing/overdue', params),
  pay: (id, body) => post(`/billing/${id}/pay`, body),
  cancel: (id, body) => post(`/billing/${id}/cancel`, body),
  refund: (id, body) => post(`/billing/${id}/refund`, body)
};

export const reportsApi = {
  dashboard: () => get('/reports/dashboard'),
  occupancy: (params) => get('/reports/occupancy', params),
  revenue: (params) => get('/reports/revenue', params),
  guests: (params) => get('/reports/guests', params),
  housekeeping: (params) => get('/reports/housekeeping', params)
};
