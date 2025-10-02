import { useState, useEffect } from 'react';
import { informesService } from '../services/informesService';
import { validationUtils, dataUtils } from '../utils/informesUtils';

/**
 * Hook personalizado para manejar la lógica de actividades en el wizard de informes
 */
export const useActividades = (
  selectedProjects, 
  initialActivityData = {}, 
  onActivityDataChange, 
  initialCargoData = {}, 
  onCargoDataChange
) => {
  const [proyectosData, setProyectosData] = useState([]);
  const [selectedObjetivos, setSelectedObjetivos] = useState({});
  const [activityData, setActivityData] = useState(initialActivityData || {});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cargar actividades cuando cambian los proyectos seleccionados
  useEffect(() => {
    const loadActividades = async () => {
      setLoading(true);
      setError(null);

      try {
        const projectIds = dataUtils.extractProjectIds(selectedProjects);
        const data = await informesService.getActividadesByProjects(projectIds);
        
        setProyectosData(data);
        setSelectedObjetivos(dataUtils.createInitialSelectedObjetivos(data));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (selectedProjects && selectedProjects.length > 0) {
      loadActividades();
    }
  }, [selectedProjects]);

  // Aplicar datos de cargo guardados cuando proyectosData se carga
  useEffect(() => {
    if (proyectosData.length > 0 && Object.keys(initialCargoData).length > 0) {
      setProyectosData(prevData => {
        return prevData.map(proyecto => {
          const cargoData = initialCargoData[proyecto.proyectoId] || {};
          return {
            ...proyecto,
            ...cargoData
          };
        });
      });
    }
  }, [proyectosData.length, initialCargoData]);

  // Manejar cambio de objetivo
  const handleObjetivoChange = (projectId, objetivoId) => {
    setSelectedObjetivos(prev => ({
      ...prev,
      [projectId]: parseInt(objetivoId)
    }));
  };

  // Manejar cambios en los datos de actividades
  const handleActivityDataChange = (activityId, field, value) => {
    let validatedValue = value;

    // Aplicar validaciones según el campo
    if (field === 'avance') {
      const actividad = dataUtils.findActivityById(proyectosData, activityId);
      const progresoActual = actividad ? actividad.porCumplido : 0;
      validatedValue = validationUtils.validateAvance(value, progresoActual);
    } else if (field === 'horas') {
      validatedValue = validationUtils.validateHoras(value);
    }
    
    setActivityData(prev => {
      const next = {
        ...prev,
        [activityId]: {
          ...prev[activityId],
          [field]: validatedValue
        }
      };

      // Notificar al componente padre
      if (typeof onActivityDataChange === 'function') {
        onActivityDataChange(next);
      }

      return next;
    });
  };

  // Manejar cambios en los campos de cargo de presupuesto del proyecto
  const handleProyectoCargoChange = (projectId, field, value) => {
    setProyectosData(prev => {
      const updatedData = prev.map(proyecto => {
        if (String(proyecto.proyectoId) === String(projectId)) {
          return {
            ...proyecto,
            [field]: value
          };
        }
        return proyecto;
      });
      
      // Notificar al componente padre para persistencia
      if (typeof onCargoDataChange === 'function') {
        const cargoDataForStorage = {};
        updatedData.forEach(proyecto => {
          const cargoFields = ['personal', 'papeleria', 'transporte', 'asesoria', 'materiales', 'otros'];
          const hasCargoData = cargoFields.some(f => proyecto[f] !== undefined && proyecto[f] !== null && proyecto[f] !== '');
          
          if (hasCargoData) {
            cargoDataForStorage[proyecto.proyectoId] = {};
            cargoFields.forEach(f => {
              if (proyecto[f] !== undefined && proyecto[f] !== null && proyecto[f] !== '') {
                cargoDataForStorage[proyecto.proyectoId][f] = proyecto[f];
              }
            });
          }
        });
        
        onCargoDataChange(cargoDataForStorage);
      }
      
      return updatedData;
    });
  };

  // Obtener el objetivo actual de un proyecto
  const getCurrentObjetivo = (proyecto) => {
    return proyecto.objetivos?.find(obj => obj.objetivoId === selectedObjetivos[proyecto.proyectoId]) || null;
  };

  // Procesar datos para el siguiente paso
  const processDataForNext = () => {
    return dataUtils.processInformeData(proyectosData, activityData);
  };

  return {
    // Estados
    proyectosData,
    selectedObjetivos,
    activityData,
    loading,
    error,
    
    // Métodos
    handleObjetivoChange,
    handleActivityDataChange,
    handleProyectoCargoChange,
    getCurrentObjetivo,
    processDataForNext
  };
};