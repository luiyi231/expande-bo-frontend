import apiClient from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';

export const suscripcionService = {
  // Obtener la suscripción activa de la empresa
  getMiSuscripcion: async () => {
    const response = await apiClient.get(API_ENDPOINTS.SUSCRIPCIONES.MI_SUSCRIPCION);
    return response.data;
  },

  // Obtener todas las suscripciones de la empresa
  getMisSuscripciones: async () => {
    const response = await apiClient.get(API_ENDPOINTS.SUSCRIPCIONES.MIS_SUSCRIPCIONES);
    return response.data;
  },

  // Obtener suscripción por ID
  getSuscripcionById: async (id) => {
    const response = await apiClient.get(API_ENDPOINTS.SUSCRIPCIONES.BY_ID(id));
    return response.data;
  },

  // Crear una nueva suscripción (adquirir un plan)
  crearSuscripcion: async (planId, empresaId = null) => {
    const data = { planId };
    if (empresaId) {
      data.empresaId = empresaId;
    }
    const response = await apiClient.post(API_ENDPOINTS.SUSCRIPCIONES.BASE, data);
    return response.data;
  },

  // Renovar una suscripción existente
  renovarSuscripcion: async (id) => {
    const response = await apiClient.put(API_ENDPOINTS.SUSCRIPCIONES.RENOVAR(id));
    return response.data;
  },

  // Cancelar una suscripción
  cancelarSuscripcion: async (id) => {
    const response = await apiClient.put(API_ENDPOINTS.SUSCRIPCIONES.CANCELAR(id));
    return response.data;
  },

  // Eliminar una suscripción (solo admin)
  eliminarSuscripcion: async (id) => {
    const response = await apiClient.delete(API_ENDPOINTS.SUSCRIPCIONES.BY_ID(id));
    return response.data;
  }
};

