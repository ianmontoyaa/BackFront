import React, { useState, useEffect } from 'react';
import { getCurrentWeek } from '../../utils/weekUtils';
import './NovedadInput.css';
import { NovedadIcon } from '../../components/common/Icons';

/**
 * Componente para registrar novedades cuando se reporta avance en una actividad
 * @param {Object} props
 * @param {number} props.actividadId - ID de la actividad
 * @param {number} props.semana - Número de semana actual
 * @param {function} props.onChange - Callback cuando cambia la novedad
 * @param {Object} props.value - Valor actual de la novedad
 * @param {boolean} props.showValidation - Si mostrar errores de validación
 */
const NovedadInput = ({ 
  actividadId, 
  semana = getCurrentWeek(), 
  onChange, 
  value = null, 
  showValidation = false
}) => {
  const [novedad, setNovedad] = useState({
    idActividadObj: actividadId,
    descripcion: '',
    semana: semana,
    estado: 'ACTIVO', // Siempre ACTIVO como enum
    ...value
  });

  const [errors, setErrors] = useState({});

  // Actualizar novedad cuando cambia la actividad o semana
  useEffect(() => {
    setNovedad(prev => ({
      ...prev,
      idActividadObj: actividadId,
      semana: semana
    }));
  }, [actividadId, semana]);

  // Validaciones según las anotaciones del backend
  const validateNovedad = (novedadData) => {
    const newErrors = {};

    // @NotNull para idActividadObj
    if (!novedadData.idActividadObj) {
      newErrors.idActividadObj = 'El id de la actividad (ActividadObj) es obligatorio';
    }

    // @NotBlank y @Size para descripción
    if (!novedadData.descripcion || novedadData.descripcion.trim() === '') {
      newErrors.descripcion = 'La descripción es obligatoria';
    } else if (novedadData.descripcion.length > 70) {
      newErrors.descripcion = 'La descripción no puede exceder 70 caracteres';
    }

    // @NotNull y @Positive para semana
    if (!novedadData.semana) {
      newErrors.semana = 'La semana es obligatoria';
    } else if (novedadData.semana <= 0) {
      newErrors.semana = 'La semana debe ser un número positivo';
    }

    // @NotNull para estado
    if (!novedadData.estado) {
      newErrors.estado = 'El estado es obligatorio';
    }

    return newErrors;
  };

  const handleInputChange = (field, value) => {
    const updatedNovedad = {
      ...novedad,
      [field]: value
    };

    setNovedad(updatedNovedad);

    // Validar si showValidation está activo O si hay contenido en descripción
    if (showValidation || (field === 'descripcion' && updatedNovedad.descripcion.trim() !== '')) {
      const newErrors = validateNovedad(updatedNovedad);
      setErrors(newErrors);
    }

    // Notificar al componente padre
    onChange && onChange(updatedNovedad);
  };

  // Validar cuando showValidation cambia a true o cuando hay contenido
  useEffect(() => {
    if (showValidation || novedad.descripcion.trim() !== '') {
      const newErrors = validateNovedad(novedad);
      setErrors(newErrors);
    }
  }, [showValidation, novedad]);

  return (
    <div className="novedad-input-container">
      <div className="novedad-input-header">
        <h6>
          <span className="novedad-icon-wrapper"><span className="novedad-icon"><NovedadIcon size={18} /></span></span>
          Registrar Novedad
        </h6>
        <p className="novedad-input-description">
          Describe el avance realizado en esta actividad para documentar el progreso.
        </p>
      </div>

      <div className="novedad-input-form">
        <div className="novedad-input-row">
          <div className="novedad-input-group">
            <label htmlFor={`novedad-descripcion-${actividadId}`}>
              Descripción del avance *
            </label>
            <textarea
              id={`novedad-descripcion-${actividadId}`}
              value={novedad.descripcion}
              onChange={(e) => handleInputChange('descripcion', e.target.value)}
              onBlur={() => {
                if (novedad.descripcion.trim() !== '') {
                  const newErrors = validateNovedad(novedad);
                  setErrors(newErrors);
                }
              }}
              placeholder="Describe el avance realizado en esta actividad..."
              className={`novedad-textarea`}
              aria-invalid={errors.descripcion ? 'true' : 'false'}
              maxLength={70}
              rows={3}
            />
            <div className="novedad-char-counter">
              {novedad.descripcion.length}/70 caracteres
            </div>
            {errors.descripcion && (
              <div className="novedad-error-text">{errors.descripcion}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NovedadInput;