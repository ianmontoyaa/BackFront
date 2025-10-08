import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { userService, USER_PROFILES } from "../../services/userService";
import { useToast } from "../../hooks/useToast";
import { formatThousands, toNumber, toDigits } from "../../utils/formatters/numberFormatter";
import { ReportCheckIcon } from "../common/Icons";
import "./RegistroUsuarioForm.css";

const RegistroUsuarioForm = ({ onSuccess, onCancel }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  
  // Detectar modo edición desde route state o props
  const editUser = location.state?.editUser;
  const isEditMode = !!editUser;
  const userId = editUser?.id;

  const [formData, setFormData] = useState({
    nombre: "",
    apellidos: "",
    departamento: "DEIDE",
    gerencia: "GECTI", // Inicializar con GECTI por defecto
    password: "",
    confirmPassword: "",
    nivel: 1,
    roles: [],
    salario: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Cargar datos del usuario en modo edición
  useEffect(() => {
    if (isEditMode && userId) {
      loadUserData();
    }
  }, [isEditMode, userId]);

  const loadUserData = async () => {
    setIsLoading(true);
    try {
      const result = await userService.getUserById(userId);
      if (result.success) {
        const userData = result.data;
        setFormData({
          nombre: userData.username || "",
          apellidos: userData.apellidos || "",
          departamento: userData.departamento || "DEIDE",
          gerencia: userData.gerencia || "GECTI",
          password: "", // No cargar contraseña por seguridad
          confirmPassword: "",
          nivel: 1, // Usar valor por defecto
          roles: userData.roles || [],
          // Mostrar salario directamente (viene desde backend)
          salario: userData.salario ? formatThousands(Math.ceil(userData.salario)) : ""
        });
      } else {
        showToast(result.error || 'Error al cargar datos del usuario', 'error');
        navigate('/usuarios');
      }
    } catch (error) {
      console.error('Error al cargar usuario:', error);
      showToast('Error inesperado al cargar usuario', 'error');
      navigate('/usuarios');
    } finally {
      setIsLoading(false);
    }
  };

  // Validaciones del formulario
  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) newErrors.nombre = 'El nombre es obligatorio';
    if (!formData.apellidos.trim()) newErrors.apellidos = 'Los apellidos son obligatorios';
    if (!formData.gerencia.trim()) newErrors.gerencia = 'La gerencia es obligatoria';

    // En modo edición, la contraseña es opcional
    if (!isEditMode) {
      if (!formData.password) {
        newErrors.password = 'La contraseña es obligatoria';
      } else if (formData.password.length < 6) {
        newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
      } else {
        // Requerir al menos una mayúscula y un número en creación
        const hasUpper = /[A-Z]/.test(formData.password);
        const hasNumber = /[0-9]/.test(formData.password);
        if (!hasUpper || !hasNumber) {
          newErrors.password = 'La contraseña debe contener al menos una letra mayúscula y un número';
        }
      }

      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Confirma la contraseña';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Las contraseñas no coinciden';
      }
    } else {
      // En modo edición, validar solo si se ingresó contraseña
      if (formData.password && formData.password.length < 6) {
        newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
      }
      if (formData.password && formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Las contraseñas no coinciden';
      }
    }

    if (!formData.roles || !Array.isArray(formData.roles) || formData.roles.length === 0) {
      newErrors.roles = 'Selecciona al menos un rol';
    }

    // Usar toNumber para parsear valores formateados (puntos de miles)
    if (!formData.salario || toNumber(formData.salario) <= 0) {
      newErrors.salario = 'Ingresar un salario válido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // Si es el campo salario, formatear en tiempo real manteniendo solo dígitos
    if (name === 'salario') {
      const digits = toDigits(value);
      const formatted = digits ? formatThousands(digits) : '';
      setFormData(prev => ({ ...prev, salario: formatted }));
      if (errors.salario) setErrors(prev => ({ ...prev, salario: '' }));
      return;
    }
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar error específico cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleRolesChange = (e) => {
    const { options } = e.target;
    const selected = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) selected.push(options[i].value);
    }
    setFormData(prev => ({ ...prev, roles: selected }));
    if (errors.roles) setErrors(prev => ({ ...prev, roles: '' }));
  };

  const handleSalarioBlur = () => {
    if (!formData.salario) return;
    const n = toNumber(formData.salario);
    setFormData(prev => ({ ...prev, salario: n ? formatThousands(n) : '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const isValid = validateForm();
    if (!isValid) {
      // Obtener el primer error actualizado desde el estado 'errors'
      const currentErrors = {};
      // validateForm() actualiza 'errors' de forma sincrona en este contexto, pero para garantizar
      // tomamos el contenido que acaba de establecerse leyendo el mismo objeto (lo más cercano posible)
      // Mostramos un mensaje genérico si no logramos obtener el detalle.
      const firstErrorKey = Object.keys(errors)[0];
      const firstErrorMessage = firstErrorKey ? errors[firstErrorKey] : 'Corrige los campos del formulario';
      showToast(firstErrorMessage || 'Corrige los campos del formulario', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      // Construir payload según contrato
      const payload = {
        nombre: formData.nombre.trim(),
        apellidos: formData.apellidos.trim(),
        departamento: formData.departamento,
        gerencia: formData.gerencia.trim(),
        nivel: Number(formData.nivel),
        roles: formData.roles,
        // Enviar el salario tal como se muestra (el backend ahora espera `salario` directamente)
        salario: toNumber(formData.salario) ? Math.ceil(toNumber(formData.salario)) : 0
      };

      // Solo incluir contraseña si se proporcionó
      if (formData.password) {
        payload.password = formData.password;
      }

      let result;
      if (isEditMode) {
        result = await userService.updateUser(userId, payload);
      } else {
        result = await userService.register(payload);
      }

      if (result.success) {
        const successMessage = isEditMode ? 'Usuario actualizado exitosamente' : 'Usuario registrado exitosamente';
        showToast(successMessage, 'success');
        setSubmitSuccess(true);
        
        if (onSuccess) {
          onSuccess(result.data);
        }
        
        // Redirigir después de 2 segundos
        setTimeout(() => {
          navigate('/usuarios');
        }, 2000);
      } else {
        const errorMessage = isEditMode ? 'Error al actualizar usuario' : 'Error al registrar usuario';
        showToast(result.error || errorMessage, 'error');
      }
    } catch (error) {
      console.error('Error en formulario:', error);
      const errorMessage = isEditMode ? 'Error inesperado al actualizar usuario' : 'Error inesperado al registrar usuario';
      showToast(errorMessage, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getProfileDisplayName = (profile) => {
    const profileNames = {
      [USER_PROFILES.ADMIN]: 'Administrador',
      [USER_PROFILES.TECNICO]: 'Técnico',
      [USER_PROFILES.PRESUPUESTAL]: 'Presupuestal',
      [USER_PROFILES.GESTOR]: 'Gestor',
      [USER_PROFILES.MONITOR]: 'Monitor'
    };
    return profileNames[profile] || profile;
  };

  const getRoleColor = (role) => {
    const colors = {
      ADMIN: 'admin',
      TECNICO: 'tecnico',
      PRESUPUESTAL: 'presupuestal',
      GESTOR: 'gestor',
      MONITOR: 'monitor'
    };
    return colors[role] || 'default';
  };

  const handleFinalize = () => {
    navigate('/usuarios');
  };

  return (
    <div className="registro-usuario-form">
      {isLoading ? (
        // Estado de carga
        <div className="form-container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Cargando datos del usuario...</p>
          </div>
        </div>
      ) : submitSuccess ? (
        // Mensaje de confirmación
        <div className="form-container">
          <div className="form-header">
            <h2>{isEditMode ? 'Usuario Actualizado' : 'Usuario Registrado'}</h2>
            <p>{isEditMode ? 'El usuario ha sido actualizado exitosamente' : 'El usuario ha sido creado exitosamente en el sistema'}</p>
          </div>
          
          <div className="cp-success-message">
            <div className="cp-success-icon">
              <ReportCheckIcon size={48} className="cp-success-check-icon" />
            </div>
            <h4>{isEditMode ? 'Actualización completada exitosamente' : 'Registro completado exitosamente'}</h4>
            <p>El usuario <strong>{formData.nombre} {formData.apellidos}</strong> ha sido {isEditMode ? 'actualizado' : 'registrado'} en el sistema con los roles seleccionados.</p>
            <p>Serás redirigido automáticamente a la lista de usuarios.</p>
          </div>

          <div className="form-actions">
            <button type="button" onClick={handleFinalize} className="btn-primary">
              Ver Lista de Usuarios
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="form-container">
        <div className="form-header">
          <h2>{isEditMode ? 'Editar Usuario' : 'Registro de Usuario'}</h2>
          <p>{isEditMode ? 'Modifica los campos que desees actualizar' : 'Completa todos los campos para crear un nuevo usuario'}</p>
        </div>

        <div className="form-grid single-column">

          <div className="form-group">
            <label htmlFor="Ru-nombre">Nombre * {isEditMode && <span className="readonly-note">(solo lectura)</span>}</label>
            <input type="text" id="Ru-nombre" name="nombre" value={formData.nombre} onChange={handleInputChange} className={errors.nombre ? 'error' : ''} placeholder="Ingresa el nombre" disabled={isSubmitting} readOnly={isEditMode} />
            {errors.nombre && <span className="error-message">{errors.nombre}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="Ru-apellidos">Apellidos * {isEditMode && <span className="readonly-note">(solo lectura)</span>}</label>
            <input type="text" id="Ru-apellidos" name="apellidos" value={formData.apellidos} onChange={handleInputChange} className={errors.apellidos ? 'error' : ''} placeholder="Ingresa los apellidos" disabled={isSubmitting} readOnly={isEditMode} />
            {errors.apellidos && <span className="error-message">{errors.apellidos}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="Ru-departamento">Departamento *</label>
            <select id="Ru-departamento" name="departamento" value={formData.departamento} onChange={handleInputChange} disabled={isSubmitting}>
              <option value="DEIDE">DEIDE</option>
              <option value="DEGEI">DEGEI</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="Ru-gerencia">Gerencia *</label>
            <select id="Ru-gerencia" name="gerencia" value={formData.gerencia} onChange={handleInputChange} disabled={isSubmitting} className={errors.gerencia ? 'error' : ''}>
              <option value="GECTI">GECTI</option>
            </select>
            {errors.gerencia && <span className="error-message">{errors.gerencia}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="Ru-password">Contraseña {isEditMode ? '(opcional)' : '*'}</label>
            <div className="password-input-container">
              <input type={showPassword ? 'text' : 'password'} id="Ru-password" name="password" value={formData.password} onChange={handleInputChange} disabled={isSubmitting} placeholder={isEditMode ? 'Dejar vacío para mantener la actual' : ''} />
              <button
                type="button"
                className="lf-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isSubmitting}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="Ru-confirmPassword">Confirmar Contraseña {isEditMode ? '(opcional)' : '*'}</label>
            <div className="password-input-container">
              <input type={showConfirmPassword ? 'text' : 'password'} id="Ru-confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleInputChange} disabled={isSubmitting} placeholder={isEditMode ? 'Confirmar nueva contraseña si se cambia' : ''} />
              <button
                type="button"
                className="lf-password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={isSubmitting}
                aria-label={showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showConfirmPassword ? (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
          </div>

          <div className="form-group">
            <label>Roles *</label>
            <div className="roles-grid">
              {Object.values(USER_PROFILES).map(r => (
                <label key={r} className={`role-checkbox role-${getRoleColor(r)}`}>
                  <input
                    type="checkbox"
                    name="roles"
                    value={r}
                    checked={(formData.roles || []).includes(r)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setFormData(prev => {
                        const nextRoles = new Set(prev.roles || []);
                        if (checked) nextRoles.add(r); else nextRoles.delete(r);
                        return { ...prev, roles: Array.from(nextRoles) };
                      });
                      if (errors.roles) setErrors(prev => ({ ...prev, roles: '' }));
                    }}
                    disabled={isSubmitting}
                  />
                  <span>{getProfileDisplayName(r)}</span>
                </label>
              ))}
            </div>
            {errors.roles && <span className="error-message">{errors.roles}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="Ru-salario">Salario *</label>
            <input type="text" id="Ru-salario" name="salario" value={formData.salario} onChange={handleInputChange} onBlur={handleSalarioBlur} disabled={isSubmitting} />
            {errors.salario && <span className="error-message">{errors.salario}</span>}
          </div>
        </div>

        <div className="nivel-box">
          <p>
            Selecciona el nivel del usuario: si quieres que el usuario tenga una vista a nivel departamental o a nivel gerencial.
          </p>
          <div className="radio-group">
            <label><input type="radio" name="nivel" value={0} checked={Number(formData.nivel) === 0} onChange={(e) => setFormData(prev => ({ ...prev, nivel: Number(e.target.value) }))} disabled={isSubmitting} /> Departamental</label>
            <label><input type="radio" name="nivel" value={1} checked={Number(formData.nivel) === 1} onChange={(e) => setFormData(prev => ({ ...prev, nivel: Number(e.target.value) }))} disabled={isSubmitting} /> Gerencial</label>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" onClick={onCancel} className="btn-secondary" disabled={isSubmitting}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>{isSubmitting ? (isEditMode ? 'Actualizando...' : 'Registrando...') : (isEditMode ? 'Actualizar Usuario' : 'Registrar Usuario')}</button>
        </div>
        </form>
      )}
    </div>
  );
};

export default RegistroUsuarioForm;