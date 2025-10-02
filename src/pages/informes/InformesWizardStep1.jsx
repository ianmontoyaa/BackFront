import React, { useState, useEffect } from 'react';
import proyectosService from '../../services/proyectosService';
import './InformesWizardStep1.css';

const InformesWizardStep1 = ({ selectedProjects, onNext, onCancel }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIds, setSelectedIds] = useState(selectedProjects.map(p => p.id) || []);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const loadProjects = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await proyectosService.getBasicInfo();
        
        if (result.success) {
          setProjects(result.data);
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        console.error('Error cargando proyectos:', err);
        setError('Error al cargar la lista de proyectos');
      }

      setLoading(false);
    };

    loadProjects();
  }, []);

  const handleProjectToggle = (projectId) => {
    setSelectedIds(prev => {
      if (prev.includes(projectId)) {
        return prev.filter(id => id !== projectId);
      } else {
        return [...prev, projectId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.length === projects.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(projects.map(p => p.id));
    }
  };

  const handleNext = () => {
    const selectedProjectData = projects.filter(p => selectedIds.includes(p.id));
    onNext(selectedProjectData);
  };

  if (loading) {
    return (
      <div className="wizard-step">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Cargando proyectos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="wizard-step">
        <div className="error-container">
          <h3>Error al cargar proyectos</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="btn-primary">
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="wizard-step">
      <div className="step-header">
        <h2>Seleccionar Proyectos para el Informe</h2>
        <p>Selecciona los proyectos que deseas incluir en el informe.</p>
      </div>

      <div className="projects-selection">
        <div className="selection-controls search-controls">
          <div className="search-input-wrapper">
            <input
              type="text"
              placeholder="Buscar proyectos por nombre..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="search-input"
            />
            {query && (
              <button className="clear-search" onClick={() => setQuery('')} aria-label="Limpiar búsqueda">×</button>
            )}
          </div>
        </div>

        <div className="projects-grid">
          {(() => {
            const q = query.trim().toLowerCase();
            const matchesArr = [];
            const othersArr = [];
            projects.forEach(project => {
              const isMatch = !q || (project.nombre || '').toLowerCase().includes(q);
              if (isMatch) matchesArr.push(project);
              else othersArr.push(project);
            });
            const ordered = [...matchesArr, ...othersArr];
            return ordered.map(project => {
              const matches = !q || (project.nombre || '').toLowerCase().includes(q);
              return (
              <div 
                key={project.id} 
                className={`project-card ${selectedIds.includes(project.id) ? 'selected' : ''} ${matches ? '' : 'hidden'}`}
                onClick={(e) => {

                  if (!e.target.closest('.project-checkbox')) {
                    handleProjectToggle(project.id);
                  }
                }}
              >
              <label className="project-checkbox" onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(project.id)}
                  onChange={() => handleProjectToggle(project.id)}
                />
                <span className="checkmark"></span>
              </label>
              
              {/* header eliminado: ID de proyecto ocultado para usuarios */}
              <div className="project-card-header" />
              
              <div className="project-card-content">
                <h3 className="project-name">{project.nombre}</h3>
              </div>
            </div>
          );
            });
          })()}
        </div>

        {projects.length === 0 && (
          <div className="empty-state">
            <p>No se encontraron proyectos disponibles.</p>
          </div>
        )}
      </div>

      <div className="wizard-actions">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancelar
        </button>
        <button 
          type="button" 
          onClick={handleNext} 
          className="btn-primary"
          disabled={selectedIds.length === 0}
        >
          Siguiente ({selectedIds.length} proyectos)
        </button>
      </div>
    </div>
  );
};

export default InformesWizardStep1;