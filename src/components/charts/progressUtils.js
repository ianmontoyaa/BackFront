// Utilidades para el gráfico de progreso del proyecto

// Función de interpolación suave usando spline cúbica simplificada
const smoothInterpolation = (points, targetLabels) => {
  if (points.length < 2) return points;
  
  const result = new Array(targetLabels.length).fill(null);
  
  // Mapear puntos conocidos por índice en targetLabels
  const knownPoints = [];
  points.forEach(point => {
    const idx = targetLabels.findIndex(label => label === point.label);
    if (idx !== -1) {
      knownPoints.push({ idx, value: point.value });
    }
  });
  
  // Si tenemos menos de 2 puntos conocidos, usar interpolación lineal simple
  if (knownPoints.length < 2) {
    knownPoints.forEach(p => result[p.idx] = p.value);
    return result;
  }
  
  // Ordenar puntos por índice
  knownPoints.sort((a, b) => a.idx - b.idx);
  
  // Interpolación cúbica entre puntos conocidos
  for (let i = 0; i < knownPoints.length - 1; i++) {
    const p1 = knownPoints[i];
    const p2 = knownPoints[i + 1];
    
    // Calcular derivadas para suavidad (aproximación simple)
    const p0 = knownPoints[i - 1] || { idx: p1.idx - (p2.idx - p1.idx), value: p1.value };
    const p3 = knownPoints[i + 2] || { idx: p2.idx + (p2.idx - p1.idx), value: p2.value };
    
    const dx1 = p1.idx - p0.idx || 1;
    const dx2 = p2.idx - p1.idx || 1;
    const dx3 = p3.idx - p2.idx || 1;
    
    const d1 = (p2.value - p0.value) / (dx1 + dx2);
    const d2 = (p3.value - p1.value) / (dx2 + dx3);
    
    // Interpolar todos los puntos entre p1 e p2
    for (let idx = p1.idx; idx <= p2.idx; idx++) {
      const t = (idx - p1.idx) / (p2.idx - p1.idx);
      const t2 = t * t;
      const t3 = t2 * t;
      
      // Interpolación hermite cúbica
      const h1 = 2*t3 - 3*t2 + 1;
      const h2 = -2*t3 + 3*t2;
      const h3 = t3 - 2*t2 + t;
      const h4 = t3 - t2;
      
      const value = h1 * p1.value + h2 * p2.value + h3 * d1 * dx2 + h4 * d2 * dx2;
      result[idx] = Number(Math.max(0, Math.min(100, value)).toFixed(2));
    }
  }
  
  return result;
};

export const toISODate = (d) => {
  if (!(d instanceof Date)) d = new Date(d);
  const tz = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  return tz.toISOString().slice(0,10);
}

// Agrupa avances por actividad sumando porcentajes y limitando a 100
const buildCumplidoPorActividad = (avances = []) => {
  const map = new Map();
  for (const av of avances) {
    const id = av.idActividad;
    if (id == null) continue;
    const inc = Number(av.porCumplido) || 0;
    const prev = map.get(id) || 0;
    const next = Math.min(100, Math.max(0, prev + inc));
    map.set(id, next);
  }
  return map;
}

// Función para calcular correctamente el progreso de un objetivo basado en sus actividades
export const calculateObjectiveProgress = (objetivo, cumplidoPorActividad) => {
  if (!objetivo || !objetivo.actividades || objetivo.actividades.length === 0) {
    return 0;
  }

  let sumaPonderada = 0;

  objetivo.actividades.forEach(actividad => {
    const peso = parseFloat(actividad.peso) || 0;
    // Si nos pasan el cumplimiento por actividad desde avances, úsalo; si no, usa la propiedad de la actividad
    const porCumplido = cumplidoPorActividad
      ? (Number(cumplidoPorActividad.get(actividad.id ?? actividad.actividadId)) || 0)
      : (parseFloat(actividad.porCumplido) || 0);
    
    // sumaPonderada = peso * porCumplido (igual que backend)
    sumaPonderada += peso * porCumplido;
  });

  // Exactamente como backend: sumaPonderada / 100
  const porcentajeObjetivo = sumaPonderada / 100;
  
  // Debug temporal - comparar con backend
  console.log(`Objetivo ${objetivo.id || objetivo.nombre}: sumaPonderada=${sumaPonderada}, porcentaje=${porcentajeObjetivo}%`);
  
  return Math.min(100, Math.max(0, porcentajeObjetivo));
};

