import React, { useState, useRef, useEffect } from 'react';
import FormInput from '../common/FormInput';
import ActividadInput from '../common/ActividadInput';
import './ProyectoWizardStep2.css';
import { validateStep2, validateActividadForm } from '../../utils/validation/objectiveValidation';
import { generateId } from '../../utils/idGenerator';
import { formatDateFriendly } from '../../utils/formatters/dateFormatter';
import { scrollToFirstError } from '../../utils/ui/scrollToFirstError';

const ProyectoWizardStep2 = ({ data, onDataChange, onNext, onBack, isEditMode = false }) => {
  const [objetivos, setObjetivos] = useState(data.objetivos || [{
    id: generateId(),
    nombre: '',
    peso: '',
    porCumplido: 0.0,
    actividades: []
  }]);
  const [showNewActivityForm, setShowNewActivityForm] = useState({});
  const [editingActivity, setEditingActivity] = useState({});
  const [errors, setErrors] = useState({});

  // Agregar nuevo objetivo
  const handleAddObjetivo = () => {
    const nuevoObjetivo = {
  id: generateId(),
      nombre: '',
      peso: '',
      porCumplido: 0.0,
      actividades: []
    };
    const nuevosObjetivos = [...objetivos, nuevoObjetivo];
  setObjetivos(nuevosObjetivos);
  updateFormData(nuevosObjetivos);
  };

  // Actualizar objetivo
  const handleObjetivoChange = (objetivoId, field, value) => {
    const nuevosObjetivos = objetivos.map(obj => 
      obj.id === objetivoId ? { ...obj, [field]: value } : obj
    );
  setObjetivos(nuevosObjetivos);
  updateFormData(nuevosObjetivos);
  };

  // Eliminar objetivo
  const handleDeleteObjetivo = (objetivoId) => {
    if (objetivos.length > 1) {
      const nuevosObjetivos = objetivos.filter(obj => obj.id !== objetivoId);
  setObjetivos(nuevosObjetivos);
  updateFormData(nuevosObjetivos);
    }
  };

  // Agregar actividad a un objetivo
  const handleAddActividad = (objetivoId) => {
    setShowNewActivityForm(prev => ({
      ...prev,
      [objetivoId]: true
    }));
  };

  // Guardar nueva actividad
  const handleSaveActividad = (objetivoId, actividadData) => {
    const nuevaActividad = {
  id: generateId(),
      ...actividadData
    };

    const nuevosObjetivos = objetivos.map(obj => {
      if (obj.id === objetivoId) {
        return {
          ...obj,
          actividades: [...(obj.actividades || []), nuevaActividad]
        };
      }
      return obj;
    });

    setObjetivos(nuevosObjetivos);
    updateFormData(nuevosObjetivos);
    setShowNewActivityForm(prev => ({
      ...prev,
      [objetivoId]: false
    }));
  };

  // Sincronizar estado local con prop `data` cuando cambie externamente
  useEffect(() => {
    if (Array.isArray(data?.objetivos)) {
      setObjetivos(data.objetivos);
    }
  }, [data]);

  // Iniciar edición de una actividad existente
  const handleEditActividad = (objetivoId, actividad) => {
  setEditingActivity(prev => ({ ...prev, [objetivoId]: actividad }));
  setShowNewActivityForm(prev => ({ ...prev, [objetivoId]: true }));
  };

  // Guardar actividad editada (reemplaza por id)
  const handleSaveEditedActividad = (objetivoId, actividadData) => {
    const nuevosObjetivos = objetivos.map(obj => {
      if (obj.id === objetivoId) {
        return {
          ...obj,
          actividades: obj.actividades.map(act => act.id === actividadData.id ? { ...act, ...actividadData } : act)
        };
      }
      return obj;
    });

  setObjetivos(nuevosObjetivos);
  updateFormData(nuevosObjetivos);
  setShowNewActivityForm(prev => ({ ...prev, [objetivoId]: false }));
  setEditingActivity(prev => ({ ...prev, [objetivoId]: null }));
  };

  // Cancelar nueva actividad
  const handleCancelActividad = (objetivoId) => {
    setShowNewActivityForm(prev => ({
      ...prev,
      [objetivoId]: false
    }));
  setEditingActivity(prev => ({ ...prev, [objetivoId]: null }));
  };

  // Eliminar actividad
  const handleDeleteActividad = (objetivoId, actividadId) => {
    const nuevosObjetivos = objetivos.map(obj => {
      if (obj.id === objetivoId) {
        return {
          ...obj,
          actividades: obj.actividades.filter(act => act.id !== actividadId)
        };
      }
      return obj;
    });

  setObjetivos(nuevosObjetivos);
  updateFormData(nuevosObjetivos);
  };



  // Actualizar datos del formulario
  const updateFormData = (nuevosObjetivos) => {
    onDataChange({ objetivos: nuevosObjetivos });
  };

  const handleNext = () => {
    // Validación completa del paso 2
    const { isValid, errors: stepErrors } = validateStep2(objetivos);
    setErrors(stepErrors);

    if (!isValid) {

      setTimeout(() => scrollToFirstError(containerRef), 0);
      return;
    }

    onDataChange({ objetivos: objetivos });
    onNext();
  };

  const containerRef = useRef(null);

  return (
    <div className="wizard-step" ref={containerRef}>
      <div className="step-header">
        <h3>Objetivos y Actividades</h3>
        <p>Ingrese los datos pertinentes</p>
      </div>

      <div className="objetivos-container">
  {errors.pesoObjetivos && <div className="global-error error-message">{errors.pesoObjetivos}</div>}
    {objetivos.map((objetivo, index) => (
          <ObjetivoCard
            key={objetivo.id}
            objetivo={objetivo}
            index={index}
            onObjetivoChange={handleObjetivoChange}
            onDeleteObjetivo={handleDeleteObjetivo}
            onAddActividad={handleAddActividad}
            onSaveActividad={handleSaveActividad}
            onSaveEditedActividad={handleSaveEditedActividad}
            onCancelActividad={handleCancelActividad}
            onDeleteActividad={handleDeleteActividad}
            onEditActividad={handleEditActividad}
            showNewActivityForm={!!showNewActivityForm[objetivo.id]}
            editingActivity={editingActivity[objetivo.id]}
            canDelete={objetivos.length > 1}
            errors={errors}
            fechaInicioProyecto={data?.fechaInicio}
            fechaCierreProyecto={data?.fechaCierre}
            isEditMode={isEditMode}
          />
        ))}

        <div className="add-objetivo-container">
          {!isEditMode && (
            <button
              type="button"
              className="btn-add-objetivo"
              onClick={handleAddObjetivo}
            >
              Nuevo objetivo
            </button>
          )}
        </div>
      </div>

      <div className="wizard-actions">
        <button type="button" className="btn-secondary" onClick={onBack}>
          Atrás
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={handleNext}
          title="Continuar"
        >
          Continuar
        </button>
      </div>
    </div>
  );
};

