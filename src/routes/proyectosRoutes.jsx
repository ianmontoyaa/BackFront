import { Routes, Route } from 'react-router-dom';
import ProyectosHome from '../pages/ProyectosHome';
import ProyectoForm from '../pages/proyectos/ProyectoForm';
import ProyectoDetalle from '../pages/proyectos/ProyectoDetalle';
import NuevoProyectoWizard from '../pages/proyectos/NuevoProyectoWizard';
import EditarProyectoWizard from '../pages/proyectos/EditarProyectoWizard';

export default function ProyectosRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ProyectosHome />} />
      <Route path="/nuevo" element={<NuevoProyectoWizard />} />
      <Route path="/nuevo-simple" element={<ProyectoForm />} />
      <Route path="/:id/editar" element={<EditarProyectoWizard />} />
      <Route path="/:id" element={<ProyectoDetalle />} />
    </Routes>
  );
}
