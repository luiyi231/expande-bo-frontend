import apiClient from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';

export const authService = {
  // Login
  login: async (email, password) => {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, {
      email,
      password
    });
    // Normalizar la respuesta (el backend puede devolver Token o token)
    const data = response.data;
    return {
      token: data.token || data.Token,
      usuarioId: data.usuarioId || data.UsuarioId,
      email: data.email || data.Email,
      nombre: data.nombre || data.Nombre,
      rol: data.rol || data.Rol,
      empresaId: data.empresaId || data.EmpresaId
    };
  },

  // Registro de usuario
  registro: async (userData) => {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.REGISTRO, userData);
    const data = response.data;
    return {
      token: data.token || data.Token,
      usuarioId: data.usuarioId || data.UsuarioId,
      email: data.email || data.Email,
      nombre: data.nombre || data.Nombre,
      rol: data.rol || data.Rol,
      empresaId: data.empresaId || data.EmpresaId
    };
  },

  // Registro de empresa
  registroEmpresa: async (empresaData) => {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.REGISTRO_EMPRESA, empresaData);
    const data = response.data;
    return {
      token: data.token || data.Token,
      usuarioId: data.usuarioId || data.UsuarioId,
      email: data.email || data.Email,
      nombre: data.nombre || data.Nombre,
      rol: data.rol || data.Rol,
      empresaId: data.empresaId || data.EmpresaId
    };
  },

  // Obtener usuario actual
  getCurrentUser: async () => {
    const response = await apiClient.get(API_ENDPOINTS.AUTH.ME);
    return response.data;
  },

  // Guardar token y usuario en localStorage
  saveAuth: (authData) => {
    if (authData.token) {
      localStorage.setItem('token', authData.token);
    }
    if (authData.usuarioId) {
      localStorage.setItem('user', JSON.stringify({
        usuarioId: authData.usuarioId,
        email: authData.email,
        nombre: authData.nombre,
        rol: authData.rol,
        empresaId: authData.empresaId
      }));
    }
  },

  // Obtener usuario del localStorage
  getStoredUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Obtener token del localStorage
  getToken: () => {
    return localStorage.getItem('token');
  },

  // Cerrar sesión
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Verificar si está autenticado
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};


