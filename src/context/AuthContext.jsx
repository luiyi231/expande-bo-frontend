import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar si hay un usuario guardado al cargar la app
    const storedUser = authService.getStoredUser();
    if (storedUser && authService.isAuthenticated()) {
      setUser(storedUser);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const authData = await authService.login(email, password);
      
      // Verificar que recibimos los datos necesarios
      if (!authData || !authData.token || !authData.usuarioId) {
        return {
          success: false,
          message: 'Error: Respuesta inválida del servidor'
        };
      }
      
      authService.saveAuth(authData);
      setUser({
        usuarioId: authData.usuarioId,
        email: authData.email,
        nombre: authData.nombre,
        rol: authData.rol,
        empresaId: authData.empresaId
      });
      return { success: true };
    } catch (error) {
      console.error('Error en login:', error);
      
      // Manejar diferentes tipos de errores
      if (error.response) {
        // Error de respuesta del servidor
        const message = error.response.data?.message || 
                       (error.response.status === 401 ? 'Credenciales incorrectas' : 
                        error.response.status === 500 ? 'Error del servidor. Intenta más tarde.' :
                        'Error al iniciar sesión');
        return {
          success: false,
          message: message
        };
      } else if (error.request) {
        // Error de red - no se recibió respuesta
        return {
          success: false,
          message: 'Error de conexión. Verifica que el servidor esté funcionando.'
        };
      } else {
        // Otro tipo de error
        return {
          success: false,
          message: error.message || 'Error al iniciar sesión'
        };
      }
    }
  };

  const registro = async (userData) => {
    try {
      const authData = await authService.registro(userData);
      authService.saveAuth(authData);
      setUser({
        usuarioId: authData.usuarioId,
        email: authData.email,
        nombre: authData.nombre,
        rol: authData.rol,
        empresaId: authData.empresaId
      });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error al registrarse'
      };
    }
  };

  const registroEmpresa = async (empresaData) => {
    try {
      const authData = await authService.registroEmpresa(empresaData);
      authService.saveAuth(authData);
      setUser({
        usuarioId: authData.usuarioId,
        email: authData.email,
        nombre: authData.nombre,
        rol: authData.rol,
        empresaId: authData.empresaId
      });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error al registrar empresa'
      };
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const isAdmin = () => user?.rol === 'Administrador';
  const isEmpresa = () => user?.rol === 'Empresa';
  const isCliente = () => user?.rol === 'Cliente';

  const value = {
    user,
    loading,
    login,
    registro,
    registroEmpresa,
    logout,
    isAuthenticated: !!user,
    isAdmin,
    isEmpresa,
    isCliente
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};


