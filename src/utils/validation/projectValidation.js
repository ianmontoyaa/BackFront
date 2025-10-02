import { toNumber } from '../formatters/numberFormatter';
import { validateEntityName } from '../validation';

// Valida que montoReal no exceda presupuesto. Retorna string de error o ''
export const validateMontoRealVsPresupuesto = (montoReal, presupuesto) => {
	const montoRealNumeric = toNumber(montoReal);
	const presupuestoNumeric = toNumber(presupuesto);
	if (montoRealNumeric > 0 && presupuestoNumeric > 0 && montoRealNumeric > presupuestoNumeric) {
		return 'El monto real no puede ser mayor al presupuesto';
	}
	return '';
};

// Validación completa del Paso 1. Retorna { isValid, errors }
export const validateProyectoStep1 = (formData) => {
	const errors = {};

	// Nombre
	const nameError = validateEntityName(formData?.nombre);
	if (nameError) errors.nombre = nameError;

	// Fechas
	if (!formData?.fechaInicio) {
		errors.fechaInicio = 'La fecha de inicio es requerida';
	}
	if (!formData?.fechaCierre) {
		errors.fechaCierre = 'La fecha de cierre es requerida';
	}
	if (formData?.fechaInicio && formData?.fechaCierre) {
		if (new Date(formData.fechaInicio) >= new Date(formData.fechaCierre)) {
			errors.fechaCierre = 'La fecha de cierre debe ser posterior a la fecha de inicio';
		}
	}

	// Selects básicos
	if (!formData?.departamento) {
		errors.departamento = 'El departamento es requerido';
	}
	if (!formData?.gerencia) {
		errors.gerencia = 'La gerencia es requerida';
	}

	// Presupuesto y monto real
	if (!formData?.presupuesto || toNumber(formData.presupuesto) <= 0) {
		errors.presupuesto = 'El presupuesto debe ser mayor a 0';
	}

	if (formData?.montoReal && formData?.presupuesto) {
		const montoVsPresupuesto = validateMontoRealVsPresupuesto(
			formData.montoReal,
			formData.presupuesto
		);
		if (montoVsPresupuesto) errors.montoReal = montoVsPresupuesto;
	}

	// Objetivo e identificador
	if (!formData?.objGeneral || !String(formData.objGeneral).trim()) {
		errors.objGeneral = 'El objetivo general es requerido';
	}
	if (!formData?.tipoProyecto) {
		errors.tipoProyecto = 'El tipo de proyecto es requerido';
	}
	if (!formData?.identificador || !String(formData.identificador).trim()) {
		errors.identificador = 'El identificador es requerido';
	}

	// Fase
	// Si el usuario indica que este proyecto es una fase, debe seleccionar un proyecto padre
	if (formData?.tieneFase && !formData?.proyectoFase) {
		errors.proyectoFase = 'Debe seleccionar un proyecto para la fase';
	}

	// Distribución del presupuesto (no negativos)
	if (formData?.personal !== '' && toNumber(formData.personal) < 0) {
		errors.personal = 'El valor de personal debe ser mayor o igual a 0';
	}
	if (formData?.papeleria !== '' && toNumber(formData.papeleria) < 0) {
		errors.papeleria = 'El valor de papelería debe ser mayor o igual a 0';
	}
	if (formData?.transporte !== '' && toNumber(formData.transporte) < 0) {
		errors.transporte = 'El valor de transporte debe ser mayor o igual a 0';
	}
	if (formData?.asesoria !== '' && toNumber(formData.asesoria) < 0) {
		errors.asesoria = 'El valor de asesoría debe ser mayor o igual a 0';
	}
	if (formData?.materiales !== '' && toNumber(formData.materiales) < 0) {
		errors.materiales = 'El valor de materiales debe ser mayor o igual a 0';
	}
	if (formData?.otros !== '' && toNumber(formData.otros) < 0) {
		errors.otros = 'El valor de otros debe ser mayor o igual a 0';
	}

	// Suma de distribución no excede presupuesto
	const presupuestoNumeric = toNumber(formData?.presupuesto);
	const personalNumeric = toNumber(formData?.personal);
	const papeleriaNumeric = toNumber(formData?.papeleria);
	const transporteNumeric = toNumber(formData?.transporte);
	const asesoriaNumeric = toNumber(formData?.asesoria);
	const materialesNumeric = toNumber(formData?.materiales);
	const otrosNumeric = toNumber(formData?.otros);
	const distribucionSum =
		personalNumeric +
		papeleriaNumeric +
		transporteNumeric +
		asesoriaNumeric +
		materialesNumeric +
		otrosNumeric;
	if (presupuestoNumeric > 0 && distribucionSum > presupuestoNumeric) {
		errors.distribucion = 'La suma de la distribución no puede ser mayor que el presupuesto';
	}

	return {
		isValid: Object.keys(errors).length === 0,
		errors,
	};
};
