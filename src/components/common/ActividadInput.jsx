import React, { useState, useEffect, useRef, memo } from 'react';
import { actividadesService } from '../../services/actividadesService';
import './ActividadInput.css';

const ActividadInput = memo(({ 
  id, 
  name,
  value, 
  onChange, 
  placeholder = "Selecciona o escribe una actividad", 
  label = "Actividad", 
  Icon, 
  disabled = false,
  error,
  required = false,
  hideLabel = false
}) => {
  const [actividades, setActividades] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [filteredActividades, setFilteredActividades] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Cargar actividades al montar el componente
  useEffect(() => {
    const loadActividades = async () => {
      setLoading(true);
      try {
        const actividadesList = await actividadesService.getActividadesNames();
        setActividades(actividadesList);
        setFilteredActividades(actividadesList);
      } catch (error) {
        console.error('Error al cargar actividades:', error);
        // En caso de error, usar array vacío para permitir escritura libre
        setActividades([]);
        setFilteredActividades([]);
      } finally {
        setLoading(false);
      }
    };

    loadActividades();
  }, []);

  // Filtrar actividades según el valor del input
  useEffect(() => {
    if (!value || value.trim() === '') {
      setFilteredActividades(actividades);
      return;
    }

    const filtered = actividades.filter(actividad =>
      actividad.nombre.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredActividades(filtered);
  }, [value, actividades]);

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleInputChange = (e) => {

    if (typeof onChange === 'function') {
      onChange(e);
    }
    setIsOpen(true);
  };

  const handleInputFocus = () => {
    setIsOpen(true);
  };

  const handleOptionClick = (actividad) => {
    const syntheticEvent = {
      target: {
        name: name,
        value: actividad.nombre
      }
    };
    
    if (typeof onChange === 'function') {
      onChange(syntheticEvent);
    }
    setIsOpen(false);
    // quitar foco para evitar que onFocus reabra el dropdown
    inputRef.current?.blur();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    } else if (e.key === 'ArrowDown' && !isOpen) {
      setIsOpen(true);
    }
  };

  const inputId = id || name;
  const hasMatches = filteredActividades.length > 0;
  const showDropdown = isOpen && !loading && (hasMatches || actividades.length > 0);

  return (
  <div className="form-group" ref={dropdownRef}>
      {!hideLabel && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="required-asterisk"> *</span>}
        </label>
      )}
      <div className="input-wrapper actividad-input-wrapper">
        {Icon && (
          <span className="input-icon">
            <Icon />
          </span>
        )}
        <input
          ref={inputRef}
          id={inputId}
          name={name}
          type="text"
          value={value || ''}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onKeyDown={handleKeyDown}
          className={`form-input actividad-input ${error ? 'error' : ''}`}
          placeholder={loading ? "Cargando actividades..." : placeholder}
          disabled={disabled || loading}
          required={required}
          autoComplete="off"
        />
        
        {showDropdown && (
          <div className="actividad-dropdown">
            {filteredActividades.length > 0 ? (
              <ul className="actividad-options">
                {filteredActividades.map((actividad, index) => (
                  <li
                    key={index}
                    className="actividad-option"
                    onClick={() => handleOptionClick(actividad)}
                  >
                    {actividad.nombre}
                  </li>
                ))}
              </ul>
            ) : (
              <div
                className="actividad-no-results"
                onClick={() => {
                  if (value) {
                    const syntheticEvent = { target: { name, value } };
                    if (typeof onChange === 'function') onChange(syntheticEvent);
                    setIsOpen(false);
                    inputRef.current?.blur();
                  }
                }}
              >
                {value ? `Usar "${value}"` : 'No hay actividades disponibles'}
              </div>
            )}
          </div>
        )}
      </div>
      {error && <span className="form-error error-message">{error}</span>}
    </div>
  );
});

ActividadInput.displayName = 'ActividadInput';

export default ActividadInput;
