// Configuración de la API
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    REGISTRO: '/auth/registro',
    REGISTRO_EMPRESA: '/auth/registro-empresa',
    ME: '/auth/me'
  },
  // Perfiles
  PERFILES: {
    BASE: '/perfiles',
    MIS_PERFILES: '/perfiles/mis-perfiles',
    BY_ID: (id) => `/perfiles/${id}`
  },
  // Productos
  PRODUCTOS: {
    BASE: '/productos',
    BY_ID: (id) => `/productos/${id}`,
    BY_PERFIL: (idPerfil) => `/productos/perfil/${idPerfil}`,
    BY_CATEGORIA: (categoriaId) => `/productos/categoria/${categoriaId}`,
    DISPONIBLES: '/productos/disponibles'
  },
  // Pedidos
  PEDIDOS: {
    BASE: '/pedidos',
    BY_ID: (id) => `/pedidos/${id}`,
    MIS_PEDIDOS: '/pedidos/mis-pedidos',
    BY_PERFIL: (idPerfil) => `/pedidos/perfil/${idPerfil}`,
    UPDATE_ESTADO: (id) => `/pedidos/${id}/estado`
  },
  // Categorías
  CATEGORIAS: {
    BASE: '/categorias',
    BY_ID: (id) => `/categorias/${id}`
  },
  // Subcategorías
  SUBCATEGORIAS: {
    BASE: '/subcategorias',
    BY_ID: (id) => `/subcategorias/${id}`,
    BY_CATEGORIA: (categoriaId) => `/subcategorias?categoriaId=${categoriaId}`
  },
  // Chat
  CHAT: {
    CREAR_O_OBTENER: '/chat/crear-o-obtener',
    MIS_CHATS: '/chat/mis-chats',
    BY_ID: (id) => `/chat/${id}`,
    ENVIAR_MENSAJE: (chatId) => `/chat/${chatId}/mensaje`
  },
  // Ciudades
  CIUDADES: {
    BASE: '/ciudades',
    BY_ID: (id) => `/ciudades/${id}`
  },
  // Planes
  PLANES: {
    BASE: '/planes',
    BY_ID: (id) => `/planes/${id}`
  },
  // Empresas
  EMPRESAS: {
    BASE: '/empresas',
    BY_ID: (id) => `/empresas/${id}`,
    ACTIVAR: (id) => `/empresas/${id}/activar`,
    SUSPENDER: (id) => `/empresas/${id}/suspender`
  },
  // Suscripciones
  SUSCRIPCIONES: {
    BASE: '/suscripciones',
    MI_SUSCRIPCION: '/suscripciones/mi-suscripcion',
    MIS_SUSCRIPCIONES: '/suscripciones/mis-suscripciones',
    BY_ID: (id) => `/suscripciones/${id}`,
    RENOVAR: (id) => `/suscripciones/${id}/renovar`,
    CANCELAR: (id) => `/suscripciones/${id}/cancelar`
  }
};


