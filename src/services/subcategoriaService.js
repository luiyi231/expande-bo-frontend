import apiClient from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';

export const subcategoriaService = {
  // Obtener todas las subcategorías
  getSubcategorias: async (categoriaId = null) => {
    const url = categoriaId 
      ? API_ENDPOINTS.SUBCATEGORIAS.BY_CATEGORIA(categoriaId)
      : API_ENDPOINTS.SUBCATEGORIAS.BASE;
    const response = await apiClient.get(url);
    return response.data;
  },

  // Obtener subcategoría por ID
  getSubcategoriaById: async (id) => {
    const response = await apiClient.get(API_ENDPOINTS.SUBCATEGORIAS.BY_ID(id));
    return response.data;
  },

  // Crear subcategoría (Admin)
  createSubcategoria: async (subcategoriaData) => {
    const response = await apiClient.post(API_ENDPOINTS.SUBCATEGORIAS.BASE, subcategoriaData);
    return response.data;
  },

  // Actualizar subcategoría (Admin)
  updateSubcategoria: async (id, subcategoriaData) => {
    const response = await apiClient.put(API_ENDPOINTS.SUBCATEGORIAS.BY_ID(id), subcategoriaData);
    return response.data;
  },

  // Eliminar subcategoría (Admin)
  deleteSubcategoria: async (id) => {
    const response = await apiClient.delete(API_ENDPOINTS.SUBCATEGORIAS.BY_ID(id));
    return response.data;
  }
};


