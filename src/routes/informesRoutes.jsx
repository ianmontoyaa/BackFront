import { Routes, Route } from 'react-router-dom';
import RoleProtectedRoute from '../components/auth/RoleProtectedRoute';
import { RECURSOS } from '../services/permisosService';
import InformesWizard from '../pages/informes/InformesWizard';

export default function InformesRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <RoleProtectedRoute requiredPermission={RECURSOS.INFORMES}>
            <InformesWizard />
          </RoleProtectedRoute>
        }
      />
    </Routes>
  );
}
