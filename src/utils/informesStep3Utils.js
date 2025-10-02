/**
 * Utilidades para el procesamiento de datos de informes
 */

/**
 * Transforma los datos del informe al formato requerido por la API
 * @param {Array} informeData - Datos del informe del wizard
 * @returns {Array} Array de objetos con formato para API
 */
export const transformToApiFormat = (informeData) => {
  const updates = [];
  
  informeData.forEach(item => {
    item.actividades.forEach(actividad => {
      const horasTrabajadas = parseFloat(actividad.horasTrabajadas) || 0;
      const avanceReportado = parseFloat(actividad.avanceReportado) || 0;
      
      if (horasTrabajadas > 0 || avanceReportado > 0) {
        updates.push({
          idActividad: actividad.id,
          horasDedicadas: horasTrabajadas,
          porcentajeCumplido: avanceReportado,
          idProyecto: item.proyecto.proyectoId
        });
      }
    });
  });
  
  return updates;
};

/**
 * Calcula las estadísticas generales del informe
 * @param {Array} informeData - Datos del informe
 * @param {Array} selectedProjects - Proyectos seleccionados
 * @returns {Object} Objeto con estadísticas calculadas
 */
export const calculateInformeStats = (informeData, selectedProjects) => {
  const totalProyectos = selectedProjects.length;
  const totalObjetivos = informeData.length;
  const totalActividades = informeData.reduce((total, item) => total + item.actividades.length, 0);
  
  const totalHoras = informeData.reduce((total, item) => {
    return total + item.actividades.reduce((horasItem, actividad) => {
      return horasItem + (parseFloat(actividad.horasTrabajadas) || 0);
    }, 0);
  }, 0);

  const actividadesConAvance = informeData.reduce((total, item) => {
    return total + item.actividades.filter(actividad => actividad.avanceReportado).length;
  }, 0);

  return {
    totalProyectos,
    totalObjetivos,
    totalActividades,
    totalHoras,
    actividadesConAvance
  };
};

/**
 * Calcula el progreso proyectado de una actividad
 * @param {Object} actividad - Datos de la actividad
 * @returns {number} Porcentaje de progreso proyectado
 */
export const calculateProjectedProgress = (actividad) => {
  const progresoActual = parseFloat(actividad.porCumplido) || 0;
  const avanceReportado = parseFloat(actividad.avanceReportado) || 0;
  return Math.min(progresoActual + avanceReportado, 100);
};

/**
 * Calcula las horas totales de un proyecto
 * @param {Array} actividades - Array de actividades del proyecto
 * @returns {number} Total de horas del proyecto
 */
export const calculateProjectHours = (actividades) => {
  return actividades.reduce((total, act) => total + (parseFloat(act.horasTrabajadas) || 0), 0);
};

import { toNumber } from './formatters/numberFormatter';

/**
 * Extrae los datos de cargo de presupuesto de los proyectos
 * @param {Array} proyectosData - Array de proyectos con datos de cargo
 * @returns {Array} Array de objetos CargoPresupuestoRequest
 */
export const extractCargoPresupuestoData = (proyectosData) => {
  const cargoData = [];
  
  proyectosData.forEach(proyecto => {
    // Convertir usando toNumber para manejar separadores de miles
    const personal = parseFloat(toNumber(proyecto.personal) || 0);
    const papeleria = parseFloat(toNumber(proyecto.papeleria) || 0);
    const transporte = parseFloat(toNumber(proyecto.transporte) || 0);
    const asesoria = parseFloat(toNumber(proyecto.asesoria) || 0);
    const materiales = parseFloat(toNumber(proyecto.materiales) || 0);
    const otros = parseFloat(toNumber(proyecto.otros) || 0);
    
    const hasCargoData = personal > 0 || papeleria > 0 || transporte > 0 || 
                        asesoria > 0 || materiales > 0 || otros > 0;
    
    if (hasCargoData) {
      cargoData.push({
        idProyecto: parseInt(proyecto.proyectoId, 10), // Asegurar que sea Integer
        personal: personal,     // Float, puede ser 0.0
        papeleria: papeleria,   // Float, puede ser 0.0
        transporte: transporte, // Float, puede ser 0.0
        asesoria: asesoria,     // Float, puede ser 0.0
        materiales: materiales, // Float, puede ser 0.0
        otros: otros           // Float, puede ser 0.0
      });
    }
  });
  
  console.log('🔍 extractCargoPresupuestoData resultado:', cargoData);
  return cargoData;
};

/**
 * Transforma los datos completos del informe (actividades + cargo) al formato de la API
 * @param {Array} informeData - Datos del informe del wizard
 * @param {Array} proyectosData - Datos de proyectos con información de cargo
 * @returns {Object} Objeto con actividades y cargoPresupuesto para enviar a la API
 */
export const transformToInformeCompleto = (informeData, proyectosData) => {
  const actividades = transformToApiFormat(informeData);
  const cargos = extractCargoPresupuestoData(proyectosData);

  return {
    actividades,
    // Usar la propiedad `cargos` (nombre esperado por BatchUpdatePayload)
    cargos: cargos
  };
};