import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Attach JWT Token if logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response Interceptor: Handle 401 Unauthorized token expiry
api.interceptors.response.use((response) => response, (error) => {
  if (error.response && error.response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
      window.location.href = '/login?session_expired=true';
    }
  }
  return Promise.reject(error);
});

// Auth Services
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data)
};

// Item Services
export const itemService = {
  getItems: (params) => api.get('/items', { params }),
  getItemById: (id) => api.get(`/items/${id}`),
  reportLost: (formData) => api.post('/items/lost', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  reportFound: (formData) => api.post('/items/found', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateItem: (id, data) => api.put(`/items/${id}`, data),
  deleteItem: (id) => api.delete(`/items/${id}`)
};

// Match Services
export const matchService = {
  getAllMatches: (params) => api.get('/matches', { params }),
  getMatchesByItemId: (itemId) => api.get(`/matches/${itemId}`),
  rematch: (itemId) => api.post('/matches/rematch', { itemId })
};

// Claim Services
export const claimService = {
  submitClaim: (formData) => api.post('/claims', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getClaims: () => api.get('/claims'),
  approveClaim: (id, data) => api.put(`/claims/${id}/approve`, data),
  rejectClaim: (id, data) => api.put(`/claims/${id}/reject`, data)
};

// Notification Services
export const notificationService = {
  getNotifications: () => api.get('/notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`)
};

// Category Services
export const categoryService = {
  getCategories: () => api.get('/categories')
};

// Admin Services
export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getAnalytics: (params) => api.get('/admin/analytics', { params }),
  getUsers: () => api.get('/admin/users'),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data)
};

export default api;
