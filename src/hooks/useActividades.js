import { useState, useEffect, useRef } from 'react';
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

  // Refs para manejar notificaciones diferidas al padre
  const pendingActivityNotification = useRef(false);
  const pendingCargoNotification = useRef(false);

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

      // Marcar que hay una notificación pendiente al padre
      pendingActivityNotification.current = true;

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
      
      // Marcar que hay una notificación pendiente al padre
      pendingCargoNotification.current = true;
      
      return updatedData;
    });
  };

  // useEffect para notificar al padre después del render cuando hay cambios pendientes
  useEffect(() => {
    if (pendingActivityNotification.current && typeof onActivityDataChange === 'function') {
      try {
        console.groupCollapsed('useActividades: notifying parent via onActivityDataChange (deferred)');
        console.trace('Trace caller for onActivityDataChange (from effect)');
        console.log('activityData keys:', Object.keys(activityData || {}));
        console.groupEnd();
      } catch (err) {}
      
      onActivityDataChange(activityData);
      pendingActivityNotification.current = false;
    }
  }, [activityData, onActivityDataChange]);

  useEffect(() => {
    if (pendingCargoNotification.current && typeof onCargoDataChange === 'function') {
      // Reconstruir datos de cargo para el padre
      const cargoDataForStorage = {};
      proyectosData.forEach(proyecto => {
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
      
      try {
        console.groupCollapsed('useActividades: notifying parent via onCargoDataChange (deferred)');
        console.trace('Trace caller for onCargoDataChange (from effect)');
        console.log('cargoDataForStorage keys:', Object.keys(cargoDataForStorage || {}));
        console.groupEnd();
      } catch (err) {}
      
      onCargoDataChange(cargoDataForStorage);
      pendingCargoNotification.current = false;
    }
  }, [proyectosData, onCargoDataChange]);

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