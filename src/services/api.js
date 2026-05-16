import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

export const getSensors = () => api.get('/sensors');
export const getSensorHistory = () => api.get('/sensors/history');
export const getEvacuationPaths = () => api.get('/evacuation-paths');
export const getAlerts = (limit) => api.get('/alerts', { params: { limit } });
export const createAlert = (data) => api.post('/alerts', data);
export const getSystemStatus = () => api.get('/status');
export const getThresholds = () => api.get('/thresholds');
export const getSerialPorts = () => api.get('/ports');
