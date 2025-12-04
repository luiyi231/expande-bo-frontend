import apiClient from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';

export const empresaService = {
  // Obtener todas las empresas (Admin)
  getEmpresas: async () => {
    const response = await apiClient.get(API_ENDPOINTS.EMPRESAS.BASE);
    return response.data;
  },

  // Obtener empresa por ID
  getEmpresaById: async (id) => {
    const response = await apiClient.get(API_ENDPOINTS.EMPRESAS.BY_ID(id));
    return response.data;
  },

  // Activar empresa
  activarEmpresa: async (id) => {
    const response = await apiClient.put(API_ENDPOINTS.EMPRESAS.ACTIVAR(id));
    return response.data;
  },

  // Suspender empresa
  suspenderEmpresa: async (id) => {
    const response = await apiClient.put(API_ENDPOINTS.EMPRESAS.SUSPENDER(id));
    return response.data;
  },

  // Eliminar empresa
  deleteEmpresa: async (id) => {
    const response = await apiClient.delete(API_ENDPOINTS.EMPRESAS.BY_ID(id));
    return response.data;
  }
};

