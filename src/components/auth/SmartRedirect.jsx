import { Navigate } from 'react-router-dom';
import { usePermisos } from './RoleProtectedRoute';
import { RECURSOS } from '../../services/permisosService';

/**
 * Componente que redirige inteligentemente según los permisos del usuario
 */
const SmartRedirect = () => {
  const { hasPermiso, isAdministrador } = usePermisos();

  // Los administradores siempre van a inicio
  if (isAdministrador()) {
    return <Navigate to="/inicio" replace />;
  }

  // Priorizar según los permisos disponibles
  if (hasPermiso(RECURSOS.PROYECTOS)) {
    return <Navigate to="/proyectos" replace />;
  }
  
  if (hasPermiso(RECURSOS.INFORMES)) {
    return <Navigate to="/informes" replace />;
  }
  
  // Fallback por defecto
  return <Navigate to="/inicio" replace />;
};

export default SmartRedirect;