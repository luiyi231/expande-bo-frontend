import apiClient from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';

export const perfilService = {
  // Obtener mis perfiles (empresa)
  getMisPerfiles: async () => {
    const response = await apiClient.get(API_ENDPOINTS.PERFILES.MIS_PERFILES);
    return response.data;
  },

  // Obtener todos los perfiles activos
  getPerfilesActivos: async () => {
    const response = await apiClient.get(API_ENDPOINTS.PERFILES.BASE);
    return response.data;
  },

  // Obtener perfil por ID
  getPerfilById: async (id) => {
    const response = await apiClient.get(API_ENDPOINTS.PERFILES.BY_ID(id));
    return response.data;
  },

  // Crear perfil comercial
  createPerfil: async (perfilData) => {
    const response = await apiClient.post(API_ENDPOINTS.PERFILES.BASE, perfilData);
    return response.data;
  },

  // Actualizar perfil comercial
  updatePerfil: async (id, perfilData) => {
    const response = await apiClient.put(API_ENDPOINTS.PERFILES.BY_ID(id), perfilData);
    return response.data;
  }
};