// Función para calcular correctamente el progreso del proyecto considerando objetivos y actividades
export const calculateProjectProgress = (proyecto) => {
  if (!proyecto || !proyecto.objetivos || proyecto.objetivos.length === 0) {
    return 0;
  }

  let sumaPonderadaObjetivos = 0;
  let sumaPesosObjetivos = 0;

  proyecto.objetivos.forEach(objetivo => {
    const pesoObjetivo = parseFloat(objetivo.pesoObjetivo ?? objetivo.peso) || 0;
    sumaPesosObjetivos += pesoObjetivo;
    
    // Calcular el porCumplido del objetivo (como en backend)
    let sumaPonderadaActividades = 0;
    if (objetivo.actividades && objetivo.actividades.length > 0) {
      objetivo.actividades.forEach(actividad => {
        const pesoActividad = parseFloat(actividad.peso) || 0;
        const porCumplidoActividad = parseFloat(actividad.porCumplido) || 0;
        sumaPonderadaActividades += pesoActividad * porCumplidoActividad;
      });
    }
    
    // porCumplidoObjetivo = sumaPonderadaActividades / 100 (como backend)
    const porCumplidoObjetivo = sumaPonderadaActividades / 100;
    
    // Contribución ponderada de este objetivo al proyecto
    sumaPonderadaObjetivos += pesoObjetivo * porCumplidoObjetivo;
  });

  // Progreso del proyecto = suma ponderada / suma total de pesos de objetivos
  const porcentajeProyecto = sumaPesosObjetivos > 0 ? sumaPonderadaObjetivos / sumaPesosObjetivos : 0;
  
  // Debug temporal - comparar con backend
  console.log(`Proyecto: sumaPonderada=${sumaPonderadaObjetivos}, sumaPesos=${sumaPesosObjetivos}, porcentaje=${porcentajeProyecto}%`);
  
  return Math.min(100, Math.max(0, porcentajeProyecto));
}

// Nuevo: cálculo del progreso del proyecto basado en la respuesta de progreso (objetivos + avances)
export const calculateProjectProgressFromProgress = (progress) => {
  if (!progress) return 0;
  const cumplidoPorActividad = buildCumplidoPorActividad(progress.avances || []);

  // Caso 1: viene con objetivos
  if (Array.isArray(progress.objetivos) && progress.objetivos.length > 0) {
    let sumaPesosObjetivos = 0; // denominador
    let sumaPonderadaProyecto = 0; // numerador acumulado (pesoObjetivo * progresoObjetivo)
    for (const obj of progress.objetivos) {
      const pesoObjetivo = Number(obj.pesoObjetivo ?? obj.peso) || 0;
      if (pesoObjetivo <= 0) continue;
      sumaPesosObjetivos += pesoObjetivo;
      const progresoObj = calculateObjectiveProgress(obj, cumplidoPorActividad);
      sumaPonderadaProyecto += pesoObjetivo * progresoObj;
    }
    if (sumaPesosObjetivos <= 0) return 0;
    const porcentajeProyecto = sumaPonderadaProyecto / sumaPesosObjetivos;
    return Math.min(100, Math.max(0, porcentajeProyecto));
  }

  // Caso 2: legacy solo actividades + avances
  const actividades = Array.isArray(progress.actividades) ? progress.actividades : [];
  if (actividades.length === 0) return 0;
  let sumaPesos = 0;
  let sumaPonderada = 0;
  for (const a of actividades) {
    const id = a.id ?? a.actividadId;
    const peso = Number(a.peso) || 0;
    if (peso <= 0 || id == null) continue;
    sumaPesos += peso;
    const porCumplido = Number(cumplidoPorActividad.get(id)) || 0; // 0..100
    sumaPonderada += peso * porCumplido;
  }
  if (sumaPesos <= 0) return 0;
  const porcentaje = sumaPonderada / sumaPesos; // ya en 0..100
  return Math.min(100, Math.max(0, porcentaje));
}

