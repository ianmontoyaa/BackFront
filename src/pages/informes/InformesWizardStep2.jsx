import React, { useState } from 'react';
import { useActividades } from '../../hooks/useActividades';
import { useNumericInputs } from '../../hooks/useNumericInputs';
import { useSemanasHoras } from '../../hooks/useSemanasHoras';
import { validationUtils } from '../../utils/informesUtils';
import { getCurrentWeek } from '../../utils/weekUtils';
import './InformesWizardStep2.css';
import { ActivitiesIcon, TimerIcon } from '../../components/common/Icons';
import BudgetChargeDistribution from '../../components/informes/BudgetChargeDistribution';
import '../../components/informes/BudgetChargeDistribution.css';
import { ConditionalRender } from '../../components/auth/RoleProtectedRoute';
import { CARGOS } from '../../services/permisosService';
import NovedadInput from '../../components/informes/NovedadInput';

const InformesWizardStep2 = ({ 
  selectedProjects, 
  onNext, 
  onBack, 
  onCancel, 
  initialActivityData = {}, 
  initialCargoData = {}, 
  onActivityDataChange, 
  onCargoDataChange,
  initialNovedadesData = {}, // mapa { actividadId: novedad }
  onNovedadesChange // callback para persistir novedades en el padre
}) => {
  const {
    proyectosData,
    selectedObjetivos,
    activityData,
    loading,
    error,
    handleObjetivoChange,
    handleActivityDataChange,
    handleProyectoCargoChange,
    getCurrentObjetivo,
    processDataForNext
  } = useActividades(selectedProjects, initialActivityData, onActivityDataChange, initialCargoData, onCargoDataChange);

  useNumericInputs();
  const [showValidation, setShowValidation] = useState(false);
  // novedadesData como mapa { [actividadId]: novedadObj }
  const normalizeInitialNovedades = (input) => {
    if (!input) return {};
    // Si viene como array, convertir a mapa por idActividadObj
    if (Array.isArray(input)) {
      const map = {};
      input.forEach(n => {
        if (n && (n.idActividadObj || n.idActividadObj === 0)) map[n.idActividadObj] = n;
      });
      return map;
    }
    // Si ya es un objeto/mapa, retornarlo
    if (typeof input === 'object') return input;
    return {};
  };

  const [novedadesData, setNovedadesData] = useState(() => normalizeInitialNovedades(initialNovedadesData));

  const currentWeek = getCurrentWeek();
  const { horasMaximas, loading: loadingHoras, error: errorHoras, validarHorasTotales } = useSemanasHoras(currentWeek);

  // Función para manejar cambios en las novedades
  const handleNovedadChange = (actividadId, novedadData) => {
    setNovedadesData(prev => {
      const next = {
        ...prev,
        [actividadId]: novedadData
      };
      // Notificar al padre para persistencia si se pasó el callback
      onNovedadesChange && onNovedadesChange(next);
      return next;
    });
  };

  // Función para calcular el porcentaje total de una actividad
  const calculateTotalPercentage = (actividad, datos) => {
    const porcentajeActual = actividad.porCumplido || 0;
    const avanceAdicional = parseFloat(datos.avance || 0);
    return porcentajeActual + avanceAdicional;
  };

  // Función para manejar cambios en los inputs de actividad con validación en tiempo real
  const handleActivityInputChange = (actividadId, field, value) => {
    setShowValidation(false);
    handleActivityDataChange(actividadId, field, value);
  };

  // Función para validar si se debe mostrar novedad cuando cambia el focus
  const handleInputBlur = (actividad) => {
    const datos = activityData[actividad.id] || {};
    const porcentajeTotal = calculateTotalPercentage(actividad, datos);
    
    // Mostrar novedad solo cuando el porcentaje total < 100%
    if (porcentajeTotal < 100) {
      const hasAvance = datos.avance !== undefined && datos.avance !== null && String(datos.avance).trim() !== '' && !Number.isNaN(parseFloat(datos.avance));
      const avanceNumeric = hasAvance ? parseFloat(datos.avance) : 0;
      
      // Si hay avance reportado y no existe novedad, crear una novedad vacía para activar el componente
      if (avanceNumeric > 0 && !novedadesData[actividad.id]) {
        handleNovedadChange(actividad.id, {
          idActividadObj: actividad.id,
          descripcion: '',
          semana: currentWeek,
          estado: 'ACTIVO'
        });
      }
    } else {
      // Si el porcentaje total >= 100%, remover la novedad si existe
      if (novedadesData[actividad.id]) {
        setNovedadesData(prev => {
          const newData = { ...prev };
          delete newData[actividad.id];
          // Notificar al padre
          onNovedadesChange && onNovedadesChange(newData);
          return newData;
        });
      }
    }
  };

  const handleNext = () => {

    setShowValidation(true);
    
    const totalHoras = validationUtils.calculateTotalHours(activityData, proyectosData);
    
    const hasErrors = validationUtils.checkHasValidationErrors(activityData, proyectosData, { 
      requirePair: true,
      horasMaximas: horasMaximas
    });
    
  // Validar novedades obligatorias para actividades con porcentaje total < 100% y avance reportado
    let hasNovedadErrors = false;
    
    // Recorrer todas las actividades para verificar si necesitan novedad
    proyectosData.forEach(proyecto => {
      const objetivoActual = getCurrentObjetivo(proyecto);
      if (objetivoActual) {
        objetivoActual.actividades.forEach(actividad => {
          const datos = activityData[actividad.id] || {};
          const porcentajeTotal = calculateTotalPercentage(actividad, datos);
          const hasAvance = datos.avance !== undefined && datos.avance !== null && String(datos.avance).trim() !== '' && !Number.isNaN(parseFloat(datos.avance));
          const avanceNumeric = hasAvance ? parseFloat(datos.avance) : 0;
          
          // Solo validar novedad si porcentaje total < 100% y hay avance
          if (porcentajeTotal < 100 && avanceNumeric > 0) {
            const novedad = novedadesData[actividad.id];
            if (!novedad || !novedad.descripcion || novedad.descripcion.trim() === '') {
              hasNovedadErrors = true;
            }
          }
        });
      }
    });
    
    if (hasErrors || hasNovedadErrors) return;

    // Si no hay errores, limpiamos el estado de validación y avanzamos
    setShowValidation(false);
    const informeData = processDataForNext();
    
    // Preparar novedades para envío - solo las que están completas
    const novedadesParaEnvio = Object.values(novedadesData || {})
      .filter(novedad => novedad && novedad.descripcion && novedad.descripcion.trim() !== '');
    
    onNext({ informeData, proyectosData, novedades: novedadesParaEnvio });
  };

  if (loading) {
    return (
      <div className="wizard-step">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Cargando actividades...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="wizard-step">
        <div className="error-container">
          <h3>Error al cargar actividades</h3>
          <p>{error}</p>
          <div className="error-actions">
            <button onClick={onBack} className="btn-secondary">
              Volver
            </button>
            <button onClick={() => window.location.reload()} className="btn-primary">
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wizard-step">
      <div className="step-header">
        <h2>Configurar Actividades del Informe</h2>
        <p>Para cada proyecto, selecciona el objetivo y configura las horas y avances de las actividades.</p>
        
        {/* Error al cargar horas máximas */}
        {errorHoras && (
          <div className="weekly-hours-error-msg">
            <span>No se pudieron cargar las horas máximas de la semana: {errorHoras}</span>
          </div>
        )}
      </div>

      <div className="proyectos-container">
        {proyectosData.map(proyecto => {
          const objetivoActual = getCurrentObjetivo(proyecto);
          const stats = validationUtils.calculateProjectStats(proyecto, selectedObjetivos, activityData);
          
          return (
            <div key={proyecto.proyectoId} className="proyecto-container">
              <div className="proyecto-header">
                <div className="proyecto-title-section">
                  <h3 className="proyecto-nombre">{proyecto.proyectoNombre}</h3>
                  {/* Indicadores a nivel de proyecto - mostrar el acumulado de todos los objetivos */}
                  <div className="proyecto-stats">
                    <div className="stat-badge stat-actividades">
                      <ActivitiesIcon size={16} className="stat-svg-icon" aria-hidden="true" />
                      <span className="stat-value">{stats.actividadesRegistradas}</span>
                      <span className="stat-label">Actividades</span>
                    </div>
                    <div className="stat-badge stat-horas">
                      <TimerIcon size={16} className="stat-svg-icon" aria-hidden="true" />
                      <span className="stat-value">{stats.horasTotales.toFixed(1)}</span>
                      <span className="stat-label">Horas</span>
                    </div>
                  </div>
                </div>
                <div className="objetivo-selector">
                  <label htmlFor={`objetivo-${proyecto.proyectoId}`}>Objetivo:</label>
                  <select
                    id={`objetivo-${proyecto.proyectoId}`}
                    value={selectedObjetivos[proyecto.proyectoId] || ''}
                    onChange={(e) => handleObjetivoChange(proyecto.proyectoId, parseInt(e.target.value))}
                    className="objetivo-select"
                  >
                    {(proyecto.objetivos || []).map(objetivo => (
                      <option key={objetivo.objetivoId} value={objetivo.objetivoId}>
                        {objetivo.objetivoNombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {objetivoActual && (
                <div className="actividades-container">
                  <div className="actividades-grid">
                    {objetivoActual.actividades.map(actividad => {
                      const estaCompleta = actividad.porCumplido >= 100;
                      const avanceMaximo = Math.max(0, 100 - actividad.porCumplido);
                      const datos = activityData[actividad.id] || {};

                      // determinar si los campos tienen valor real (no undefined/null/"")
                      const hasHoras = datos.horas !== undefined && datos.horas !== null && String(datos.horas).trim() !== '' && !Number.isNaN(parseFloat(datos.horas));
                      const hasAvance = datos.avance !== undefined && datos.avance !== null && String(datos.avance).trim() !== '' && !Number.isNaN(parseFloat(datos.avance));
                      const avanceNumeric = hasAvance ? parseFloat(datos.avance) : 0;
                      const avanceExcede = hasAvance && avanceNumeric > avanceMaximo;
                      
                      // Calcular porcentaje total para determinar si mostrar novedad
                      const porcentajeTotal = calculateTotalPercentage(actividad, datos);
                      // Mostrar novedad solo cuando porcentaje total < 100% Y hay avance reportado
                      const requiereNovedad = (porcentajeTotal < 100 && avanceNumeric > 0) || novedadesData[actividad.id];

                      return (
                      <div key={actividad.id} className={`actividad-card ${estaCompleta ? 'completed' : ''}`}>
                        <div className="actividad-header">
                          <h5 className="actividad-nombre">{actividad.nombre}</h5>
                          <div className="actividad-progreso-actual">
                            <span className="progreso-label">Progreso actual:</span>
                            <div className="progreso-bar">
                              <div 
                                className="progreso-fill" 
                                style={{ width: `${actividad.porCumplido}%` }}
                              ></div>
                            </div>
                            <span className="progreso-text">{actividad.porCumplido}%</span>
                          </div>
                          {/* Eliminado badge de texto. Para consistencia visual dejamos un placeholder mínimo si no está completa */}
                          {!estaCompleta && (
                            <div className="actividad-badge-placeholder" aria-hidden="true"></div>
                          )}
                        </div>
                        
                        <div className="actividad-inputs">
                          <div className="actividad-inputs-row">
                          <div className="input-group input-group-horas">
                            <label htmlFor={`horas-${actividad.id}`}>Horas trabajadas:</label>
                            <input
                              type="number"
                              id={`horas-${actividad.id}`}
                              min="0"
                              step="0.5"
                              placeholder="0"
                              value={datos.horas || ''}
                              onChange={(e) => handleActivityInputChange(actividad.id, 'horas', e.target.value)}
                              onBlur={() => handleInputBlur(actividad)}
                              className={`form-input ${estaCompleta ? 'disabled' : ''} ${(showValidation && hasHoras && !hasAvance) ? 'input-error' : ''}`}
                              onWheel={(e) => e.currentTarget.blur()}
                              disabled={estaCompleta}
                            />
                            {showValidation && hasHoras && !hasAvance && (
                              <div className="input-error-text">Ingresa también el porcentaje de avance</div>
                            )}
                          </div>
                          
                          <div className="input-group input-group-avance">
                            <label htmlFor={`avance-${actividad.id}`}>Avance:</label>
                            <div className="input-with-suffix">
                              <input
                                type="number"
                                id={`avance-${actividad.id}`}
                                min="0"
                                max={avanceMaximo}
                                placeholder="0"
                                value={datos.avance || ''}
                                onChange={(e) => handleActivityInputChange(actividad.id, 'avance', e.target.value)}
                                onBlur={() => handleInputBlur(actividad)}
                                className={`form-input ${estaCompleta ? 'disabled' : ''} ${(showValidation && (avanceExcede || (hasAvance && !hasHoras))) ? 'input-error' : ''}`}
                                onWheel={(e) => e.currentTarget.blur()}
                                disabled={estaCompleta}
                              />
                              <span className="input-suffix">%</span>
                            </div>
                            {/* Indicador máximo removido: la validación ahora es visual (borde rojo). Mostrar texto de error si aplica */}
                            {showValidation && avanceExcede && (
                              <div className="input-error-text">Máximo permitido: {avanceMaximo}%</div>
                            )}
                            {showValidation && hasAvance && !hasHoras && (
                              <div className="input-error-text">Ingresa también las horas trabajadas</div>
                            )}
                          </div>
                          </div>
                        </div>
                        
                        {/* Componente de novedad - solo se muestra cuando hay avance reportado */}
                        {requiereNovedad && (
                          <NovedadInput
                            actividadId={actividad.id}
                            semana={currentWeek}
                            onChange={(novedadData) => handleNovedadChange(actividad.id, novedadData)}
                            value={novedadesData[actividad.id]}
                            showValidation={showValidation}
                          />
                        )}
                      </div>
                    )})}
                  </div>
                  
                  {/* Componente de Cargo de Presupuesto - Solo visible para ADMINISTRADOR y PRESUPUESTAL */}
                  <ConditionalRender requiredCargo={CARGOS.PRESUPUESTAL}>
                    <BudgetChargeDistribution
                      values={proyecto}
                      errors={{}}
                      onChange={(e) => handleProyectoCargoChange(proyecto.proyectoId, e.target.name, e.target.value)}
                      isEditMode={true}
                    />
                  </ConditionalRender>
                </div>
              )}
            </div>
          );
        })}

        {proyectosData.length === 0 && (
          <div className="empty-state">
            <p>No se encontraron objetivos para los proyectos seleccionados.</p>
          </div>
        )}
      </div>

      <div className="wizard-actions">
        <button type="button" onClick={onBack} className="btn-secondary">
          Atrás
        </button>
        <button 
          type="button" 
          onClick={handleNext} 
          className="btn-primary"
        >
          Siguiente
        </button>
      </div>

      {/* Mostrar validación de horas semanales solo cuando se valida */}
      {showValidation && horasMaximas && (
        (() => {
          const totalHoras = validationUtils.calculateTotalHours(activityData, proyectosData);
          const validacion = validarHorasTotales(totalHoras);
          return (
            <div className="weekly-hours-validation">
              <div className="weekly-hours-info">
                <span className="weekly-hours-label">Horas del informe:</span>
                <span className="weekly-hours-value">{totalHoras.toFixed(1)} horas</span>
                <span className="weekly-hours-separator">•</span>
                <span className="weekly-hours-label">Máximo semanal:</span>
                <span className="weekly-hours-value">{horasMaximas} horas</span>
              </div>
              {validacion.excede ? (
                <div className="weekly-hours-error">
                  <strong>Advertencia:</strong> Se excede el límite por {validacion.diferencia.toFixed(1)} horas
                </div>
              ) : (
                <div className="weekly-hours-ok">
                  ✓ Dentro del límite (quedan {validacion.diferencia.toFixed(1)} horas disponibles)
                </div>
              )}
            </div>
          );
        })()
      )}
    </div>
  );
};

export default InformesWizardStep2;