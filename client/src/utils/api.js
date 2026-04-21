import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('cyberguard_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — auto logout
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cyberguard_token');
      localStorage.removeItem('cyberguard_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ──────────────────────────────────────────────────
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login:    (data) => API.post('/auth/login', data),
  getMe:    ()     => API.get('/auth/me'),
  changePassword: (data) => API.put('/auth/password', data),
};

// ─── Game ──────────────────────────────────────────────────
export const gameAPI = {
  getLevels:         ()           => API.get('/game/levels'),
  getLevelQuestions: (levelId)    => API.get(`/game/level/${levelId}/questions`),
  submitAnswer:      (data)       => API.post('/game/answer', data),
  completeLevel:     (levelId, data) => API.post(`/game/level/${levelId}/complete`, data),
};

// ─── User ──────────────────────────────────────────────────
export const userAPI = {
  getProfile:    ()     => API.get('/user/profile'),
  updateProfile: (data) => API.put('/user/profile', data),
  getScores:     ()     => API.get('/user/scores'),
};

// ─── Leaderboard ───────────────────────────────────────────
export const leaderboardAPI = {
  get: () => API.get('/leaderboard'),
};

// ─── Admin ─────────────────────────────────────────────────
export const adminAPI = {
  getUsers:       ()           => API.get('/admin/users'),
  deleteUser:     (id)         => API.delete(`/admin/users/${id}`),
  getQuestions:   ()           => API.get('/admin/questions'),
  createQuestion: (data)       => API.post('/admin/questions', data),
  updateQuestion: (id, data)   => API.put(`/admin/questions/${id}`, data),
  deleteQuestion: (id)         => API.delete(`/admin/questions/${id}`),
  getAnalytics:   ()           => API.get('/admin/analytics'),
};

export default API;