export const buildProgressSeries = (proj, progress) => {
  if (!proj || !progress) return null;
  
  // Nuevo formato: el backend ya devuelve data y labels listos
  if (Array.isArray(progress.data) && Array.isArray(progress.labels) && 
      progress.data.length === progress.labels.length) {
    
    // Crear conjunto unificado de labels desde: inicio, real labels, ideal labels, fin
    const allLabels = new Set();
    const start = proj.fechaInicio ? new Date(proj.fechaInicio) : null;
    const end = proj.fechaCierre ? new Date(proj.fechaCierre) : null;
    
    // Agregar fecha de inicio si existe
    if (start) allLabels.add(toISODate(start));
    
    // Agregar labels de progress.data (real)
    progress.labels.forEach(label => allLabels.add(label));
    
    // Agregar labels de progress.ideal si existen
    if (progress.ideal && Array.isArray(progress.ideal.labels)) {
      progress.ideal.labels.forEach(label => allLabels.add(label));
    }
    
    // Agregar fecha de fin si existe
    if (end) allLabels.add(toISODate(end));
    
    // Convertir a array ordenado
    const labels = Array.from(allLabels).sort();
    
    // Construir serie real: usar los valores que proviene el backend (se asume acumulado si el backend lo envía así)
    const real = new Array(labels.length).fill(null);
    const realMap = new Map();
    // Mapear valores reales por fecha: el backend envía incrementos que debemos acumular
    if (Array.isArray(progress.data) && Array.isArray(progress.labels)) {
      let cum = 0;
      for (let i = 0; i < progress.data.length; i++) {
        const inc = Number(progress.data[i]) || 0;
        cum = Number((cum + inc).toFixed(2));
        realMap.set(progress.labels[i], cum);
      }
    }
    
    // Construir serie ideal: usar directamente progress.ideal.data en sus fechas
    const ideal = [];
    const idealMap = new Map();
    
    if (progress.ideal && Array.isArray(progress.ideal.data) && Array.isArray(progress.ideal.labels)) {
      for (let i = 0; i < progress.ideal.data.length; i++) {
        const valor = Number(progress.ideal.data[i]) || 0;
        idealMap.set(progress.ideal.labels[i], Number(valor.toFixed(2)));
      }
    }
    
    // Llenar arrays real e ideal para todas las labels unificadas
    const realReported = new Array(labels.length).fill(false);
    // Rellenar los puntos reportados
    labels.forEach((label, idx) => {
      if (realMap.has(label)) {
        real[idx] = realMap.get(label);
        realReported[idx] = true;
      }
    });

    // Si existe la fecha de inicio, usarla como ancla (valor 0) para interpolar desde el inicio
    const startIso = start ? toISODate(start) : null;
    if (startIso) {
      const startIdx = labels.indexOf(startIso);
      if (startIdx !== -1 && real[startIdx] == null) {
        real[startIdx] = 0; // ancla pero NO reportado
      }
    }

    // Construir lista de puntos conocidos para interpolación suave
    const realPoints = [];
    for (let i = 0; i < labels.length; i++) {
      if (real[i] != null) {
        realPoints.push({ label: labels[i], value: Number(real[i]) });
      }
    }

    // Usar interpolación suave si tenemos suficientes puntos
    if (realPoints.length >= 2) {
      const smoothReal = smoothInterpolation(realPoints, labels);
      // Mantener solo los puntos reportados originales y la interpolación suave
      for (let i = 0; i < labels.length; i++) {
        if (smoothReal[i] !== null) {
          real[i] = smoothReal[i];
        }
      }
    } else {
      // Fallback a interpolación lineal para pocos puntos
      // Construir lista de anclas (índice, valor) para interpolar entre ellas
      const anchors = [];
      for (let i = 0; i < labels.length; i++) {
        if (real[i] != null) anchors.push({ i, v: Number(real[i]) });
      }

      // Interpolar linealmente entre cada par de anclas consecutivas
      if (anchors.length > 1) {
        for (let a = 0; a < anchors.length - 1; a++) {
          const left = anchors[a];
          const right = anchors[a + 1];
          const span = right.i - left.i;
          if (span <= 0) continue;
          for (let k = left.i; k <= right.i; k++) {
            const frac = (k - left.i) / span;
            real[k] = Number((left.v + frac * (right.v - left.v)).toFixed(2));
          }
        }
      }
    }

    const lastReportedIdx = realReported.lastIndexOf(true);
    if (lastReportedIdx !== -1 && lastReportedIdx < labels.length - 1) {
      for (let j = lastReportedIdx + 1; j < labels.length; j++) {
        real[j] = null;
      }
    }
    for (const label of labels) {
      if (idealMap.has(label)) {
        ideal.push(idealMap.get(label));
      } else {
        ideal.push(null);
      }
    }

    // Extender el último punto conocido de la serie 'ideal' hasta el final
    try {
      const lastIdealIdx = (() => {
        for (let i = ideal.length - 1; i >= 0; i--) {
          if (ideal[i] != null) return i;
        }
        return -1;
      })();
      if (lastIdealIdx !== -1 && lastIdealIdx < ideal.length - 1) {
        const lastVal = ideal[lastIdealIdx];
        for (let j = lastIdealIdx + 1; j < ideal.length; j++) {
          ideal[j] = Number(lastVal != null ? Number(lastVal).toFixed(2) : 100);
        }
      }
    } catch (e) {
      console.warn('buildProgressSeries: extend-ideal error', e);
    }

    // Forzar que la serie ideal empiece desde 0 en la fecha inicial del proyecto
    const idealStartIso = start ? toISODate(start) : null;
    if (idealStartIso) {
      const startIdx = labels.indexOf(idealStartIso);
      if (startIdx !== -1) {
        ideal[startIdx] = 0;
      }
    }

    // Interpolar la línea ideal usando interpolación suave también
    if (ideal.length > 0) {
      const idealPoints = [];
      for (let i = 0; i < ideal.length; i++) {
        if (ideal[i] != null) {
          idealPoints.push({ label: labels[i], value: Number(ideal[i]) });
        }
      }
      
      if (idealPoints.length >= 2) {
        const smoothIdeal = smoothInterpolation(idealPoints, labels);
        for (let i = 0; i < labels.length; i++) {
          if (smoothIdeal[i] !== null) {
            ideal[i] = smoothIdeal[i];
          }
        }
      } else {
        // Fallback a interpolación lineal para la línea ideal
        const idealAnchors = [];
        for (let i = 0; i < ideal.length; i++) {
          if (ideal[i] != null) idealAnchors.push({ i, v: Number(ideal[i]) });
        }
        
        if (idealAnchors.length > 1) {
          for (let a = 0; a < idealAnchors.length - 1; a++) {
            const left = idealAnchors[a];
            const right = idealAnchors[a + 1];
            const span = right.i - left.i;
            if (span <= 0) continue;
            for (let k = left.i; k <= right.i; k++) {
              const frac = (k - left.i) / span;
              ideal[k] = Number((left.v + frac * (right.v - left.v)).toFixed(2));
            }
          }
        }
      }
    }
    
    // Interpolar lineal temporalmente desde la fecha de inicio hasta el primer valor real > 0
    try {
      if (start && labels.length > 0) {
        const times = labels.map(l => new Date(l).getTime());
        const firstPosIdx = real.findIndex(v => Number(v) > 0);
        const startTime = new Date(labels[0]).getTime();
        if (firstPosIdx > 0 && times[firstPosIdx] > startTime) {
          const tFirst = times[firstPosIdx];
          const vFirst = Number(real[firstPosIdx]);
          const denom = tFirst - startTime;
          if (denom > 0) {
            for (let i = 0; i < firstPosIdx; i++) {
              const ti = times[i];
              const fracTime = Math.min(1, Math.max(0, (ti - startTime) / denom));
              // Interpolamos el valor, pero mantenemos realReported=false para que
              // las etiquetas no se muestren en puntos interpolados.
              real[i] = Number((vFirst * fracTime).toFixed(2));
            }
          }
        }
      }
    } catch (e) {
      console.warn('buildProgressSeries: interpolation error', e);
    }

    // devolver también el mapa de puntos reportados por el backend para poder dibujar labels solo allí
    return { labels, ideal, real, realReported };
  }
  
  // Fallback: formato legacy (actividades + avances) - mantener funcionalidad existente
  const start = proj.fechaInicio ? new Date(proj.fechaInicio) : null;
  const end = proj.fechaCierre ? new Date(proj.fechaCierre) : null;

  const avances = progress.avances || [];

  // Compatibilidad con nuevo formato: actividades anidadas en objetivos con pesoObjetivo
  const objetivos = Array.isArray(progress.objetivos) ? progress.objetivos : [];
  let sumaPesosObjetivos = 0;
  const pesoPorActividad = new Map(); // idActividad -> peso combinado (pesoObjetivo * pesoActividad)
  const usarObjetivos = objetivos.length > 0;
  if (usarObjetivos) {
    for (const obj of objetivos) {
      const pObj = Number(obj.pesoObjetivo ?? obj.peso) || 0;
      if (pObj <= 0) continue;
      sumaPesosObjetivos += pObj;
      const acts = Array.isArray(obj.actividades) ? obj.actividades : [];
      for (const a of acts) {
        const id = a.id ?? a.actividadId;
        if (id == null) continue;
        const pAct = Number(a.peso) || 0;
        const combined = pObj * pAct;
        const prev = pesoPorActividad.get(id) || 0;
        pesoPorActividad.set(id, prev + combined);
      }
    }
  } else {
    // Fallback legacy: progresos con actividades planas
    const actividades = progress.actividades || [];
    sumaPesosObjetivos = actividades.reduce((acc,a)=>acc + (Number(a.peso)||0), 0) || 0;
    for (const a of actividades) {
      if (a.id == null) continue;
      pesoPorActividad.set(a.id, Number(a.peso)||0);
    }
  }

  // Fechas clave: inicio, todas las fechas de avances, fin
  const dateSet = new Set();
  if (start) dateSet.add(toISODate(start));
  avances.forEach(av => { if (av.fecha) dateSet.add(toISODate(av.fecha)) });
  if (end) dateSet.add(toISODate(end));
  const labels = Array.from(dateSet).sort();

  // Pre agrupar avances por fecha
  const avancesPorFecha = new Map();
  for (const av of avances) {
    const f = toISODate(av.fecha);
    if (!avancesPorFecha.has(f)) avancesPorFecha.set(f, []);
    avancesPorFecha.get(f).push({ idActividad: av.idActividad, por: Number(av.porCumplido)||0 });
  }

  // Estado actual de cumplimiento por actividad (último máximo conocido)
  const cumplimientoActual = new Map(Array.from(pesoPorActividad.keys()).map(id => [id, 0]));

  const ideal = [];
  const real = [];

  const startTime = start ? new Date(start).getTime() : null;
  const endTime = end ? new Date(end).getTime() : null;
  const totalMs = (startTime!=null && endTime!=null) ? Math.max(1, endTime - startTime) : null;

  for (const label of labels) {
    // Actualizar cumplimiento real con avances de la fecha
    const cambios = avancesPorFecha.get(label) || [];
    // Para cada actividad en esta fecha sumar los avances repetidos y luego cap a 100
    const sumaPorActividadHoy = new Map();
    for (const c of cambios) {
      if (!pesoPorActividad.has(c.idActividad)) continue; // ignorar actividades que no tienen peso
      const val = Math.min(100, Math.max(0, c.por));
      const prev = sumaPorActividadHoy.get(c.idActividad) || 0;
      const nuevo = Math.min(100, prev + val); // suma acumulada en el día, limitada a 100
      sumaPorActividadHoy.set(c.idActividad, nuevo);
    }
    // Acumular avances entre fechas: progreso acumulado = prev + suma del día (cap 100)
    for (const [actId, sumVal] of sumaPorActividadHoy.entries()) {
      const prev = cumplimientoActual.get(actId) || 0;
      const nuevo = Math.min(100, prev + sumVal);
      cumplimientoActual.set(actId, nuevo);
    }

    // Calcular avance real alineado con backend y ponderado por objetivo:
    // porcentajeProyectoDia = ( sum( (pesoObjetivo * pesoActividad) * porCumplidoActividad ) ) / (100 * sumaPesosObjetivos)
    let sumaPonderada = 0;
    for (const [actId, peso] of pesoPorActividad.entries()) {
      const comp = cumplimientoActual.get(actId) || 0; // 0..100
      sumaPonderada += peso * comp; // (pesoObj * pesoAct) * porcentaje
    }
    let porcentaje = 0;
    if (sumaPesosObjetivos > 0) {
      if (usarObjetivos) {
        // Objetivos: divisor 100 * sumaPesosObjetivos
        porcentaje = sumaPonderada / (100 * sumaPesosObjetivos);
      } else {
        // Legacy actividades: promedio ponderado clásico
        porcentaje = sumaPonderada / sumaPesosObjetivos; // ya queda en 0..100
      }
      if (porcentaje > 100) porcentaje = 100;
    }
    real.push(Number(porcentaje.toFixed(2)));

    // Ideal lineal
    if (totalMs != null) {
      const current = new Date(label).getTime();
      const frac = Math.min(1, Math.max(0, (current - startTime) / totalMs));
      ideal.push(Number((frac * 100).toFixed(2)));
    } else {
      // Si faltan fechas del proyecto, aproximar usando índice
      const idx = labels.indexOf(label);
      ideal.push(Number(((idx / Math.max(1, labels.length - 1)) * 100).toFixed(2)));
    }
  }

  // Asegurar que la serie termine en la fecha de cierre del proyecto (si existe)
  try {
    const endISO = end ? toISODate(end) : null;
    if (endISO) {
      const lastLabel = labels.length > 0 ? labels[labels.length - 1] : null;
      if (lastLabel !== endISO) {
        labels.push(endISO);
        real.push(null);
        ideal.push(100);
      } else {
        ideal[ideal.length - 1] = 100;
      }
    }
  } catch (e) {
    console.warn('buildProgressSeries: end-append error', e);
  }

  // Interpolar lineal temporalmente desde la fecha de inicio hasta el primer valor real > 0
  try {
    if (start && labels.length > 0) {
      const times = labels.map(l => new Date(l).getTime());
      const firstPosIdx = real.findIndex(v => Number(v) > 0);
      const startTime = new Date(labels[0]).getTime();
      if (firstPosIdx > 0 && times[firstPosIdx] > startTime) {
        const tFirst = times[firstPosIdx];
        const vFirst = Number(real[firstPosIdx]);
        const denom = tFirst - startTime;
        if (denom > 0) {
          for (let i = 0; i < firstPosIdx; i++) {
            const ti = times[i];
            const fracTime = Math.min(1, Math.max(0, (ti - startTime) / denom));
            real[i] = Number((vFirst * fracTime).toFixed(2));
          }
        }
      }
    }
  } catch (e) {
    console.warn('buildProgressSeries (fallback) interpolation error', e);
  }

  return { labels, ideal, real };
}

export default { buildProgressSeries, toISODate, calculateProjectProgress, calculateObjectiveProgress };
