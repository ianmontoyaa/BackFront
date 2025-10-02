// Utilidades de validación para formularios

// Validar email (placeholder)
export const validateEmail = () => '';

// Validar contraseña (placeholder)
export const validatePassword = () => '';

// Sanitizar entrada de texto (sin sanitización por ahora)
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim();
};

// Validar formulario de login completo
export const validateLoginForm = (email, password) => {
  const errors = {};
  
  const emailError = validateEmail(email);
  if (emailError) {
    errors.email = emailError;
  }
  
  const passwordError = validatePassword(password);
  if (passwordError) {
    errors.password = passwordError;
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Debounce para validación en tiempo real
export const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(null, args), delay);
  };
};

// Validar fuerza de contraseña
export const getPasswordStrength = (password) => {
  let score = 0;
  
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;
  
  const strength = ['Muy débil', 'Débil', 'Regular', 'Fuerte', 'Muy fuerte'];
  const colors = ['#ff4757', '#ff6b7a', '#ffa502', '#2ed573', '#20bf6b'];
  
  return {
    score,
    text: strength[score] || 'Muy débil',
    color: colors[score] || '#ff4757'
  };
};

// Validar nombre de entidad (proyecto / objetivo / actividad)
// Retorna string vacía si es válido, o mensaje de error si no
export const validateEntityName = (name) => {
  if (!name || typeof name !== 'string' || name.trim() === '') {
    return 'El nombre es requerido';
  }
  const trimmed = name.trim();
  if (trimmed.length < 3 || trimmed.length > 50) {
    return 'El nombre debe tener entre 3 y 50 caracteres';
  }
  return '';
};

// Validar unicidad del nombre de proyecto contra el backend
import proyectosService from '../services/proyectosService';
export const isProjectNameUnique = async (name) => {
  if (!name || typeof name !== 'string' || name.trim() === '') return true;
  try {
    const raw = await proyectosService.getProjectNames();
    let names = [];
    if (Array.isArray(raw)) {
      if (raw.length === 0) {
        names = [];
      } else if (typeof raw[0] === 'string') {
        // Formato antiguo: ['Proyecto A', 'Proyecto B']
        names = raw;
      } else {
        // Nuevo formato: [{ nombre: 'X', estado: 'EN_PROCESO' }, ...]
        names = raw
          .map(obj => {
            if (!obj || typeof obj !== 'object') return null;
            return obj.nombre || obj.name || obj.titulo || obj.identificador || null;
          })
          .filter(Boolean);
      }
    } else if (raw && typeof raw === 'object') {
      // En caso raro de que venga envuelto (p.e. { data: [...] })
      if (Array.isArray(raw.data)) {
        const arr = raw.data;
        if (arr.length && typeof arr[0] === 'string') names = arr; else names = arr.map(o => (o && (o.nombre || o.name || o.titulo || o.identificador)) ).filter(Boolean);
      }
    }

    const target = name.toLowerCase().trim();
    const nameExists = names.some(n => typeof n === 'string' && n.toLowerCase().trim() === target);
    return !nameExists;
  } catch (err) {
    // En caso de error de red, no bloquear al usuario
    console.error('Error comprobando unicidad del nombre de proyecto:', err);
    return true;
  }
};
