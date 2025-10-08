// Validaciones para Paso 2: Objetivos y Actividades
import { validateEntityName } from '../validation';

// Valida nombres de objetivos (requerido/longitud + duplicados case-insensitive)
// Retorna un objeto { [objetivoId]: { nombre: 'mensaje' } }
export const validateObjetivoNombres = (objetivos = []) => {
	const names = objetivos.map(o => ({ id: o.id, raw: o.nombre || '' }));
	const seen = new Map();
	const errors = {};

	for (const { id, raw } of names) {
		const trimmed = raw.trim();
		const lower = trimmed.toLowerCase();

		const basicErr = validateEntityName(raw);
		if (basicErr) errors[id] = { ...(errors[id] || {}), nombre: basicErr };

		if (lower) {
			if (seen.has(lower)) {
				errors[id] = { ...(errors[id] || {}), nombre: 'Nombre duplicado de objetivo' };
			} else {
				seen.set(lower, id);
			}
		}
	}

	return errors;
};

// Valida suma de pesos de objetivos <= 100
// Retorna string de error o ''
// Requiere que la suma de los pesos de los objetivos sea aproximadamente 100
// Retorna string de error o ''
export const validateSumaPesosObjetivos = (objetivos = [], tolerance = 0.1) => {
	const sum = objetivos.reduce((acc, o) => {
		const v = parseFloat(o.peso);
		return acc + (Number.isFinite(v) ? v : 0);
	}, 0);
	// Permitir una pequeña tolerancia para errores de punto flotante
	if (Math.abs(sum - 100) > tolerance) {
		return `La suma de los pesos de los objetivos debe ser 100 (actual: ${sum.toFixed(1)}%)`;
	}
	return '';
};

// Valida suma de pesos de actividades por objetivo <= 100
// Retorna mapa { [objetivoId]: 'mensaje' }
// Requiere que la suma de los pesos de las actividades por objetivo sea aproximadamente 100
// Retorna mapa { [objetivoId]: 'mensaje' }
export const validateSumaPesosActividadesPorObjetivo = (objetivos = [], tolerance = 0.1) => {
	const map = {};
	objetivos.forEach(o => {
		const actividades = o.actividades || [];
		// Si no hay actividades en el objetivo, no validar suma (permitir objetivos vacíos)
		if (actividades.length === 0) {
			return;
		}

		const sum = actividades.reduce((acc, a) => {
			const v = parseFloat(a.peso);
			return acc + (Number.isFinite(v) ? v : 0);
		}, 0);

		if (Math.abs(sum - 100) > tolerance) {
			map[o.id] = `La suma de los pesos de las actividades debe ser 100 (actual: ${sum.toFixed(1)}%)`;
		}
	});
	return map;
};

// Valida el formulario del Paso 2 completo
// Retorna { isValid, errors } con estructura compatible con el componente
export const validateStep2 = (objetivos = []) => {
	const errors = {};

	// Errores de nombres por objetivo
	const nameErrors = validateObjetivoNombres(objetivos);
	Object.assign(errors, nameErrors);

	// Error global de suma de pesos de objetivos (usar tolerancia razonable)
	const objetivosPesoErr = validateSumaPesosObjetivos(objetivos, 0.1);
	if (objetivosPesoErr) errors.pesoObjetivos = objetivosPesoErr;

	// Errores de suma de pesos de actividades por objetivo
	const actMap = validateSumaPesosActividadesPorObjetivo(objetivos, 0.1);
	Object.entries(actMap).forEach(([id, msg]) => {
		errors[id] = { ...(errors[id] || {}), actividades: msg };
	});

	return { isValid: Object.keys(errors).length === 0, errors };
};

