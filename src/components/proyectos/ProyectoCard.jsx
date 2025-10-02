import { memo, useMemo } from "react"
import { Link, useNavigate } from "react-router-dom"
import proyectosService from '../../services/proyectosService'

const formatCurrency = (n) =>
  typeof n === "number"
    ? n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 })
    : "-"

const formatDate = (dateString) => {
  if (!dateString) return "-"
  try {
    return new Date(dateString).toLocaleDateString("es-CO", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  } catch {
    return dateString
  }
}

const ProyectoCard = ({ proyecto }) => {
  const navigate = useNavigate();
  
  const {
    nombre,
    estado,
    departamento,
    gerencia,
    fechaInicio,
    fechaCierre,
    presupuesto,
    costoCargado,
    porCumplido,
  } = proyecto || {}

  const porcentajeUsado = useMemo(() => {
    if (!presupuesto || presupuesto <= 0) return 0;
    const costo = costoCargado || 0;
    return Math.round((costo / presupuesto) * 100);
  }, [presupuesto, costoCargado, nombre])

  const progressValue = useMemo(() => porCumplido || 0, [porCumplido])
  
  const stateMap = {
    EN_PROCESO: { cls: 'en-progreso', label: 'En Proceso' },
    PLANIFICADO: { cls: 'planificado', label: 'Planificado' },
  }

  const normalized = (estado && String(estado).toUpperCase()) || ''
  const mapped = stateMap[normalized] || { cls: String(estado).toLowerCase().replace(/\s+/g, '_'), label: estado }

  const mapBackendToWizard = (backendData) => {
    if (!backendData) return null;
    

    
    // Mapear objetivos y actividades
    const objetivos = (backendData.objetivos || []).map(obj => ({
      id: obj.id,
      nombre: obj.nombre || '',
      peso: obj.peso || '',
      porCumplido: obj.porCumplido || 0,
      actividades: (obj.actividades || []).map(act => ({
        actividadObjId: act.actividadObjId || act.actividadId || act.id || null,
        id: act.actividadId || act.id || Date.now(),
        nombre: act.nombre || '',
        fechaInicial: act.fechaInicial || '',
        fechaFinal: act.fechaFinal || '',
        peso: act.peso || '',
        porCumplido: act.porCumplido || 0
      }))
    }));

    return {
      // Información básica
      nombre: backendData.nombre || '',
      fechaInicio: backendData.fechaInicio || '',
      fechaCierre: backendData.fechaCierre || '',
      departamento: backendData.departamento || '',
      gerencia: backendData.gerencia || '',
      presupuesto: backendData.presupuesto || '',
      montoReal: backendData.montoReal || '',
      costoCargado: backendData.costoCargado || '',
      objGeneral: backendData.objGeneral || '',
      estado: backendData.estado || 'EN_PROCESO',
      tipoProyecto: backendData.tipoProyecto || '',
      identificador: backendData.identificador || '',
      personal: backendData.personal || '',
      papeleria: backendData.papeleria || '',
      transporte: backendData.transporte || '',
      asesoria: backendData.asesoria || '',
      materiales: backendData.materiales || '',
      otros: backendData.otros || '',
      objetivos: objetivos
    };
  };

  const handleEdit = async () => {
    try {
      // Cargar datos del proyecto
      const response = await proyectosService.getProjectDetails(proyecto.id);
      if (!response.success) {
        console.error('Error al obtener datos del proyecto:', response.error);
        return;
      }

  // Cargar distribución de presupuesto (si existe)
      const distribucionResponse = await proyectosService.getDistribucionPresupuesto(proyecto.id);
      let distribucionData = null;
      
      if (distribucionResponse.success && distribucionResponse.data) {
        distribucionData = distribucionResponse.data;
      }

      // Combinar datos del proyecto con distribución de presupuesto
      const combinedData = {
        ...response.data,
        // Agregar campos de distribución si existen
        ...(distribucionData && {
          personal: distribucionData.personal || '',
          papeleria: distribucionData.papeleria || '',
          transporte: distribucionData.transporte || '',
          asesoria: distribucionData.asesoria || '',
          materiales: distribucionData.materiales || '',
          otros: distribucionData.otros || ''
        })
      };

      const mappedData = mapBackendToWizard(combinedData);
      navigate(`/proyectos/${proyecto.id}/editar`, { 
        state: { 
          initialData: mappedData, 
          isEditMode: true,
          proyectoId: proyecto.id 
        } 
      });
    } catch (error) {
      console.error('Error al cargar proyecto para edición:', error);
      // Navegar sin datos, la página de edición manejará la carga
      navigate(`/proyectos/${proyecto.id}/editar`);
    }
  };

  return (
    <div className="proyecto-card">
      <div className="proyecto-card__header">
        <div>
          <h3 className="proyecto-card__title">{nombre}</h3>
          <p className="proyecto-card__subtitle">
            {departamento} • {gerencia}
          </p>
        </div>
  <span className={`badge estado-${mapped.cls}`}>{mapped.label}</span>
      </div>

  

      <div className="proyecto-card__progress">
        <div className="progress-label">
          <span>Progreso del Proyecto</span>
          <span>{progressValue}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progressValue}%` }}></div>
        </div>
      </div>

  

      <div className="proyecto-card__budget">
        <div className="budget-title">Informacion general</div>
        <div className="budget-grid">
          <div className="budget-item">
            <span className="budget-label">Presupuesto Total</span>
            <span className="budget-value">{formatCurrency(presupuesto)}</span>
          </div>
          <div className="budget-item">
            <span className="budget-label">Usado ({porcentajeUsado}%)</span>
            <span className="budget-value budget-used">{formatCurrency(costoCargado)}</span>
          </div>
        </div>
        <div className="budget-dates">
          <div className="budget-item">
            <span className="budget-label">Fecha de Inicio</span>
            <span className="budget-value">{formatDate(fechaInicio)}</span>
          </div>
          <div className="budget-item">
            <span className="budget-label">Fecha de Cierre</span>
            <span className="budget-value">{formatDate(fechaCierre)}</span>
          </div>
        </div>
      </div>

      <div className="proyecto-card__actions">
        <Link to={`/proyectos/${proyecto.id}`} className="action-link">
          Ver Detalles
        </Link>
        <button
          type="button"
          onClick={handleEdit}
          className="action-link action-link--primary"
        >
          Editar
        </button>
      </div>
    </div>
  )
}

export default memo(ProyectoCard)

