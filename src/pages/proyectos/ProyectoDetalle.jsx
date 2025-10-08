import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import proyectosService from "../../services/proyectosService"
import "./ProyectoDetalle.css"
import ProjectProgressChart from '../../components/charts/ProjectProgressChart'
import BudgetComparisonChart from '../../components/charts/BudgetComparisonChart'
import BudgetDistributionSwitcher from '../../components/charts/BudgetDistributionSwitcher'
import '../../components/charts/charts.css'
import { buildProgressSeries, calculateObjectiveProgress } from '../../components/charts/progressUtils'

const ProyectoDetalle = () => {
  const { id } = useParams()
  const [proyecto, setProyecto] = useState(null)
  const [progressData, setProgressData] = useState(null)
  const [distributionComparison, setDistributionComparison] = useState(null)
  const [budgetDistribution, setBudgetDistribution] = useState(null) // incluye distribucionMesResponse
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [layoutMode, setLayoutMode] = useState('half')

  useEffect(() => {
    const loadProjectDetails = async () => {
      setLoading(true)
      setError(null)

      try {
        const projectResult = await proyectosService.getProjectDetails(id)

        if (projectResult.success) {
          setProyecto(projectResult.data)

          const [progressResult, comparisonResult, distribucionResult] = await Promise.all([
            proyectosService.getProyectoProgress(id),
            proyectosService.getBudgetDistributionComparison(id),
            proyectosService.getDistribucionPresupuesto(id)
          ])
          if (progressResult.success) {
            setProgressData(progressResult.data)
          } else {
            console.warn("No se pudo cargar el progreso del proyecto:", progressResult.error)
          }
          if (comparisonResult.success) {
            setDistributionComparison(comparisonResult.data)
          } else {
            console.warn("No se pudo cargar la comparación de distribución de presupuesto:", comparisonResult.error)
          }
          if (distribucionResult.success) {
            setBudgetDistribution(distribucionResult.data)
          } else {
            console.warn("No se pudo cargar la distribución de presupuesto (detalle por mes):", distribucionResult.error)
          }
        } else {
          setError(projectResult.error)
        }
      } catch (err) {
        console.error("Error inesperado:", err)
        setError("Error inesperado al cargar los datos del proyecto")
      }

      setLoading(false)
    }

    loadProjectDetails()
  }, [id])

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString) => {
    if (!dateString) return "No definida"
    try {
      const d = new Date(dateString)
      if (isNaN(d)) return dateString
      const yyyy = d.getFullYear()
      const mm = String(d.getMonth() + 1).padStart(2, "0")
      const dd = String(d.getDate()).padStart(2, "0")
      return `${yyyy}-${mm}-${dd}`
    } catch (e) {
      return dateString
    }
  }

  const getEstadoClass = (estado) => {
    const stateMap = {
      EN_PROCESO: "en-progreso",
      PLANIFICADO: "planificado",
    }
    return stateMap[estado] || (estado ? String(estado).toLowerCase().replace(/\s+/g, '_') : 'desconocido')
  }

  const getEstadoLabel = (estado) => {
    const stateMap = {
      EN_PROCESO: "En Proceso",
      PLANIFICADO: "Planificado",
    }
    return stateMap[estado] || estado
  }

  if (loading) {
    return (
      <div className="proyecto-detalle">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Cargando detalles del proyecto...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="proyecto-detalle">
        <div className="error-message">
          <h3>Error al cargar el proyecto</h3>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  if (!proyecto) {
    return (
      <div className="proyecto-detalle">
        <div className="error-message">
          <h3>Proyecto no encontrado</h3>
          <p>El proyecto solicitado no existe o no tienes permisos para verlo.</p>
        </div>
      </div>
    )
  }

  // Espacio reservado para la sección de distribución (gráfico eliminado)

  const progressSeries = buildProgressSeries(proyecto, progressData)
  // DEBUG: imprimir la serie que se pasará al chart para validar valores y reported
  // (remover este console.log cuando se confirme que todo está correcto)
  console.log('DEBUG progressSeries:', JSON.parse(JSON.stringify(progressSeries)));
  
  // Usar exclusivamente el campo que entrega el backend: porCumplido (0..100)
  const progresoGeneral = Number(progressData?.porCumplido ?? proyecto?.porCumplido ?? 0);

  return (
    <div className="proyecto-detalle">
      <div className="pd-proyecto-header">
        <div className="pd-header-content">
          <div className="pd-header-top">
            <div className="pd-project-name-container">
              <h1 className="pd-proyecto-title">{proyecto.nombre}</h1>
              {proyecto.objGeneral && <p className="pd-proyecto-descripcion">{proyecto.objGeneral}</p>}
            </div>
            <div className="pd-project-status-container">
              <span className={`pd-estado-badge ${getEstadoClass(proyecto.estado)}`}>{getEstadoLabel(proyecto.estado)}</span>
            </div>
          </div>
        </div>
      </div>

  <div className="dashboard-container">
        <div className="metrics-grid">
          <div className="metric-card budget-card">
            <div className="metric-icon-container">
              <div className="metric-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M11.8 10.9C9.53 10.31 8.8 9.7 8.8 8.75C8.8 7.66 9.81 6.9 11.5 6.9C13.28 6.9 13.94 7.75 14 9H16.21C16.14 7.28 15.09 5.7 13 5.19V3H10V5.16C8.06 5.58 6.5 6.84 6.5 8.77C6.5 11.08 8.41 12.23 11.2 12.9C13.7 13.5 14.2 14.38 14.2 15.31C14.2 16 13.71 17.1 11.5 17.1C9.44 17.1 8.63 16.18 8.5 15H6.32C6.44 17.19 8.08 18.42 10 18.83V21H13V18.85C14.95 18.5 16.5 17.35 16.5 15.3C16.5 12.46 14.07 11.5 11.8 10.9Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
            </div>
            <div className="metric-content">
              <div className="metric-label">PRESUPUESTO TOTAL</div>
              <div className="metric-value">{formatCurrency(proyecto.presupuesto)}</div>
              <div className="metric-subtitle">Total asignado al proyecto</div>
            </div>
          </div>

          <div className="metric-card progress-card">
            <div className="metric-icon-container">
              <div className="metric-icon">
                <div className="progress-circle">
                  <svg width="40" height="40" viewBox="0 0 40 40">
                    <circle cx="20" cy="20" r="15" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="3" />
                    <circle
                      cx="20"
                      cy="20"
                      r="15"
                      fill="none"
                      strokeWidth="3"
                      strokeDasharray={`${(progresoGeneral * 94.2) / 100} 94.2`}
                      strokeDashoffset="0"
                      transform="rotate(-90 20 20)"
                    />
                  </svg>
                </div>
              </div>
            </div>
            <div className="metric-content">
              <div className="metric-label">PROGRESO GENERAL</div>
              <div className="metric-value">{Number(progresoGeneral).toFixed(1)}%</div>
              <div className="metric-subtitle">Porcentaje completado</div>
            </div>
          </div>

          <div className="metric-card cost-card">
            <div className="metric-icon-container">
              <div className="metric-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M11.8 10.9C9.53 10.31 8.8 9.7 8.8 8.75C8.8 7.66 9.81 6.9 11.5 6.9C13.28 6.9 13.94 7.75 14 9H16.21C16.14 7.28 15.09 5.7 13 5.19V3H10V5.16C8.06 5.58 6.5 6.84 6.5 8.77C6.5 11.08 8.41 12.23 11.2 12.9C13.7 13.5 14.2 14.38 14.2 15.31C14.2 16 13.71 17.1 11.5 17.1C9.44 17.1 8.63 16.18 8.5 15H6.32C6.44 17.19 8.08 18.42 10 18.83V21H13V18.85C14.95 18.5 16.5 17.35 16.5 15.3C16.5 12.46 14.07 11.5 11.8 10.9Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
            </div>
            <div className="metric-content">
              <div className="metric-label">COSTO CARGADO</div>
              <div className="metric-value">{formatCurrency(proyecto.costoCargado)}</div>
              <div className="metric-subtitle">Costo Cargado</div>
            </div>
          </div>

          {typeof proyecto.montoReal !== 'undefined' && (
            <div className="metric-card real-cost-card">
              <div className="metric-icon-container">
                <div className="metric-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M11.8 10.9C9.53 10.31 8.8 9.7 8.8 8.75C8.8 7.66 9.81 6.9 11.5 6.9C13.28 6.9 13.94 7.75 14 9H16.21C16.14 7.28 15.09 5.7 13 5.19V3H10V5.16C8.06 5.58 6.5 6.84 6.5 8.77C6.5 11.08 8.41 12.23 11.2 12.9C13.7 13.5 14.2 14.38 14.2 15.31C14.2 16 13.71 17.1 11.5 17.1C9.44 17.1 8.63 16.18 8.5 15H6.32C6.44 17.19 8.08 18.42 10 18.83V21H13V18.85C14.95 18.5 16.5 17.35 16.5 15.3C16.5 12.46 14.07 11.5 11.8 10.9Z"
                      fill="currentColor"
                    />
                  </svg>
                </div>
              </div>
              <div className="metric-content">
                <div className="metric-label">MONTO REAL</div>
                <div className="metric-value">{formatCurrency(proyecto.montoReal)}</div>
                <div className="metric-subtitle">Monto Real</div>
              </div>
            </div>
          )}
        </div>

        <div className="dp-info-section">
          <h2 className="dp-section-title">Información General</h2>
          <div className="dp-info-grid">
            <div className="dp-info-item">
              <span className="dp-info-label">Departamento</span>
              <span className="dp-info-value">{proyecto.departamento}</span>
            </div>
            <div className="dp-info-item">
              <span className="dp-info-label">Gerencia</span>
              <span className="dp-info-value">{proyecto.gerencia}</span>
            </div>
            <div className="dp-info-item">
              <span className="dp-info-label">Fecha Inicio</span>
              <span className="dp-info-value">{formatDate(proyecto.fechaInicio)}</span>
            </div>
            <div className="dp-info-item">
              <span className="dp-info-label">Fecha Cierre</span>
              <span className="dp-info-value">{formatDate(proyecto.fechaCierre)}</span>
            </div>
          </div>
        </div>

        <div className="chart-section">
          <div className="chart-controls" style={{display:'flex', justifyContent:'flex-end', gap:8, marginBottom:8}}>
            <div className="layout-toggle" role="group" aria-label="Modo de distribución de gráficos">
              <button
                type="button"
                className={`layout-btn ${layoutMode === 'half' ? 'active' : ''}`}
                onClick={() => setLayoutMode('half')}
                title="Mitad y mitad"
              >
                50/50
              </button>
              <button
                type="button"
                className={`layout-btn ${layoutMode === 'expanded' ? 'active' : ''}`}
                onClick={() => setLayoutMode('expanded')}
                title="Versión ampliada"
              >
                Ampliado
              </button>
            </div>
          </div>
          <div className={`chart-split ${layoutMode === 'half' ? 'half' : 'expanded'}`} key={layoutMode}>
            <div className="chart-left">
              {distributionComparison || budgetDistribution ? (
                <BudgetDistributionSwitcher
                  key={`left-${layoutMode}`}
                  comparisonData={distributionComparison}
                  distribucionMesResponse={budgetDistribution?.distribucionMesResponse}
                  proyecto={{ fechaInicio: proyecto.fechaInicio, fechaCierre: proyecto.fechaCierre }}
                  formatCurrency={formatCurrency}
                  isExpanded={layoutMode === 'expanded'}
                />
              ) : (
                <div className="placeholder">
                  <h4>Sin datos de presupuesto</h4>
                  <p className="placeholder-sub">No hay datos de distribución</p>
                </div>
              )}
            </div>
            <div className="chart-right">
              {progressSeries && progressSeries.labels.length > 0 ? (
                <ProjectProgressChart key={`right-${layoutMode}`} series={progressSeries} title="Avance del Proyecto" isExpanded={layoutMode === 'expanded'} />
              ) : (
                <div className="placeholder">
                  <h4>Sin datos de avances</h4>
                  <p className="placeholder-sub">No hay registros de avances para graficar</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="objetivos-section">
          <div className="pd-section-header-enterprise">
            <h2 className="pd-section-title-enterprise">Objetivos del Proyecto</h2>
            <div className="pd-section-summary">
              <div className="pd-summary-item">
                <span className="pd-summary-number">{proyecto.objetivos?.length || 0}</span>
                <span className="pd-summary-label">Objetivos</span>
              </div>
              <div className="pd-summary-item">
                <span className="pd-summary-number">
                  {proyecto.objetivos?.filter((obj) => calculateObjectiveProgress(obj) === 100).length || 0}
                </span>
                <span className="pd-summary-label">Completados</span>
              </div>
              <div className="pd-summary-item">
                <span className="pd-summary-number">
                  {proyecto.objetivos?.reduce((total, obj) => total + (obj.actividades?.length || 0), 0) || 0}
                </span>
                <span className="pd-summary-label">Actividades</span>
              </div>
            </div>
          </div>

          {proyecto.objetivos && proyecto.objetivos.length > 0 ? (
            <div className="objetivos-enterprise">
              {proyecto.objetivos.map((objetivo, index) => {
                // Calcular progreso correcto del objetivo
                const progressCorrectoObjetivo = calculateObjectiveProgress(objetivo);
                
                return (
                <div key={objetivo.id} className="objetivo-enterprise">
                  <div className="objetivo-main-info">
                    <div className="objetivo-left">
                      <div className="objetivo-number">
                        <span>{String(index + 1).padStart(2, "0")}</span>
                      </div>
                      <div className="objetivo-details">
                        <h3 className="objetivo-name-enterprise">{objetivo.nombre}</h3>
                        <div className="objetivo-meta">
                          <span className="peso-enterprise">Peso: {objetivo.peso}%</span>
                          <span className="separator">•</span>
                          <span className="progreso-enterprise">Progreso: {progressCorrectoObjetivo.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="objetivo-right">
                      <div className="progress-container-enterprise">
                        <div className="progress-bar-enterprise">
                          <div className="progress-fill-enterprise" style={{ width: `${progressCorrectoObjetivo}%` }}></div>
                        </div>
                        <div
                          className={`status-badge-enterprise ${progressCorrectoObjetivo === 100 ? "completed" : progressCorrectoObjetivo > 0 ? "in-progress" : "pending"}`}
                        >
                          {progressCorrectoObjetivo === 100
                            ? "Completado"
                            : progressCorrectoObjetivo > 0
                              ? "En Progreso"
                              : "Pendiente"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {objetivo.actividades && objetivo.actividades.length > 0 && (
                    <div className="actividades-enterprise">
                      <div className="actividades-header-enterprise">
                        <h4>Actividades Asociadas</h4>
                        <span className="actividades-count">{objetivo.actividades.length} actividades</span>
                      </div>
                        <div className="actividades-table">
                        <div className="table-header">
                          <div className="col-name">Actividad</div>
                          <div className="col-dates">Período</div>
                          <div className="col-progress">Progreso</div>
                          <div className="col-status">Estado</div>
                          <div className="col-peso">Peso</div>
                        </div>
                        <div className="table-body">
                          {objetivo.actividades.map((actividad, actIndex) => (
                            <div key={actividad.actividadId} className="table-row">
                              <div className="col-name">
                                <div className="activity-name">{actividad.nombre}</div>
                              </div>
                              <div className="col-dates">
                                <div className="date-range">
                                  <span className="date-start">{formatDate(actividad.fechaInicial)}</span>
                                  <span className="date-separator">→</span>
                                  <span className="date-end">{formatDate(actividad.fechaFinal)}</span>
                                </div>
                              </div>
                              <div className="col-progress">
                                <div className="progress-wrapper">
                                  <div className="mini-progress-bar">
                                    <div
                                      className="mini-progress-fill"
                                      style={{ width: `${actividad.porCumplido}%` }}
                                    ></div>
                                  </div>
                                  <span className="progress-text">{actividad.porCumplido.toFixed(1)}%</span>
                                </div>
                              </div>
                              <div className="col-status">
                                <div
                                  className={`activity-status ${actividad.porCumplido === 100 ? "completed" : actividad.porCumplido > 0 ? "in-progress" : "pending"}`}
                                >
                                  <div className="status-dot"></div>
                                  <span>
                                    {actividad.porCumplido === 100
                                      ? "Completada"
                                      : actividad.porCumplido > 0
                                        ? "En Progreso"
                                        : "Pendiente"}
                                  </span>
                                </div>
                              </div>
                              <div className="col-peso">
                                <div className="peso-cell">{typeof actividad.peso !== 'undefined' ? `${actividad.peso}%` : typeof objetivo.peso !== 'undefined' ? `${objetivo.peso}%` : '-'}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state-enterprise">
              <div className="empty-content">
                <div className="empty-icon-enterprise">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2ZM18 20H6V4H13V9H18V20Z"
                      fill="currentColor"
                    />
                  </svg>
                </div>
                <h3>No hay objetivos definidos</h3>
                <p>Este proyecto aún no tiene objetivos configurados en el sistema.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProyectoDetalle
