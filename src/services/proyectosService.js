import axios from 'axios';
const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:8080';


const proyectosClient = axios.create({
  baseURL: `${API_BASE_URL}/api/proyectos`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token JWT
proyectosClient.interceptors.request.use(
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

proyectosClient.interceptors.response.use(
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

const proyectosService = {
  // Obtener todos los proyectos
  async getProyectos() {
    try {
      const response = await proyectosClient.get('/read/all');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Error al obtener proyectos'
      };
    }
  },

  // Obtener proyecto por ID
  async getProyectoById(id) {
    try {
      const response = await proyectosClient.get(`/read/${id}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Error al obtener proyecto'
      };
    }
  },

  // Crear nuevo proyecto
  async createProyecto(proyectoData) {
    try {
      const response = await proyectosClient.post('/', proyectoData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Error al crear proyecto'
      };
    }
  },

  // Crear proyecto desde el wizard (alias para compatibilidad)
  async crearProyecto(proyectoData) {
    return this.createProyecto(proyectoData);
  },

  // Actualizar proyecto
  async updateProyecto(id, proyectoData) {
    try {
      const response = await proyectosClient.put(`/edit/${id}`, proyectoData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Error al actualizar proyecto'
      };
    }
  },

  // Eliminar proyecto
  async deleteProyecto(id) {
    try {
      await proyectosClient.delete(`/${id}`);
      return {
        success: true
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Error al eliminar proyecto'
      };
    }
  },

  // Crear proyecto completo con objetivos y actividades
  async createFullProject(projectData) {
    try {
      
      const response = await proyectosClient.post('/createfullproyect', projectData);
      
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error en createFullProject:', error);
      
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Error al crear proyecto completo'
      };
    }
  },

  // Obtener nombres de proyectos para validación de unicidad
  async getProjectNames() {
    try {
      const response = await proyectosClient.get('/read/names');
      return response.data;
    } catch (error) {
      console.error('Error al obtener nombres de proyectos:', error);
      throw error;
    }
  },

  // Obtener información básica de proyectos para informes
  async getBasicInfo() {
    try {
      // Primero intentamos con el endpoint específico
      const response = await proyectosClient.get('/read/basicinfo');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      try {
        const response = await proyectosClient.get('/read/all');
        return {
          success: true,
          data: response.data
        };
      } catch (fallbackError) {
        console.error('Error al obtener información básica de proyectos:', fallbackError);
        return {
          success: false,
          error: fallbackError.response?.data?.message || 'Error al obtener información básica de proyectos'
        };
      }
    }
  },

  // Obtener información completa del proyecto con objetivos y actividades
  async getProjectDetails(id) {
    try {
      const response = await proyectosClient.get(`/read/allinfo/${id}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error al obtener detalles del proyecto:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al obtener detalles del proyecto'
      };
    }
  },

  // Obtener distribución de presupuesto por proyecto ID
  async getDistribucionPresupuesto(proyectoId) {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/distribucion-presupuesto/readbyproyectoid/${proyectoId}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        timeout: 10000
      });
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      if (error.response?.status === 404) {
        return {
          success: true,
          data: null 
        };
      }
      
      console.error('Error al obtener distribución de presupuesto:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al obtener distribución de presupuesto'
      };
    }
  }
,

  async saveDistribucionPresupuesto(proyectoId, distribucionPayload) {

      try {

  const normalized = {
    idProyecto: Number(proyectoId),
    personal: Number(distribucionPayload.personal) || 0.0,
    papeleria: Number(distribucionPayload.papeleria) || 0.0,
    transporte: Number(distribucionPayload.transporte) || 0.0,
    asesoria: Number(distribucionPayload.asesoria) || 0.0,
    materiales: Number(distribucionPayload.materiales) || 0.0,
    otros: Number(distribucionPayload.otros) || 0.0,
  };

  // Agregar distribución mensual si está presente en el payload
  if (distribucionPayload.distribucionMensual) {
    normalized.distribucionMes = distribucionPayload.distribucionMensual;
  }

  const body = normalized;

        const response2 = await axios.post(`${API_BASE_URL}/api/distribucion-presupuesto/create`, body, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          },
          timeout: 10000
        });
        return { success: true, data: response2.data };
      } catch (err2) {
        console.error('❌ Error al guardar distribución de presupuesto:', err2);
        const status = err2.response?.status;
        const body = err2.response?.data;
        return {
          success: false,
          error: err2.response?.data?.message || err2.message || 'Error al guardar distribución de presupuesto',
          status,
          body
        };
      }
    }
  ,

  // Obtener datos de progreso (actividades y avances) para el gráfico de avance
  async getProyectoProgress(proyectoId) {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/graficos/progress/${proyectoId}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        timeout: 10000
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ Error al obtener progreso del proyecto:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al obtener progreso del proyecto'
      };
    }
  },

  // Obtener comparación de distribución vs cargos por rubros
  async getBudgetDistributionComparison(proyectoId) {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/graficos/Distribution-Comparation/${proyectoId}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        timeout: 10000
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ Error al obtener comparación de distribución de presupuesto:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al obtener comparación de distribución de presupuesto'
      };
    }
  },

  // Editar proyecto completo con el formato específico
  async editFullProject(proyectoId, projectData) {
    try {
      const response = await proyectosClient.put(`/editfull/${proyectoId}`, projectData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error al editar proyecto completo:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Error al editar el proyecto'
      };
    }
  }
  
}

export default proyectosService;

// Exportar funciones individuales para facilitar el uso
export const { 
  getProyectos, 
  getProyectoById, 
  createProyecto, 
  crearProyecto,
  updateProyecto, 
  deleteProyecto,
  createFullProject,
  getProjectNames,
  getProjectDetails,
  getDistribucionPresupuesto
  ,saveDistribucionPresupuesto
  ,getProyectoProgress
  ,getBudgetDistributionComparison
  ,editFullProject
} = proyectosService;
