/**
 * Utilidades de validación para formularios de informes
 */

export const validationUtils = {
  /**
   * Valida el campo de avance de una actividad
   * @param {string} value - Valor del input
   * @param {number} progresoActual - Progreso actual de la actividad (0-100)
   * @returns {string} - Valor validado
   */
  validateAvance(value, progresoActual = 0) {
    // Permitimos que el usuario escriba el valor libremente.
    // Solo normalizamos entradas vacías y prevenimos negativos.
    if (value === '' || value === null || value === undefined) return '';
    const numericValue = parseFloat(value);
    if (Number.isNaN(numericValue) || numericValue < 0) {
      return '0';
    }
    // No forzamos el tope aquí — la UI será la que indique visualmente el error
    return value.toString();
  },

  /**
   * Valida el campo de horas trabajadas
   * @param {string} value - Valor del input
   * @returns {string} - Valor validado
   */
  validateHoras(value) {
    const numericValue = parseFloat(value) || 0;
    
    // No permitir valores negativos
    if (numericValue < 0) {
      return '0';
    }
    
    return value;
  },

  /**
   * Busca una actividad por ID en la estructura de proyectos
   * @param {Array} proyectosData - Datos de proyectos
   * @param {string|number} activityId - ID de la actividad
   * @returns {Object|null} - Actividad encontrada o null
   */
  findActivityById(proyectosData, activityId) {
    for (const proyecto of proyectosData) {
      for (const objetivo of proyecto.objetivos || []) {
        for (const act of objetivo.actividades || []) {
          if (String(act.id) === String(activityId)) return act;
        }
      }
    }
    return null;
  },

  /**
   * Comprueba si existen errores de validación en los datos de actividades
   * @param {Object} activityData - Datos de actividades del formulario
   * @param {Array} proyectosData - Datos de proyectos
   * @returns {boolean} - true si hay errores, false si no
   */
  /**
   * Comprueba si existen errores de validación en los datos de actividades
   * @param {Object} activityData - Datos de actividades del formulario
   * @param {Array} proyectosData - Datos de proyectos
   * @param {Object} [options] - Opciones de validación
   * @param {boolean} [options.requirePair=false] - Si true, aplica la regla que exige que horas y avance vayan juntos
   * @param {number} [options.horasMaximas] - Horas máximas permitidas en la semana
   * @returns {boolean} - true si hay errores, false si no
   */
  checkHasValidationErrors(activityData, proyectosData, options = {}) {
    const { requirePair = false, horasMaximas } = options;
    if (!activityData) return false;

    // errorFound será true si existe algún input con error (avance > max o falta del par horas/avance)
    let errorFound = false;

    Object.keys(activityData).forEach((activityId) => {
      const datos = activityData[activityId];
      if (!datos) return;

      // 1) Avance excede el máximo
      if (datos.avance !== '' && datos.avance !== null && datos.avance !== undefined) {
        const numeric = parseFloat(datos.avance);
        if (!Number.isNaN(numeric)) {
          const actividad = this.findActivityById(proyectosData, activityId);
          if (actividad) {
            const max = Math.max(0, 100 - (actividad.porCumplido || 0));
            if (numeric > max) errorFound = true;
          }
        }
      }

      // 2) Si hay horas pero no hay avance (o viceversa) -> error (solo si requirePair)
      if (requirePair) {
        const hasHoras = datos.horas !== '' && datos.horas !== null && datos.horas !== undefined && String(datos.horas).trim() !== '' && !Number.isNaN(parseFloat(datos.horas));
        const hasAvance = datos.avance !== '' && datos.avance !== null && datos.avance !== undefined && String(datos.avance).trim() !== '' && !Number.isNaN(parseFloat(datos.avance));
        if ((hasHoras && !hasAvance) || (!hasHoras && hasAvance)) {
          errorFound = true;
        }
      }
    });

    // 3) Validación de horas máximas semanales
    if (horasMaximas && horasMaximas > 0) {
      const totalHoras = this.calculateTotalHours(activityData, proyectosData);
      if (totalHoras > horasMaximas) {
        errorFound = true;
      }
    }

    return errorFound;
  },

  /**
   * Calcula el total de horas de todas las actividades
   * @param {Object} activityData - Datos de actividades del formulario
   * @param {Array} proyectosData - Datos de proyectos (opcional, para futuras validaciones)
   * @returns {number} - Total de horas
   */
  calculateTotalHours(activityData, proyectosData = []) {
    if (!activityData) return 0;
    
    let totalHoras = 0;
    Object.keys(activityData).forEach((activityId) => {
      const datos = activityData[activityId];
      if (datos && datos.horas) {
        const horas = parseFloat(datos.horas);
        if (!Number.isNaN(horas) && horas > 0) {
          totalHoras += horas;
        }
      }
    });
    
    return totalHoras;
  },

  /**
   * Calcula estadísticas de un proyecto basado en activityData
   * @param {Object} proyecto - Datos del proyecto
   * @param {Object} selectedObjetivos - Objetivos seleccionados por proyecto
   * @param {Object} activityData - Datos de actividades del formulario
   * @returns {Object} - Estadísticas del proyecto {actividadesRegistradas, horasTotales}
   */
  calculateProjectStats(proyecto, selectedObjetivos, activityData) {
    // Calcular estadísticas para todos los objetivos del proyecto, no solo el seleccionado
    if (!proyecto.objetivos || proyecto.objetivos.length === 0) {
      return { actividadesRegistradas: 0, horasTotales: 0 };
    }

    let actividadesRegistradas = 0;
    let horasTotales = 0;

    // Iterar sobre todos los objetivos del proyecto
    proyecto.objetivos.forEach(objetivo => {
      if (objetivo.actividades) {
        objetivo.actividades.forEach(actividad => {
          const datos = activityData[actividad.id];
          if (datos && (datos.horas || datos.avance)) {
            actividadesRegistradas++;
            const horas = parseFloat(datos.horas) || 0;
            horasTotales += horas;
          }
        });
      }
    });

    return { actividadesRegistradas, horasTotales };
  }
};

