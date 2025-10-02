// Formateadores numéricos reutilizables

// Convierte valores a sólo dígitos y limita longitud
export const toDigits = (value, maxLen = 15) => {
	if (value === null || value === undefined) return '';
	const str = typeof value === 'number' ? String(value) : String(value);
	let digits = str.replace(/[^\d]/g, '');
	if (digits.length > maxLen) digits = digits.slice(0, maxLen);
	return digits;
};

// Agrega separadores de miles con punto
export const formatThousands = (value) => {
	const digits = toDigits(value);
	if (!digits) return '';
	return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

// Obtiene el valor numérico crudo (string de dígitos) a partir de un formateado
export const unformatThousands = (formatted) => {
	if (formatted === null || formatted === undefined || formatted === '') return '';
	return String(formatted).replace(/\./g, '');
};

// Convierte a número seguro (NaN -> 0)
export const toNumber = (value) => {
	const digits = unformatThousands(value);
	const n = Number(digits || 0);
	return Number.isFinite(n) ? n : 0;
};

// Formatea número a COP sin decimales (display)
export const formatCurrencyCOP = (value) => {
	const n = typeof value === 'number' ? value : Number(unformatThousands(value));
	if (!Number.isFinite(n)) return '$0';
	return new Intl.NumberFormat('es-CO', {
		style: 'currency',
		currency: 'COP',
		minimumFractionDigits: 0,
	}).format(n);
};

