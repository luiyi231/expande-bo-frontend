import axios from 'axios';
import { API_BASE_URL } from '../config/api';

// Crear instancia de axios
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para agregar token a las peticiones
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de respuesta
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Solo redirigir a login si no estamos ya en la página de login
    // y si es un error 401 (no autorizado) en una ruta protegida
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      // Token expirado o inválido - solo limpiar, no redirigir automáticamente
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default apiClient;


