import { Routes, Route } from 'react-router-dom';
import RoleProtectedRoute from '../components/auth/RoleProtectedRoute';
import { RECURSOS } from '../services/permisosService';
import UsuariosHome from '../pages/usuarios/UsuariosHome';
import RegistroUsuarioPage from '../pages/usuarios/RegistroUsuarioPage';

export default function UsuariosRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <RoleProtectedRoute requiredPermission={RECURSOS.USUARIOS}>
            <UsuariosHome />
          </RoleProtectedRoute>
        }
      />
      <Route
        path="/registro"
        element={
          <RoleProtectedRoute requiredPermission={RECURSOS.USUARIOS_CREAR}>
            <RegistroUsuarioPage />
          </RoleProtectedRoute>
        }
      />
    </Routes>
  );
}
