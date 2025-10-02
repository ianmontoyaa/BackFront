// Validaciones para Step 4 (Submit/Confirmación)
import { toNumber } from '../formatters/numberFormatter';

export const validateSubmitProject = (data) => {
  const errors = [];

  if (!data?.nombre?.trim()) errors.push('El nombre del proyecto es requerido');
  if (!data?.fechaInicio) errors.push('La fecha de inicio es requerida');
  if (!data?.fechaCierre) errors.push('La fecha de cierre es requerida');
  if (!data?.departamento?.trim()) errors.push('El departamento es requerido');
  if (!data?.gerencia?.trim()) errors.push('La gerencia es requerida');
  if (!data?.presupuesto || toNumber(data.presupuesto) <= 0) errors.push('El presupuesto debe ser mayor a 0');
  if (!data?.objGeneral?.trim()) errors.push('El objetivo general es requerido');

  if (!data?.objetivos || data.objetivos.length === 0) {
    errors.push('Debe agregar al menos un objetivo');
  } else {
    data.objetivos.forEach((objetivo, index) => {
      if (!objetivo?.nombre?.trim()) errors.push(`El objetivo ${index + 1} debe tener un nombre`);
      if (!objetivo?.peso || parseFloat(objetivo.peso) <= 0) errors.push(`El objetivo ${index + 1} debe tener un peso mayor a 0`);

      (objetivo.actividades || []).forEach((actividad, actIndex) => {
        if (!actividad?.nombre?.trim()) errors.push(`La actividad ${actIndex + 1} del objetivo ${index + 1} debe tener un nombre`);
        if (!actividad?.fechaInicial) errors.push(`La actividad ${actIndex + 1} del objetivo ${index + 1} debe tener fecha inicial`);
        if (!actividad?.fechaFinal) errors.push(`La actividad ${actIndex + 1} del objetivo ${index + 1} debe tener fecha final`);
        if (actividad?.fechaInicial && actividad?.fechaFinal) {
          if (new Date(actividad.fechaInicial) >= new Date(actividad.fechaFinal)) {
            errors.push(`En la actividad ${actIndex + 1} del objetivo ${index + 1}: la fecha final debe ser posterior a la fecha inicial`);
          }
        }
      });
    });
  }

  return errors;
};

// Transformación de datos al shape de API
export const mapSubmitProjectToApi = (formData) => {
  const apiData = {
    nombre: formData.nombre || '',
    fechaCierre: formData.fechaCierre || '',
    fechaInicio: formData.fechaInicio || '',
    departamento: formData.departamento || '',
    gerencia: formData.gerencia || '',
    presupuesto: toNumber(formData.presupuesto),
    montoReal: toNumber(formData.montoReal),
    costoCargado: toNumber(formData.costoCargado),
    objGeneral: formData.objGeneral || '',
    estado: formData.estado || 'EN_PROCESO',
    tipoProyecto: formData.tipoProyecto || '',
  identificador: formData.identificador || '',
  // Si el proyecto es una fase, enviar únicamente el nombre de la fase (nombreFase)
  nombreFase: formData.nombreFase || '',
    objetivos: [],
  };

  if (Array.isArray(formData.objetivos)) {
    apiData.objetivos = formData.objetivos.map(objetivo => ({
      nombre: objetivo.nombre || '',
      peso: parseFloat(objetivo.peso) || 0.0,
      porCumplido: parseFloat(objetivo.porCumplido) || 0.0,
      actividades: (objetivo.actividades || []).map(actividad => ({
        fechaInicial: actividad.fechaInicial || '',
        fechaFinal: actividad.fechaFinal || '',
        peso: parseFloat(actividad.peso) || 0.0,
        porCumplido: parseFloat(actividad.porCumplido) || 0.0,
        nombre: actividad.nombre || '',
      })),
    }));
  }

  return apiData;
};
