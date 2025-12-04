import apiClient from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';

export const planService = {
  // Obtener todos los planes
  getPlanes: async () => {
    const response = await apiClient.get(API_ENDPOINTS.PLANES.BASE);
    return response.data;
  },

  // Obtener plan por ID
  getPlanById: async (id) => {
    const response = await apiClient.get(API_ENDPOINTS.PLANES.BY_ID(id));
    return response.data;
  }
};


