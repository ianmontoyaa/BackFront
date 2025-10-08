/**
 * Utilidades para el procesamiento de datos de informes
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


export const calculateProjectedProgress = (actividad) => {
  const progresoActual = parseFloat(actividad.porCumplido) || 0;
  const avanceReportado = parseFloat(actividad.avanceReportado) || 0;
  return Math.min(progresoActual + avanceReportado, 100);
};


export const calculateProjectHours = (actividades) => {
  return actividades.reduce((total, act) => total + (parseFloat(act.horasTrabajadas) || 0), 0);
};

import { toNumber } from './formatters/numberFormatter';

export const extractCargoPresupuestoData = (proyectosData) => {
  const cargoData = [];
  
  proyectosData.forEach(proyecto => {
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
        idProyecto: parseInt(proyecto.proyectoId, 10),
        personal: personal,     
        papeleria: papeleria,   
        transporte: transporte, 
        asesoria: asesoria,     
        materiales: materiales, 
        otros: otros           
      });
    }
  });
  
  return cargoData;
};

export const transformToInformeCompleto = (informeData, proyectosData, novedadesData = []) => {
  const actividades = transformToApiFormat(informeData);
  const cargos = extractCargoPresupuestoData(proyectosData);

  return {
    actividades,
    cargos: cargos,
    novedades: novedadesData
  };
};