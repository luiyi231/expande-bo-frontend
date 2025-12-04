import apiClient from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';

export const pedidoService = {
  // Crear pedido
  createPedido: async (pedidoData) => {
    const response = await apiClient.post(API_ENDPOINTS.PEDIDOS.BASE, pedidoData);
    return response.data;
  },

  // Obtener mis pedidos
  getMisPedidos: async () => {
    const response = await apiClient.get(API_ENDPOINTS.PEDIDOS.MIS_PEDIDOS);
    return response.data;
  },

  // Obtener pedidos por perfil comercial
  getPedidosByPerfil: async (idPerfil) => {
    const response = await apiClient.get(API_ENDPOINTS.PEDIDOS.BY_PERFIL(idPerfil));
    return response.data;
  },

  // Obtener pedido por ID
  getPedidoById: async (id) => {
    const response = await apiClient.get(API_ENDPOINTS.PEDIDOS.BY_ID(id));
    return response.data;
  },

  // Actualizar estado del pedido
  updateEstado: async (id, nuevoEstado) => {
    const response = await apiClient.put(API_ENDPOINTS.PEDIDOS.UPDATE_ESTADO(id), {
      estado: nuevoEstado
    });
    return response.data;
  }
};


