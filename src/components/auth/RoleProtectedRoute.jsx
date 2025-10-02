import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContextBase';
import permisosService from '../../services/permisosService';
import './RoleProtectedRoute.css';

/**
 * Componente que protege rutas basado en permisos/cargos del usuario
 */
const RoleProtectedRoute = ({ 
  children, 
  requiredPermission = null,
  requiredCargo = null,
  fallbackPath = '/inicio',
  showUnauthorized = true 
}) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Verificando permisos...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // (No debug) - permisos evaluados a continuación

  // Si se especifica un cargo requerido
  if (requiredCargo && !permisosService.hasCargo(requiredCargo)) {
    if (showUnauthorized) {
      return (
        <div className="unauthorized-container">
          <div className="unauthorized-message">
            <h2>Acceso Denegado</h2>
            <p>No tienes los permisos necesarios para acceder a esta página.</p>
            <p>Se requiere el cargo: <strong>{requiredCargo}</strong></p>
            <button onClick={() => window.history.back()}>Volver</button>
          </div>
        </div>
      );
    }
    return <Navigate to={fallbackPath} replace />;
  }

  // Si se especifica un permiso requerido
  if (requiredPermission && !permisosService.hasPermiso(requiredPermission)) {
    if (showUnauthorized) {
      return (
        <div className="unauthorized-container">
          <div className="unauthorized-message">
            <h2>Acceso Denegado</h2>
            <p>No tienes los permisos necesarios para acceder a esta página.</p>
            <button onClick={() => window.history.back()}>Volver</button>
          </div>
        </div>
      );
    }
    return <Navigate to={fallbackPath} replace />;
  }

  // Si no se especifica permiso/cargo, verificar ruta automáticamente
  if (!requiredPermission && !requiredCargo) {
    const canAccess = permisosService.canAccessRoute(location.pathname);
    if (!canAccess) {
      if (showUnauthorized) {
        return (
          <div className="unauthorized-container">
            <div className="unauthorized-message">
              <h2>Acceso Denegado</h2>
              <p>No tienes permisos para acceder a esta sección.</p>
              <button onClick={() => window.history.back()}>Volver</button>
            </div>
          </div>
        );
      }
      return <Navigate to={fallbackPath} replace />;
    }
  }

  // Usuario tiene permisos, mostrar contenido
  return children ? children : <Outlet />;
};

/**
 * Hook para verificar permisos en componentes
 */
export const usePermisos = () => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return {
      hasPermiso: () => false,
      hasCargo: () => false,
      isAdministrador: () => false,
      getUserInfo: () => null,
      canAccessRoute: () => false
    };
  }

  return {
    hasPermiso: (permiso) => {
      try {
        return permisosService.hasPermiso(permiso);
      } catch (error) {
        console.error('Error checking permission:', error);
        return false;
      }
    },
    hasCargo: (cargo) => {
      try {
        return permisosService.hasCargo(cargo);
      } catch (error) {
        console.error('Error checking cargo:', error);
        return false;
      }
    },
    isAdministrador: () => {
      try {
        return permisosService.isAdministrador();
      } catch (error) {
        console.error('Error checking admin status:', error);
        return false;
      }
    },
    getUserInfo: () => {
      try {
        return permisosService.getUserInfo();
      } catch (error) {
        console.error('Error getting user info:', error);
        return null;
      }
    },
    canAccessRoute: (ruta) => {
      try {
        return permisosService.canAccessRoute(ruta);
      } catch (error) {
        console.error('Error checking route access:', error);
        return false;
      }
    }
  };
};

/**
 * Componente para mostrar contenido condicionalmente basado en permisos
 */
export const ConditionalRender = ({ 
  requiredPermission = null, 
  requiredCargo = null, 
  fallback = null,
  children 
}) => {
  const { hasPermiso, hasCargo, isAdministrador } = usePermisos();
  
  // Administrador ve todo
  if (isAdministrador()) return children;
  
  // Verificar cargo específico
  if (requiredCargo && !hasCargo(requiredCargo)) {
    return fallback;
  }
  
  // Verificar permiso específico
  if (requiredPermission && !hasPermiso(requiredPermission)) {
    return fallback;
  }
  
  return children;
};

export default RoleProtectedRoute;