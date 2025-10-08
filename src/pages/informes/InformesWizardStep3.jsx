import React, { useMemo } from 'react';
import './InformesWizardStep3.css';
import { ActivitiesIcon, TimerIcon, ProgressIcon, ReportCheckIcon, WarningIcon } from '../../components/common/Icons';
import { useInformeSubmission } from '../../hooks/useInformeSubmission';
import { calculateInformeStats, calculateProjectedProgress, calculateProjectHours, extractCargoPresupuestoData } from '../../utils/informesStep3Utils';

const InformesWizardStep3 = ({ informeData, proyectosData, selectedProjects, novedadesData = [], onFinish, onBack, onCancel }) => {
  const {
    isSubmitting,
    submitError,
    submitSuccess,
    handleGenerateReport
  } = useInformeSubmission(onFinish);

  const stats = calculateInformeStats(informeData, selectedProjects);

  // Agrupar por proyecto: un recuadro por proyecto y dentro sus objetivos con actividades
  const groupedByProject = useMemo(() => {
    const map = new Map();
    (informeData || []).forEach(item => {
      const p = item.proyecto || {};
      const pId = p.proyectoId ?? p.id ?? `p-${Math.random()}`;
      if (!map.has(pId)) {
        map.set(pId, { proyecto: p, objetivos: [] });
      }
      map.get(pId).objetivos.push({ objetivo: item.objetivo, actividades: item.actividades || [] });
    });
    return Array.from(map.values());
  }, [informeData]);
  const cargoData = extractCargoPresupuestoData(proyectosData || []);
  const canSubmit = (informeData && informeData.length > 0) || (cargoData && cargoData.length > 0);

  console.log('🔍 InformesWizardStep3 - datos:', {
    informeData: informeData?.length || 0,
    proyectosData: proyectosData?.length || 0,
    novedadesData: novedadesData?.length || 0,
    cargoData: cargoData?.length || 0,
    canSubmit,
    proyectosDataSample: proyectosData?.[0]
  });

  const handleSubmit = () => {
    handleGenerateReport(informeData, proyectosData, novedadesData);
  };

  return (
    <div className="wizard-step">
      <div className="step-header">
        <h3>Resumen del Informe</h3>
        <p>Revisa la información antes de generar el informe semanal</p>
      </div>

      <div className="step3-content">
        <div className="informe-summary">
          <h4>Estadísticas del Informe</h4>
          <div className="summary-items">
            <div className="summary-item">
              <span className="label">Proyectos seleccionados:</span>
              <span className="value">{stats.totalProyectos}</span>
            </div>
            <div className="summary-item">
              <span className="label">Objetivos con actividades:</span>
              <span className="value">{stats.totalObjetivos}</span>
            </div>
            <div className="summary-item">
              <span className="label">Total de actividades:</span>
              <span className="value">{stats.totalActividades}</span>
            </div>
            <div className="summary-item">
              <span className="label">Actividades con avance reportado:</span>
              <span className="value">{stats.actividadesConAvance}</span>
            </div>
            <div className="summary-item highlight">
              <span className="label">Total de horas trabajadas:</span>
              <span className="value">{stats.totalHoras.toFixed(1)} horas</span>
            </div>
          </div>
        </div>

        {/* Detalle por proyecto (agrupado) */}
        <div className="projects-detail">
          <h4>Detalle por Proyecto</h4>
          {groupedByProject.map((grupo) => (
            <div key={grupo.proyecto.proyectoId} className="project-detail-card">
              <div className="project-detail-header">
                <h5 className="project-name">{grupo.proyecto.proyectoNombre}</h5>
              </div>

              {grupo.objetivos.map(({ objetivo, actividades }) => (
                <div key={objetivo.objetivoId} className="objective-block">
                  <div className="project-detail-header" style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <span className="objective-badge">{objetivo.objetivoNombre}</span>
                    <div className="activities-summary" style={{ display: 'flex', gap: 12 }}>
                      <div className="activities-count">
                        <span className="count">{actividades.length}</span>
                        <span className="label">actividades</span>
                      </div>
                      <div className="hours-total">
                        <span className="count">
                          {calculateProjectHours(actividades).toFixed(1)}
                        </span>
                        <span className="label">horas</span>
                      </div>
                    </div>
                  </div>

                  <div className="activities-list">
                    {actividades.map((actividad) => (
                      <div key={actividad.id} className="activity-summary-item">
                        <div className="activity-info">
                          <span className="activity-name">{actividad.nombre}</span>
                          <div className="activity-metrics">
                            {actividad.horasTrabajadas && (
                              <span className="metric">
                                <TimerIcon size={14} className="metric-svg-icon" aria-hidden="true" />
                                {actividad.horasTrabajadas} h
                              </span>
                            )}
                            {actividad.avanceReportado && (
                              <span className="metric">
                                <ProgressIcon size={14} className="metric-svg-icon" aria-hidden="true" />
                                {actividad.avanceReportado}% avance
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="current-progress">
                          <span className="progress-label">Progreso proyectado:</span>
                          <div className="progress-bar">
                            <div 
                              className="progress-fill-projected" 
                              style={{ width: `${calculateProjectedProgress(actividad)}%` }}
                            ></div>
                          </div>
                          <span className="progress-text">
                            {calculateProjectedProgress(actividad)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        {informeData.length === 0 && cargoData.length === 0 && (
          <div className="no-data-message">
            <div className="no-data-icon"><ActivitiesIcon size={20} className="no-data-svg" aria-hidden="true" /></div>
            <h4>Sin actividades para reportar</h4>
            <p>No se han registrado horas ni avances en ninguna actividad. Regresa al paso anterior para ingresar la información.</p>
          </div>
        )}

        {informeData.length === 0 && cargoData.length > 0 && (
          <div className="no-data-message">
            <div className="no-data-icon"><ActivitiesIcon size={20} className="no-data-svg" aria-hidden="true" /></div>
            <h4>Sin actividades, pero hay cargos de presupuesto</h4>
            <p>No se han registrado actividades, pero se detectaron cargos de presupuesto en los proyectos seleccionados. Puedes generar el informe para enviar únicamente los cargos de presupuesto.</p>
          </div>
        )}

        {/* Mensaje de error */}
        {submitError && (
          <div className="step3-error-center">
            <div className="error-message">
              <div className="error-icon"><WarningIcon size={28} /></div>
              <div className="error-text">
                <h4>Error al generar el informe</h4>
                <p>{submitError}</p>
              </div>
            </div>
          </div>
        )}

        {/* Mensaje de éxito */}
        {submitSuccess && (
          <div className="success-message">
            <div className="success-icon">
              <ReportCheckIcon size={48} className="success-check-icon" aria-hidden="true" />
            </div>
            <h4>Informe generado exitosamente</h4>
            <p>Las actividades han sido actualizadas correctamente.</p>
          </div>
        )}

        {/* Sección de confirmación */}
        {canSubmit && !submitSuccess && (
          <div className="confirmation-section">
            <h4>Confirmación</h4>
            {informeData.length > 0 ? (
              <p>
                El informe incluirá <strong>{stats.totalActividades} actividades</strong> de <strong>{stats.totalObjetivos} objetivos</strong> con un total de <strong>{stats.totalHoras.toFixed(1)} horas</strong> trabajadas.
                ¿Confirmas la generación del informe semanal?
              </p>
            ) : (
              <p>
                No hay actividades para reportar, pero se detectaron <strong>{cargoData.length}</strong> proyectos con cargos de presupuesto que serán enviados en el informe. ¿Deseas continuar?
              </p>
            )}
          </div>
        )}
      </div>

      {/* Botones de navegación */}
      <div className="wizard-actions">
        <button 
          type="button" 
          onClick={onBack}
          className="btn-secondary"
          disabled={isSubmitting || submitSuccess}
        >
          Atrás
        </button>
        <button 
          type="button" 
          onClick={onCancel}
          className="btn-secondary"
          disabled={isSubmitting}
        >
          {submitSuccess ? 'Finalizar' : 'Cancelar'}
        </button>
        <div className="actions-right">
          {!submitSuccess && (
            <button 
              type="button" 
              onClick={handleSubmit}
              className="btn-primary"
              disabled={!canSubmit || isSubmitting}
            >
              {isSubmitting ? 'Generando...' : 'Generar Informe'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default InformesWizardStep3;