/**
 * Utilidades para procesamiento de datos de informes
 */
export const dataUtils = {
  /**
   * Extrae los IDs de una lista de proyectos
   * @param {Array} projects - Lista de proyectos
   * @returns {Array} - Array de IDs
   */
  extractProjectIds(projects) {
    return projects?.map(project => project.id) || [];
  },

  /**
   * Crea la estructura inicial de objetivos seleccionados
   * @param {Array} proyectosData - Datos de proyectos con objetivos
   * @returns {Object} - Objeto con proyectoId: objetivoId
   */
  createInitialSelectedObjetivos(proyectosData) {
    const initialSelected = {};
    proyectosData.forEach(proyecto => {
      if (proyecto.objetivos && proyecto.objetivos.length > 0) {
        initialSelected[proyecto.proyectoId] = proyecto.objetivos[0].objetivoId;
      }
    });
    return initialSelected;
  },

  /**
   * Encuentra una actividad por ID en la estructura de proyectos
   * @param {Array} proyectosData - Datos de proyectos
   * @param {string|number} activityId - ID de la actividad
   * @returns {Object|null} - Actividad encontrada o null
   */
  findActivityById(proyectosData, activityId) {
    return proyectosData
      .flatMap(p => p.objetivos || [])
      .flatMap(o => o.actividades || [])
      .find(a => a.id === activityId) || null;
  },

  /**
   * Procesa los datos de actividades para el siguiente paso del wizard
   * @param {Array} proyectosData - Datos de proyectos
   * @param {Object} activityData - Datos de actividades del formulario
   * @returns {Array} - Datos procesados para el informe
   */
  processInformeData(proyectosData, activityData) {
    const informeData = [];
    
    proyectosData.forEach(proyecto => {
      proyecto.objetivos.forEach(objetivo => {
        const actividadesConDatos = objetivo.actividades
          .filter(actividad => {
            const datos = activityData[actividad.id];
            return datos && (datos.horas || datos.avance);
          })
          .map(actividad => ({
            ...actividad,
            horasTrabajadas: activityData[actividad.id]?.horas || '',
            avanceReportado: activityData[actividad.id]?.avance || ''
          }));
        
        if (actividadesConDatos.length > 0) {
          informeData.push({
            proyecto: proyecto,
            objetivo: objetivo,
            actividades: actividadesConDatos
          });
        }
      });
    });

    return informeData;
  }
};