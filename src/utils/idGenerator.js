// Generador simple de IDs: usa crypto.randomUUID cuando está disponible, si no, fallback a timestamp+random
export const generateId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
};
