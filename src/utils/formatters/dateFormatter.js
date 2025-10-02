// Devuelve una fecha amigable para UI.
// Si la fecha viene ya en formato 'YYYY-MM-DD' (backend la provee así) se devuelve sin tocar
// para evitar desfases de zona horaria al construir un Date (que puede restar horas/día).
export const formatDateFriendly = (dateString, locale = 'es-CO') => {
  if (!dateString) return 'No especificado';

  // Si ya está en formato puro ISO de fecha (sin tiempo) devolver tal cual
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return dateString; // "vanilla" como pidió el usuario
  }

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Fecha inválida';
    return date.toLocaleDateString(locale);
  } catch (e) {
    return 'Error en fecha';
  }
};
