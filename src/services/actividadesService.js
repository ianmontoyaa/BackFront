import axios from 'axios';

// Configuración base para las peticiones HTTP
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 
  import.meta.env.VITE_REACT_APP_API_URL || 
  import.meta.env.VITE_API_BASE_URL || 
  'http://localhost:8080';

// Crear instancia de axios con configuración predeterminada
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token de autenticación
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const actividadesService = {
  async getActividadesNames() {
    try {
      const response = await apiClient.get('/api/actividades/names');
      
      if (!Array.isArray(response.data)) {
        console.warn('La respuesta del API no es un array válido');
        return [];
      }

      return response.data;
    } catch (error) {
      console.warn('Error al obtener nombres de actividades, devolviendo arreglo vacío:', error?.message || error);
      return [];
    }
  }
};
