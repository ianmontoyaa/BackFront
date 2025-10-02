import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:8080';

// Crear instancia de axios para semanas
const semanasClient = axios.create({
  baseURL: `${API_BASE_URL}`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token JWT
semanasClient.interceptors.request.use(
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

// Interceptor para manejar errores de autenticación
semanasClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

const semanasService = {
  /**
   * Obtener las horas máximas permitidas para una semana específica
   * @param {number} numeroSemana - Número de la semana (1-53)
   * @returns {Promise<{success: boolean, data?: number, error?: string}>}
   */
  async getHorasMaximasSemana(numeroSemana) {
    try {
      const response = await semanasClient.get(`/semanas/horas/${numeroSemana}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error al obtener horas máximas de la semana:', error);
      
      let errorMessage = 'Error al consultar las horas máximas de la semana';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      return {
        success: false,
        error: errorMessage
      };
    }
  }
};

export default semanasService;