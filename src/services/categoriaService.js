import apiClient from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';

export const categoriaService = {
  // Obtener todas las categorías
  getCategorias: async () => {
    const response = await apiClient.get(API_ENDPOINTS.CATEGORIAS.BASE);
    return response.data;
  },

  // Obtener categoría por ID
  getCategoriaById: async (id) => {
    const response = await apiClient.get(API_ENDPOINTS.CATEGORIAS.BY_ID(id));
    return response.data;
  },

  // Crear categoría (Admin)
  createCategoria: async (categoriaData) => {
    const response = await apiClient.post(API_ENDPOINTS.CATEGORIAS.BASE, categoriaData);
    return response.data;
  },

  // Actualizar categoría (Admin)
  updateCategoria: async (id, categoriaData) => {
    const response = await apiClient.put(API_ENDPOINTS.CATEGORIAS.BY_ID(id), categoriaData);
    return response.data;
  },

  // Eliminar categoría (Admin)
  deleteCategoria: async (id) => {
    const response = await apiClient.delete(API_ENDPOINTS.CATEGORIAS.BY_ID(id));
    return response.data;
  }
};