// Valida que las fechas de una actividad estén dentro del rango del proyecto
// Recibe fechas de actividad y fechas del proyecto
// Retorna objeto con errores de fecha o vacío
export const validateActividadFechasRango = (fechaInicial, fechaFinal, fechaInicioProyecto, fechaCierreProyecto) => {
	const errors = {};
	
	// Si no hay fechas del proyecto definidas, no validar rango
	if (!fechaInicioProyecto || !fechaCierreProyecto) {
		return errors;
	}
	
	// Si no hay fechas de actividad, no validar (otros validadores manejan requeridos)
	if (!fechaInicial || !fechaFinal) {
		return errors;
	}
	
	const fechaInicioAct = new Date(fechaInicial);
	const fechaFinalAct = new Date(fechaFinal);
	const fechaInicioProy = new Date(fechaInicioProyecto);
	const fechaCierreProy = new Date(fechaCierreProyecto);
	
	// Validar que la fecha inicial de la actividad esté dentro del rango del proyecto
	if (fechaInicioAct < fechaInicioProy) {
		errors.fechaInicial = 'La fecha inicial no puede ser anterior al inicio del proyecto';
	} else if (fechaInicioAct > fechaCierreProy) {
		errors.fechaInicial = 'La fecha inicial no puede ser posterior al cierre del proyecto';
	}
	
	// Validar que la fecha final de la actividad esté dentro del rango del proyecto
	if (fechaFinalAct < fechaInicioProy) {
		errors.fechaFinal = 'La fecha final no puede ser anterior al inicio del proyecto';
	} else if (fechaFinalAct > fechaCierreProy) {
		errors.fechaFinal = 'La fecha final no puede ser posterior al cierre del proyecto';
	}
	
	return errors;
};

// Validación de formulario de Actividad (crear/editar)
// Recibe formData de actividad, la lista actual de actividades del objetivo, y las fechas del proyecto
// Retorna { isValid, errors }
export const validateActividadForm = (formData, actividadesDelObjetivo = [], fechaInicioProyecto = null, fechaCierreProyecto = null) => {
	const errors = {};

	// Nombre requerido/longitud
	const nameErr = validateEntityName(formData?.nombre);
	if (nameErr) errors.nombre = nameErr;

	// Fechas obligatorias y validad de rango
	if (!formData?.fechaInicial) {
		errors.fechaInicial = 'La fecha de inicio es obligatoria';
	}
	if (!formData?.fechaFinal) {
		errors.fechaFinal = 'La fecha final es obligatoria';
	}
	if (formData?.fechaInicial && formData?.fechaFinal) {
		if (new Date(formData.fechaInicial) >= new Date(formData.fechaFinal)) {
			errors.fechaFinal = 'La fecha final debe ser posterior a la fecha inicial';
		}
	}

	// Peso obligatorio y rango aceptable
	const pesoVal = formData?.peso;
	if (pesoVal === undefined || pesoVal === null || String(pesoVal).trim() === '') {
		errors.peso = 'El peso es obligatorio';
	} else {
		const num = parseFloat(pesoVal);
		if (!Number.isFinite(num) || num < 0 || num > 100) {
			errors.peso = 'El peso debe ser un número entre 0 y 100';
		}
	}

	// Duplicado dentro del mismo objetivo (ignorar la propia actividad si edita)
	const currentId = formData?.id;
	const target = (formData?.nombre || '').trim().toLowerCase();
	if (target) {
		const dup = (actividadesDelObjetivo || []).some(a => (
			(a.nombre || '').trim().toLowerCase() === target && a.id !== currentId
		));
		if (dup) {
			errors.nombre = 'Ya existe una actividad con este nombre en el objetivo';
		}
	}

	// Validar que las fechas de la actividad estén dentro del rango del proyecto
	const rangoErrors = validateActividadFechasRango(
		formData?.fechaInicial, 
		formData?.fechaFinal, 
		fechaInicioProyecto, 
		fechaCierreProyecto
	);
	Object.assign(errors, rangoErrors);

	return { isValid: Object.keys(errors).length === 0, errors };
};
