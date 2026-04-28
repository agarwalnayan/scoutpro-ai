import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Analysis APIs
export const analyzeVideo = (formData) => {
  return api.post('/analysis/video', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

export const analyzeDemo = (playerData) => {
  return api.post('/analysis/demo', playerData);
};

// Player APIs
export const getPlayers = () => api.get('/players');
export const getPlayer = (id) => api.get(`/players/${id}`);
export const createPlayer = (data) => api.post('/players', data);
export const updatePlayer = (id, data) => api.put(`/players/${id}`, data);
export const deletePlayer = (id) => api.delete(`/players/${id}`);
export const searchPlayers = (params) => api.get('/players/search', { params });

// Report APIs
export const getReports = () => api.get('/reports');
export const getReport = (id) => api.get(`/reports/${id}`);
export const getPlayerReports = (playerId) => api.get(`/reports/player/${playerId}`);
export const updateReport = (id, data) => api.put(`/reports/${id}`, data);
export const deleteReport = (id) => api.delete(`/reports/${id}`);
export const compareReports = (reportIds) => api.post('/reports/compare', { reportIds });

export default api;
