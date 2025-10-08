import axios from 'axios';

// Configuración base para las peticiones HTTP
const API_BASE_URL =
  import.meta.env.VITE_API_URL || import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:8080';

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
    // Si el token ha expirado (401), limpiar almacenamiento
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// Enum de perfiles de usuario
export const USER_PROFILES = {
  ADMIN: 'ADMIN',
  TECNICO: 'TECNICO',
  PRESUPUESTAL: 'PRESUPUESTAL',
  GESTOR: 'GESTOR',
  MONITOR: 'MONITOR'
};

// Servicio de usuarios
export const userService = {
  // Registrar un nuevo usuario
  async register(userData) {
    try {
      // Nuevo payload esperado:
      // { nombre, apellidos, departamento, gerencia, password, nivel, roles: [], salario }
      const { nombre, apellidos, departamento, gerencia, password, nivel, roles, salario } = userData || {};

      // Validaciones básicas
      if (!nombre || !apellidos || !departamento || !gerencia || !password || nivel === undefined || !roles || !Array.isArray(roles) || roles.length === 0) {
        return {
          success: false,
          error: 'Faltan campos obligatorios en el registro'
        };
      }

      // Validar departamento (enum)
      const allowedDepartments = new Set(['DEIDE', 'DEGEI']);
      if (!allowedDepartments.has(departamento)) {
        return { success: false, error: 'Departamento inválido' };
      }

      // Validar gerencia (enum) - por ahora solo GECTI
      const allowedGerencias = new Set(['GECTI']);
      if (!allowedGerencias.has(gerencia)) {
        return { success: false, error: 'Gerencia inválida' };
      }

      // Validar roles
      const invalidRole = (roles || []).find(r => !Object.values(USER_PROFILES).includes(r));
      if (invalidRole) {
        return { success: false, error: `Rol inválido: ${invalidRole}` };
      }

      const payload = {
        nombre,
        apellidos,
        departamento,
        gerencia,
        password,
        nivel,
        roles,
        salario
      };

      const response = await apiClient.post('/auth/register', payload);

      return {
        success: true,
        data: response.data,
        message: 'Usuario registrado exitosamente'
      };
    } catch (error) {
      const msg = error.response?.data?.message || 'Error al registrar el usuario';
      return { success: false, error: msg };
    }
  },

  // Obtener lista de usuarios (para administradores)
  async getUsers() {
    try {
      const response = await apiClient.get('/api/user/read/all');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      const msg = error.response?.data?.message || 'Error al obtener la lista de usuarios';
      return { success: false, error: msg };
    }
  },

  // Obtener usuario por ID
  async getUserById(userId) {
    try {
      const response = await apiClient.get(`/api/user/read/${userId}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      const msg = error.response?.data?.message || 'Error al obtener el usuario';
      return { success: false, error: msg };
    }
  },

  // Actualizar usuario
  async updateUser(userId, userData) {
    try {
      const response = await apiClient.put(`/api/user/edit/${userId}`, userData);
      return {
        success: true,
        data: response.data,
        message: 'Usuario actualizado exitosamente'
      };
    } catch (error) {
      const msg = error.response?.data?.message || 'Error al actualizar el usuario';
      return { success: false, error: msg };
    }
  },

  // Eliminar usuario
  async deleteUser(userId) {
    try {
      await apiClient.delete(`/api/user/delete/${userId}`);
      return {
        success: true,
        message: 'Usuario eliminado exitosamente'
      };
    } catch (error) {
      const msg = error.response?.data?.message || 'Error al eliminar el usuario';
      return { success: false, error: msg };
    }
  },

  // Cambiar estado del usuario (activar/desactivar)
  async toggleUserStatus(userId, isActive) {
    try {
      const response = await apiClient.patch(`/users/${userId}/status`, { isActive });
      return {
        success: true,
        data: response.data,
        message: `Usuario ${isActive ? 'activado' : 'desactivado'} exitosamente`
      };
    } catch (error) {
      const msg = error.response?.data?.message || 'Error al cambiar el estado del usuario';
      return { success: false, error: msg };
    }
  }
};

export default userService;