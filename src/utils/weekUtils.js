/**
 * Utilidad para calcular el número de semana ISO
 * Esta función se extrae de MainLayout para ser reutilizable
 */

/**
 * Calcula el número de semana ISO para una fecha dada
 * @param {Date} date - La fecha para calcular la semana
 * @returns {number} - Número de semana (1-53)
 */
export const isoWeekNumber = (date) => {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNr = (target.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNr + 3);
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  const diff = target - firstThursday;
  return 1 + Math.round(diff / (7 * 24 * 60 * 60 * 1000));
};

/**
 * Obtiene el número de semana actual
 * @returns {number} - Número de semana actual
 */
export const getCurrentWeek = () => isoWeekNumber(new Date());