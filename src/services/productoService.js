import apiClient from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';

export const productoService = {
  // Obtener todos los productos
  getProductos: async () => {
    const response = await apiClient.get(API_ENDPOINTS.PRODUCTOS.BASE);
    return response.data;
  },

  // Obtener productos por perfil comercial
  getProductosByPerfil: async (idPerfil) => {
    const response = await apiClient.get(API_ENDPOINTS.PRODUCTOS.BY_PERFIL(idPerfil));
    return response.data;
  },

  // Obtener productos por categoría
  getProductosByCategoria: async (categoriaId) => {
    const response = await apiClient.get(API_ENDPOINTS.PRODUCTOS.BY_CATEGORIA(categoriaId));
    return response.data;
  },

  // Obtener productos disponibles
  getProductosDisponibles: async () => {
    const response = await apiClient.get(API_ENDPOINTS.PRODUCTOS.DISPONIBLES);
    return response.data;
  },

  // Obtener producto por ID
  getProductoById: async (id) => {
    const response = await apiClient.get(API_ENDPOINTS.PRODUCTOS.BY_ID(id));
    return response.data;
  },

  // Crear producto
  createProducto: async (productoData) => {
    const response = await apiClient.post(API_ENDPOINTS.PRODUCTOS.BASE, productoData);
    return response.data;
  },

  // Actualizar producto
  updateProducto: async (id, productoData) => {
    const response = await apiClient.put(API_ENDPOINTS.PRODUCTOS.BY_ID(id), productoData);
    return response.data;
  },

  // Eliminar producto
  deleteProducto: async (id) => {
    const response = await apiClient.delete(API_ENDPOINTS.PRODUCTOS.BY_ID(id));
    return response.data;
  }
};


