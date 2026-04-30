import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001', // Strict hardcode for fallback analysis bypasses ENV
});


// 🔒 Request Interceptor: Attach JWT Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('deepshield_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 🔐 Auth (optional abhi)
export const authService = {
  login: async (email, password) => {
    const response = await api.post(
      '/login', 
      { email, password },
      { headers: { 'Content-Type': 'application/json' } }
    );
    return response;
  },
  signup: async (email, password) => {
    const response = await api.post(
      '/signup', 
      { email, password },
      { headers: { 'Content-Type': 'application/json' } }
    );
    return response;
  },
  resetPassword: async (email, newPassword) => {
    const response = await api.post(
      '/reset-password', 
      { email, newPassword },
      { headers: { 'Content-Type': 'application/json' } }
    );
    return response;
  }
};

// 🧠 REAL SCAN SERVICE
export const scanService = {
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const res = await api.post('/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return res.data;
  },
};

// 📊 Dashboard (simple for now)
export const dashboardService = {
  getStats: async () => {
    return api.get('/stats');
  }
};

export default api;
