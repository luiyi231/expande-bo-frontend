import apiClient from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';

export const ciudadService = {
  // Obtener todas las ciudades
  getCiudades: async () => {
    const response = await apiClient.get(API_ENDPOINTS.CIUDADES.BASE);
    return response.data;
  },

  // Obtener ciudad por ID
  getCiudadById: async (id) => {
    const response = await apiClient.get(API_ENDPOINTS.CIUDADES.BY_ID(id));
    return response.data;
  }
};