// Componente para cada objetivo
const ObjetivoCard = ({
  objetivo,
  onObjetivoChange,
  onDeleteObjetivo,
  onAddActividad,
  onSaveActividad,
  onSaveEditedActividad,
  onCancelActividad,
  onDeleteActividad,
  onEditActividad,
  showNewActivityForm,
  editingActivity,
  canDelete,
  errors,
  fechaInicioProyecto,
  fechaCierreProyecto,
  isEditMode = false
}) => {
  return (
    <div className="objetivo-card">
      <div className="objetivo-header">
        <h4>Crear objetivo</h4>
        <div className="header-actions">
          <button
            type="button"
            className="btn-add-actividad"
            onClick={() => onAddActividad(objetivo.id)}
            disabled={showNewActivityForm || isEditMode}
          >
            Agregar actividad
          </button>
          {canDelete && !isEditMode && (
            <button
              type="button"
              className="btn-delete-objetivo"
              onClick={() => onDeleteObjetivo(objetivo.id)}
              title="Eliminar objetivo"
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div className="objetivo-form">
        {/* Campo Nombre - ancho completo */}
        <div className="objetivo-nombre-group center-label">
          <label htmlFor={`objetivo-nombre-${objetivo.id}`} className="form-label">Nombre*</label>
          <input
            type="text"
            id={`objetivo-nombre-${objetivo.id}`}
            name="nombre"
            value={objetivo.nombre}
            onChange={(e) => onObjetivoChange(objetivo.id, 'nombre', e.target.value)}
            className={`form-input ${errors && errors[objetivo.id] && errors[objetivo.id].nombre ? 'error' : ''}`}
            placeholder="Nombre del objetivo / MAX 50 caracteres"
            required
            disabled={isEditMode}
          />
          {errors && errors[objetivo.id] && errors[objetivo.id].nombre && (
            <span className="form-error error-message">{errors[objetivo.id].nombre}</span>
          )}
        </div>

        {/* Campo Peso - compacto debajo */}
        <div className="objetivo-peso-wrapper">
          <FormInput
            id={`objetivo-peso-${objetivo.id}`}
            label="Peso en el proyecto"
            name="peso"
            value={objetivo.peso}
            onChange={(e) => onObjetivoChange(objetivo.id, 'peso', e.target.value)}
            type="number"
            step="0.1"
            min="0"
            max="100"
            required
            placeholder="peso"
          />
        </div>
        
        <div className="objetivo-divider"></div>
        {errors && errors[objetivo.id] && errors[objetivo.id].actividades && (
          <div className="error-message objetivo-actividades-error">{errors[objetivo.id].actividades}</div>
        )}
      </div>

      {/* Formulario para nueva actividad (modo crear o editar) */}
    {showNewActivityForm && (
        <NuevaActividadForm
          objetivoId={objetivo.id}
          actividades={objetivo.actividades || []}
          onSave={editingActivity ? (id, data) => onSaveEditedActividad(objetivo.id, data) : onSaveActividad}
          onCancel={onCancelActividad}
          initialData={editingActivity || null}
          fechaInicioProyecto={fechaInicioProyecto}
          fechaCierreProyecto={fechaCierreProyecto}
          isEditMode={isEditMode}
        />
      )}

  {/* Lista de actividades */}
      <div className="actividades-section">
        {objetivo.actividades && objetivo.actividades.length > 0 && (
          <table className="actividades-table">
            <thead>
              <tr>
                <th>ACTIVIDAD</th>
                <th>PERÍODO</th>
                <th>PROGRESO</th>
                <th>PESO</th>
                <th aria-hidden="true"></th>
              </tr>
            </thead>
            <tbody>
              {objetivo.actividades.map((actividad) => {
                const inicio = actividad.fechaInicial || '';
                const fin = actividad.fechaFinal || '';
                const pct = Math.min(100, Math.max(0, Number(actividad.porCumplido) || 0));
                return (
                  <tr key={actividad.id}>
                    <td className="actividad-name">{actividad.nombre}</td>
                    <td className="actividad-periodo">{inicio && fin ? `${inicio} → ${fin}` : inicio || fin}</td>
                    <td className="actividad-progress">
                      <div className="progress-cell">
                        <span className="progress-label-text">{pct.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="actividad-peso">
                      {actividad.peso !== undefined && actividad.peso !== null && actividad.peso !== '' ? `${Number(actividad.peso).toFixed(1)}%` : '-'}
                    </td>
                    <td className="actividad-actions-cell">
                      <button type="button" className="btn-edit-actividad" onClick={() => onEditActividad(objetivo.id, actividad)} title="Editar actividad">✎</button>
                      {!isEditMode && (
                        <button type="button" className="btn-delete-actividad" onClick={() => onDeleteActividad(objetivo.id, actividad.id)} title="Eliminar actividad">×</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// Componente para formulario de nueva actividad
  const NuevaActividadForm = ({ objetivoId, actividades = [], onSave, onCancel, initialData, fechaInicioProyecto, fechaCierreProyecto, isEditMode = false }) => {
  const [formData, setFormData] = useState({
    nombre: initialData?.nombre || '',
    fechaInicial: initialData?.fechaInicial || '',
    fechaFinal: initialData?.fechaFinal || '',
    peso: initialData?.peso || '',
    porCumplido: initialData?.porCumplido || 0.0,
    id: initialData?.id || Date.now(),
    // Preservar actividadObjId si existe (identificador backend)
    actividadObjId: initialData?.actividadObjId || initialData?.actividadObjId === 0 ? initialData.actividadObjId : null
  });
  
  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Limpiar error cuando el usuario cambie el campo
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
  const actividadesDelObjetivo = actividades || [];
  const { isValid, errors: errs } = validateActividadForm(formData, actividadesDelObjetivo, fechaInicioProyecto, fechaCierreProyecto);
  // Mantener errores locales por campo
  setErrors(errs || {});
    return isValid;
  };

  const handleSave = () => {
    if (validateForm()) {
      onSave(objetivoId, formData);
      setFormData({
        nombre: '',
        fechaInicial: '',
        fechaFinal: '',
        peso: '',
        porCumplido: 0.0,
        id: Date.now()
      });
    }
  };

  return (
    <div className="nueva-actividad-form">
      <h5>Nueva actividad</h5>
      
  {/* Primera fila: 3 campos */}
  <div className="actividad-row-1">
        <FormInput
          id={`actividad-fechaInicial-${objetivoId}`}
          label="Fecha de inicio"
          name="fechaInicial"
          type="date"
          value={formData.fechaInicial}
            onChange={(e) => handleChange('fechaInicial', e.target.value)}
          required
            error={errors.fechaInicial}
        />
        <FormInput
          id={`actividad-fechaFinal-${objetivoId}`}
          label="Fecha final"
          name="fechaFinal"
          type="date"
          value={formData.fechaFinal}
            onChange={(e) => handleChange('fechaFinal', e.target.value)}
            required
            error={errors.fechaFinal}
        />
        <FormInput
          id={`actividad-peso-${objetivoId}`}
          label="Peso en el objetivo"
          name="peso"
          type="number"
          step="0.1"
          min="0"
          max="100"
          value={formData.peso}
            onChange={(e) => handleChange('peso', e.target.value)}
            required
            error={errors.peso}
        />
      </div>

      {/* Segunda fila: Descripción (label arriba) */}
      <div className="actividad-row-2">
        <ActividadInput
          id={`actividad-nombre-${objetivoId}`}
          name="nombre"
          value={formData.nombre}
          onChange={(e) => handleChange('nombre', e.target.value)}
          placeholder="Nombre de la actividad / MAX 50 caracteres"
          label="Nombre"
          required
          error={errors.nombre}
          hideLabel={false}
          disabled={isEditMode}
        />
      </div>

      <div className="actividad-actions">
        <button type="button" className="btn-save-actividad" onClick={handleSave}>
          Guardar
        </button>
        <button type="button" className="btn-cancel-actividad" onClick={() => onCancel(objetivoId)}>
          Cancelar
        </button>
      </div>
    </div>
  );
};

// Componente para mostrar actividad guardada
const ActividadItem = ({ actividad, onDelete, onEdit }) => {
  const formatDate = (dateString) => formatDateFriendly(dateString, 'es-ES');

  return (
    <div className="actividad-item">
      <div className="actividad-content">
        <div className="actividad-nombre">{actividad.nombre}</div>
        <div className="actividad-dates">
          {actividad.fechaInicial && (
            <div className="actividad-date-item">
              <span className="actividad-date-icon"></span>
              <span className="actividad-date">{formatDate(actividad.fechaInicial)}</span>
            </div>
          )}
          {actividad.fechaFinal && (
            <div className="actividad-date-item">
              <span className="actividad-date-icon end"></span>
              <span className="actividad-date">{formatDate(actividad.fechaFinal)}</span>
            </div>
          )}
        </div>
      </div>
      <button
        type="button"
        className="btn-delete-actividad"
        onClick={onDelete}
        title="Eliminar actividad"
      >
        ×
      </button>
      <button
        type="button"
        className="btn-edit-actividad"
        onClick={onEdit}
        title="Editar actividad"
      >
        ✎
      </button>
    </div>
  );
};

export default ProyectoWizardStep2;
