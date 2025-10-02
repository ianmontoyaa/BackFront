import axios from 'axios';

const getApiConfig = () => {
  const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:8080';
  const token = localStorage.getItem('authToken');
  
  return {
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    },
    timeout: 10000
  };
};

export const informesService = {
  async getActividadesByProjects(projectIds) {
    try {
      if (!projectIds || projectIds.length === 0) {
        throw new Error('No hay proyectos seleccionados');
      }

      const config = getApiConfig();
      const response = await axios.post(
        `${config.baseURL}/api/objetivos/informeSemanal/list-actividades`,
        { id: projectIds },
        {
          headers: config.headers,
          timeout: config.timeout
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error cargando actividades:', error);
      throw new Error(error.response?.data?.message || error.message || 'Error al cargar las actividades');
    }
  }
};