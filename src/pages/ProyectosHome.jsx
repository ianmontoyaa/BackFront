import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProyectoList from '../components/proyectos/ProyectoList';
import proyectosService from '../services/proyectosService';

export default function ProyectosHome() {
  const [proyectos, setProyectos] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProyectos();
  }, []);

  const loadProyectos = async () => {
    setLoading(true);
    const result = await proyectosService.getProyectos();
    if (result.success) {
      setProyectos(result.data);
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="loading-text">Cargando proyectos...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  // Ordenar por estado en una única secuencia (sin separar por secciones)
  const estadoOrder = [
    'EN_PROCESO',
    'PLANIFICADO',
    'PENDIENTE',
    'PAUSADO',
    'CANCELADO',
    'COMPLETADO',
  ];
  const orderIndex = (estado) => {
    const idx = estadoOrder.indexOf(estado);
    return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
  };

  const proyectosFiltrados = proyectos.filter(p => {
    if (!query) return true;
    const q = query.toLowerCase();
    const nombre = (p.nombre || '').toString().toLowerCase();
    const estado = (p.estado || '').toString().toLowerCase();
    const departamento = (p.departamento || '').toString().toLowerCase();
    return nombre.includes(q) || estado.includes(q) || departamento.includes(q);
  });

  // Sort estable: primero por estado según orden definido y luego por nombre para consistencia
  const proyectosOrdenados = [...proyectosFiltrados].sort((a, b) => {
    const byEstado = orderIndex(a.estado) - orderIndex(b.estado);
    if (byEstado !== 0) return byEstado;
    const an = (a.nombre || '').toString().toLowerCase();
    const bn = (b.nombre || '').toString().toLowerCase();
    return an.localeCompare(bn, 'es');
  });

  return (
    <div className="proyectos-home">
      <div className="proyectos-search-row">
        <input
          type="search"
          placeholder="Buscar proyectos por nombre.."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="proyectos-search"
          aria-label="Buscar proyectos"
        />
        <Link to="/proyectos/nuevo" className="btn-primary-inline proyectos-new-btn">
          Nuevo Proyecto
        </Link>
      </div>

      <div className="proyectos-header">
        <h1>Gestión de Proyectos</h1>
      </div>
      
      <div className="proyectos-content">
        {Array.isArray(proyectos) && proyectos.length === 0 && (
          <div className="empty-state">
            <p>No hay proyectos disponibles</p>
          </div>
        )}

        <ProyectoList proyectos={proyectosOrdenados} />
      </div>
    </div>
  );
}
