import axios from 'axios';

// Configuración base para las peticiones HTTP
const API_BASE_URL =
  import.meta.env.VITE_API_URL || import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:8080';

// Utilidades
const isValidJWT = (token) => {
  return token && typeof token === 'string' && token.split('.').length === 3;
};

const clearAuthData = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  // Limpiar también datos de la aplicación
  localStorage.removeItem('informes-cargo-data');
};

// Crear instancia de axios con configuración predeterminada
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token JWT a las peticiones
apiClient.interceptors.request.use(
  (config) => {
    // No enviar token en rutas públicas exactas
    const publicRoutes = new Set(['/auth/login', '/auth/register']);
    const path = (config.url || '').split('?')[0];
    const isPublicRoute = publicRoutes.has(path);

    if (!isPublicRoute) {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejar respuestas y errores
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si el token ha expirado (401), limpiamos el almacenamiento
    if (error.response?.status === 401) {
      clearAuthData();
    }
    return Promise.reject(error);
  }
);

// Servicio de autenticación
export const authService = {
  // Login del usuario
  async login(credentials) {
    try {
  const { username, password } = credentials || {};
      const response = await apiClient.post('/auth/login', { username, password });
      const token = response.data.response;

      if (!isValidJWT(token)) {
        return {
          success: false,
          error: 'Token inválido recibido del servidor'
        };
      }

      localStorage.setItem('authToken', token);
      return {
        success: true,
        data: { token }
      };
    } catch (error) {
  const msg = error.response?.data?.message || 'Error en el login';
  return { success: false, error: msg };
    }
  },

  // Logout del usuario
  async logout() {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refreshToken });
      }
    } catch (error) {
      console.error('Error en logout:', error);
    } finally {
      clearAuthData();
    }
  },


  
  // Verificar si el usuario está autenticado
  async isAuthenticated() {
    try {
      const token = localStorage.getItem('authToken');
      
      if (!isValidJWT(token)) {
        return false;
      }

      // Verificar si el token ha expirado localmente antes de hacer la petición
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const payload = JSON.parse(jsonPayload);
        
        // Si el token ha expirado, no hacer petición al servidor
        if (payload.exp && payload.exp * 1000 < Date.now()) {
          clearAuthData();
          return false;
        }
      } catch (decodeError) {
        console.error('Error decodificando token:', decodeError);
        clearAuthData();
        return false;
      }

      // Intentar validar con el servidor, pero si falla, usar validación local
      try {
        const response = await apiClient.get('/auth/validateToken');
        
        if (response.data === true || response.data.success === true) {
          return true;
        }
        return false;
      } catch (serverError) {
        // Si el servidor no está disponible o el endpoint no existe,
        // usar validación local basada en la expiración del token
        console.warn('Servidor no disponible para validación, usando validación local');
        return true; // El token es válido localmente
      }
      
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuthData();
      } else {
        console.error('Error validando token:', error);
      }
      return false;
    }
  },

  getCurrentUser() {
    const user = localStorage.getItem('user');
    if (!user) return null;
    
    try {
      return JSON.parse(user);
    } catch (error) {
      console.error('Error parsing user data:', error);
      localStorage.removeItem('user');
      return null;
    }
  },

};

export default authService;
