<<<<<<< HEAD
import axios from "axios";

const BASE_URL = "http://127.0.0.1:8000/api";

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authApi = {
  login:  (email, password) => api.post("/login", { email, password }),
  logout: ()               => api.post("/logout"),
  me:     ()               => api.get("/me"),
};

export const studentsApi = {
  getAll:  (params) => api.get("/students", { params }),
  create:  (data)   => api.post("/students", data),
  update:  (id, data) => api.put(`/students/${id}`, data),
  remove:  (id)     => api.delete(`/students/${id}`),
};

export const coursesApi = {
  getAll:  (params) => api.get("/courses", { params }),
  create:  (data)   => api.post("/courses", data),
  update:  (id, data) => api.put(`/courses/${id}`, data),
  remove:  (id)     => api.delete(`/courses/${id}`),
};

export const dashboardApi = {
  getStats: () => api.get("/dashboard/stats"),
};

export default api;
=======
// API Service - Connects to Laravel backend at http://127.0.0.1:8000/api

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

/**
 * Get stored auth token from localStorage
 */
const getToken = () => localStorage.getItem('authToken');

/**
 * Generic API call handler with auth support
 */
const apiCall = async (endpoint, options = {}) => {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    // Token expired or invalid — clear storage and redirect to login
    if (response.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      // Return validation errors if present
      const message = data.message || `API Error: ${response.status}`;
      const error = new Error(message);
      error.errors = data.errors || null;
      error.status = response.status;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Make sure Laravel is running on http://127.0.0.1:8000');
    }
    throw error;
  }
};

// ── HTTP helpers ──────────────────────────────────────────────────────────────
export const apiGet    = (endpoint)       => apiCall(endpoint, { method: 'GET' });
export const apiPost   = (endpoint, data) => apiCall(endpoint, { method: 'POST',   body: JSON.stringify(data) });
export const apiPut    = (endpoint, data) => apiCall(endpoint, { method: 'PUT',    body: JSON.stringify(data) });
export const apiDelete = (endpoint)       => apiCall(endpoint, { method: 'DELETE' });

// ── Auth API ──────────────────────────────────────────────────────────────────
export const authApi = {
  login:          (credentials) => apiPost('/login',    credentials),
  register:       (userData)    => apiPost('/register', userData),
  logout:         ()            => apiPost('/logout',   {}),
  getCurrentUser: ()            => apiGet('/me'),
};

// ── Programs API ──────────────────────────────────────────────────────────────
export const programsApi = {
  getAll:   (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiGet(`/programs${query ? '?' + query : ''}`);
  },
  getById:  (id)          => apiGet(`/programs/${id}`),
  create:   (data)        => apiPost('/programs', data),
  update:   (id, data)    => apiPut(`/programs/${id}`, data),
  delete:   (id)          => apiDelete(`/programs/${id}`),
};

// ── Subjects API ──────────────────────────────────────────────────────────────
export const subjectsApi = {
  getAll:  (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiGet(`/subjects${query ? '?' + query : ''}`);
  },
  getById: (id)          => apiGet(`/subjects/${id}`),
  create:  (data)        => apiPost('/subjects', data),
  update:  (id, data)    => apiPut(`/subjects/${id}`, data),
  delete:  (id)          => apiDelete(`/subjects/${id}`),
};

// ── Dashboard API ─────────────────────────────────────────────────────────────
export const dashboardApi = {
  getStats: () => apiGet('/dashboard'),
};

// Keep backward-compat named export
export const usersApi = authApi;
>>>>>>> a6a38759536c7cf5bfe10166a8131804e5f09445
