import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${API_URL}/api`;

// Public API instance
const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // Send session cookies for /auth endpoints
});

// Admin API instance - attaches JWT token AND sends cookies
const adminApi = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // For Google session cookie
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token');
      if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

// PUBLIC APIS
export const publicApi = {
  getServices: () => api.get('/services').then(r => r.data),
  getFAQs: () => api.get('/faqs').then(r => r.data),
  getGallery: () => api.get('/gallery').then(r => r.data),
  getTestimonials: () => api.get('/testimonials').then(r => r.data),
  submitTestimonial: (payload) => api.post('/testimonials', payload).then(r => r.data),
  createLead: (payload) => api.post('/leads', payload).then(r => r.data)
};

// GOOGLE AUTH APIS
export const googleAuth = {
  // Exchange session_id from URL fragment for a session_token cookie
  processSession: (session_id) =>
    api.post('/auth/session', {}, { headers: { 'X-Session-ID': session_id } }).then(r => r.data),
  me: () => api.get('/auth/me').then(r => r.data),
  logout: () => api.post('/auth/logout').then(r => r.data)
};

// LEGACY PASSWORD AUTH (still supported)
export const adminAuth = {
  login: (email, password) =>
    api.post('/admin/login', { email, password }).then((r) => {
      localStorage.setItem('admin_token', r.data.access_token);
      return r.data;
    }),
  logout: async () => {
    localStorage.removeItem('admin_token');
    // Also clear any Google session cookie if present
    try { await googleAuth.logout(); } catch (e) { /* ignore */ }
  },
  isAuthenticated: () => !!localStorage.getItem('admin_token'),
  me: () => adminApi.get('/admin/me').then(r => r.data)
};

export const adminLeads = {
  list: () => adminApi.get('/admin/leads').then(r => r.data),
  updateStatus: (id, status) => adminApi.patch(`/admin/leads/${id}`, { status }).then(r => r.data),
  delete: (id) => adminApi.delete(`/admin/leads/${id}`).then(r => r.data),
  addNote: (id, text) => adminApi.post(`/admin/leads/${id}/notes`, { text }).then(r => r.data),
  deleteNote: (id, noteId) => adminApi.delete(`/admin/leads/${id}/notes/${noteId}`).then(r => r.data),
  setNextContact: (id, next_contact_at) =>
    adminApi.patch(`/admin/leads/${id}/next-contact`, { next_contact_at }).then(r => r.data),
  exportCsv: () =>
    adminApi.get('/admin/leads/export', { responseType: 'blob' }).then((r) => {
      const url = window.URL.createObjectURL(new Blob([r.data], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url;
      const disposition = r.headers['content-disposition'] || '';
      const match = disposition.match(/filename="?([^"]+)"?/);
      a.download = match ? match[1] : `leads_${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    })
};

export const adminUpload = {
  image: (file) => {
    const form = new FormData();
    form.append('file', file);
    return adminApi.post('/admin/upload/image', form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(r => r.data);
  }
};

export const adminServices = {
  create: (data) => adminApi.post('/admin/services', data).then(r => r.data),
  update: (id, data) => adminApi.put(`/admin/services/${id}`, data).then(r => r.data),
  delete: (id) => adminApi.delete(`/admin/services/${id}`).then(r => r.data)
};

export const adminFAQs = {
  create: (data) => adminApi.post('/admin/faqs', data).then(r => r.data),
  update: (id, data) => adminApi.put(`/admin/faqs/${id}`, data).then(r => r.data),
  delete: (id) => adminApi.delete(`/admin/faqs/${id}`).then(r => r.data)
};

export const adminGallery = {
  create: (data) => adminApi.post('/admin/gallery', data).then(r => r.data),
  update: (id, data) => adminApi.put(`/admin/gallery/${id}`, data).then(r => r.data),
  delete: (id) => adminApi.delete(`/admin/gallery/${id}`).then(r => r.data)
};

export const adminTestimonials = {
  list: () => adminApi.get('/admin/testimonials').then(r => r.data),
  create: (data) => adminApi.post('/admin/testimonials', data).then(r => r.data),
  update: (id, data) => adminApi.put(`/admin/testimonials/${id}`, data).then(r => r.data),
  approve: (id, approved) =>
    adminApi.patch(`/admin/testimonials/${id}/approve`, { approved }).then(r => r.data),
  delete: (id) => adminApi.delete(`/admin/testimonials/${id}`).then(r => r.data)
};
