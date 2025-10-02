import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
const LoginPage = lazy(() => import('../pages/LoginPage'));
const NuevoInicio = lazy(() => import('../pages/NuevoInicio'));
const ProyectosHome = lazy(() => import('../pages/ProyectosHome'));
const ProyectoForm = lazy(() => import('../pages/proyectos/ProyectoForm'));
const NuevoProyectoWizard = lazy(() => import('../pages/proyectos/NuevoProyectoWizard'));
const ProyectoDetalle = lazy(() => import('../pages/proyectos/ProyectoDetalle'));
const EditarProyectoWizard = lazy(() => import('../pages/proyectos/EditarProyectoWizard'));
const InformesWizard = lazy(() => import('../pages/informes/InformesWizard'));
const Notificaciones = lazy(() => import('../pages/Notificaciones'));
import ProtectedRoute from '../components/auth/ProtectedRoute';
import RoleProtectedRoute from '../components/auth/RoleProtectedRoute';
import SmartRedirect from '../components/auth/SmartRedirect';
import MainLayout from '../layout/MainLayout';
import { RECURSOS, CARGOS } from '../services/permisosService';

export default function AppRoutes() {
  return (
    <Suspense fallback={<div className="loading-text">Cargando...</div>}>
      <Routes>
        {/* Pública */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protegida con layout y rutas anidadas */}
        <Route element={<ProtectedRoute />}> 
          <Route element={<MainLayout />}> 
            {/* Inicio - Accesible para todos los usuarios autenticados */}
            <Route path="/inicio" element={<NuevoInicio />} />
            
            {/* Proyectos - Con permisos diferenciados */}
            <Route path="/proyectos">
              <Route 
                index 
                element={
                  <RoleProtectedRoute requiredPermission={RECURSOS.PROYECTOS}>
                    <ProyectosHome />
                  </RoleProtectedRoute>
                } 
              />
              <Route 
                path="nuevo" 
                element={
                  <RoleProtectedRoute requiredPermission={RECURSOS.PROYECTOS_CREAR}>
                    <NuevoProyectoWizard />
                  </RoleProtectedRoute>
                } 
              />
              <Route 
                path="nuevo-simple" 
                element={
                  <RoleProtectedRoute requiredPermission={RECURSOS.PROYECTOS_CREAR}>
                    <ProyectoForm />
                  </RoleProtectedRoute>
                } 
              />
              <Route 
                path=":id" 
                element={
                  <RoleProtectedRoute requiredPermission={RECURSOS.PROYECTOS_VER}>
                    <ProyectoDetalle />
                  </RoleProtectedRoute>
                } 
              />
              <Route 
                path=":id/editar" 
                element={
                  <RoleProtectedRoute requiredPermission={RECURSOS.PROYECTOS_EDITAR}>
                    <EditarProyectoWizard />
                  </RoleProtectedRoute>
                } 
              />
            </Route>
            
            {/* Informes - Con permisos diferenciados */}
            <Route path="/informes">
              <Route 
                index 
                element={
                  <RoleProtectedRoute requiredPermission={RECURSOS.INFORMES}>
                    <InformesWizard />
                  </RoleProtectedRoute>
                } 
              />
            </Route>

            {/* Notificaciones - Accesible para todos los usuarios autenticados */}
            <Route path="/notificaciones" element={<Notificaciones />} />
            
            <Route path="/" element={<SmartRedirect />} />
            <Route path="*" element={<SmartRedirect />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
