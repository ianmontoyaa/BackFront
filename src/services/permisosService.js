const decodeJWT = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decodificando JWT:', error);
    return null;
  }
};

// Definición de cargos y sus permisos
const CARGOS = {
  ADMINISTRADOR: 'ADMINISTRADOR',
  ADMIN: 'ADMIN', // Alias para administrador
  DIRECTOR: 'DIRECTOR',
  COORDINADOR: 'COORDINADOR',
  INVESTIGADOR: 'INVESTIGADOR',
  AUXILIAR: 'AUXILIAR',
  TECNICO: 'TECNICO',
  PRESUPUESTAL: 'PRESUPUESTAL',
  GESTOR: 'GESTOR' // Nuevo rol: Solo acceso a proyectos
};

// Definición de módulos/recursos del sistema
const RECURSOS = {
  INICIO: 'INICIO',
  PROYECTOS: 'PROYECTOS',
  PROYECTOS_CREAR: 'PROYECTOS_CREAR',
  PROYECTOS_EDITAR: 'PROYECTOS_EDITAR',
  PROYECTOS_VER: 'PROYECTOS_VER',
  INFORMES: 'INFORMES',
  INFORMES_CREAR: 'INFORMES_CREAR',
  INFORMES_VER: 'INFORMES_VER',
  USUARIOS: 'USUARIOS',
  USUARIOS_CREAR: 'USUARIOS_CREAR',
  USUARIOS_VER: 'USUARIOS_VER',
  USUARIOS_EDITAR: 'USUARIOS_EDITAR',
  CONFIGURACION: 'CONFIGURACION'
};

// Matriz de permisos: cargo -> recursos permitidos
const PERMISOS_POR_CARGO = {
  [CARGOS.ADMIN]: [
    RECURSOS.INICIO,
    RECURSOS.PROYECTOS,
    RECURSOS.PROYECTOS_CREAR,
    RECURSOS.PROYECTOS_EDITAR,
    RECURSOS.PROYECTOS_VER,
    RECURSOS.INFORMES,
    RECURSOS.INFORMES_CREAR,
    RECURSOS.INFORMES_VER,
    RECURSOS.USUARIOS,
    RECURSOS.USUARIOS_CREAR,
    RECURSOS.USUARIOS_VER,
    RECURSOS.USUARIOS_EDITAR,
    RECURSOS.CONFIGURACION
  ],
  [CARGOS.TECNICO]: [
 
    RECURSOS.INFORMES,
    RECURSOS.INFORMES_CREAR,
    RECURSOS.INFORMES_VER
  ],
  [CARGOS.PRESUPUESTAL]: [
    RECURSOS.INFORMES,
    RECURSOS.INFORMES_CREAR,
    RECURSOS.INFORMES_VER
  ],
  [CARGOS.GESTOR]: [
    RECURSOS.INICIO,
    RECURSOS.PROYECTOS,
    RECURSOS.PROYECTOS_CREAR,
    RECURSOS.PROYECTOS_EDITAR,
    RECURSOS.PROYECTOS_VER
  ]
};

export const permisosService = {

  getUserCargos() {
    const token = localStorage.getItem('authToken');
    if (!token) return [];

    const payload = decodeJWT(token);
    if (!payload) return [];

    let rawCargos = payload.authorities || payload.cargos || payload.roles || [];
    
    if (!Array.isArray(rawCargos)) {
      rawCargos = [rawCargos];
    }

    const normalizedCargos = rawCargos.map(cargo => {
      let s = '';
      if (typeof cargo === 'string') {
        s = cargo;
      } else if (cargo && typeof cargo === 'object' && cargo.authority) {
        s = cargo.authority;
      } else {
        s = String(cargo || '');
      }

      if (typeof s === 'string') {
        s = s.trim();
        if (s.startsWith('ROLE_')) s = s.substring(5);
        s = s.toUpperCase();
      }
      return s;
    }).filter(Boolean); 

    return normalizedCargos;
  },

 
  hasCargo(cargo) {
    const userCargos = this.getUserCargos();
    return userCargos.includes(cargo);
  },


  isAdministrador() {
    const userCargos = this.getUserCargos();
    return userCargos.includes(CARGOS.ADMIN) || userCargos.includes(CARGOS.ADMINISTRADOR);
  },

  getUserPermisos() {
    const userCargos = this.getUserCargos();
    const permisos = new Set();

    userCargos.forEach(cargo => {
      const cargosPermitidos = PERMISOS_POR_CARGO[cargo] || [];
      cargosPermitidos.forEach(permiso => permisos.add(permiso));
    });

    return Array.from(permisos);
  },

  hasPermiso(recurso) {
    // Administrador siempre tiene acceso
    const isAdmin = this.isAdministrador();
    if (isAdmin) {
      return true;
    }
    
    const userPermisos = this.getUserPermisos();
    const hasAccess = userPermisos.includes(recurso);
    
    
    return hasAccess;
  },

  canAccessRoute(ruta) {
    if (this.isAdministrador()) return true;

    const rutaARecurso = {
      '/inicio': RECURSOS.INICIO,
      '/proyectos': RECURSOS.PROYECTOS,
      '/proyectos/nuevo': RECURSOS.PROYECTOS_CREAR,
      '/informes': RECURSOS.INFORMES,
    };

    const recurso = rutaARecurso[ruta];
    if (!recurso) return false;

    return this.hasPermiso(recurso);
  },

  getUserInfo() {
    const token = localStorage.getItem('authToken');
    if (!token) return null;

    const payload = decodeJWT(token);
    if (!payload) return null;

    return {
      username: payload.username || payload.preferred_username || payload.sub,
      name: payload.name || payload.nombre,
      email: payload.email,
      cargos: this.getUserCargos(),
      permisos: this.getUserPermisos()
    };
  }
};

export { CARGOS, RECURSOS };
export default permisosService;