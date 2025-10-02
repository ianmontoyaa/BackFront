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
      if (error.code === 'ERR_NETWORK') {
        console.warn('No se puede conectar al servidor. Funcionando en modo offline.');
      } else if (error.response?.status === 404) {
        console.warn('Endpoint /api/actividades/names no encontrado. Funcionando en modo offline.');
      } else if (error.response?.status === 500) {
        console.warn('Error del servidor al obtener actividades. Funcionando en modo offline.');
      } else {
        console.warn('Error al obtener actividades:', error.message);
      }
      
      // Retornar datos mock para testing cuando la API no esté disponible
      console.warn('Usando datos mock para actividades debido a error en API');
      return [
        { nombre: 'Análisis de requerimientos' },
        { nombre: 'Diseño de arquitectura' },
        { nombre: 'Desarrollo de software' },
        { nombre: 'Pruebas unitarias' },
        { nombre: 'Pruebas de integración' },
        { nombre: 'Documentación técnica' },
        { nombre: 'Revisión de código' },
        { nombre: 'Implementación en producción' },
        { nombre: 'Mantenimiento y soporte' },
        { nombre: 'Capacitación de usuarios' }
      ];
    }
  }
};
