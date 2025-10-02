import React, { useState, useEffect } from 'react';
import FormInput from '../common/FormInput';
import './ProyectoWizardStep3.css';
import { formatDateFriendly } from '../../utils/formatters/dateFormatter';
import { formatThousands, toNumber, unformatThousands } from '../../utils/formatters/numberFormatter';
import proyectosService from '../../services/proyectosService';
import { validateSubmitProject, mapSubmitProjectToApi } from '../../utils/validation/submitValidation';
import { useNavigate } from 'react-router-dom';
import { ReportCheckIcon } from '../common/Icons';

// Función auxiliar para obtener todos los meses posibles entre dos fechas
const generateMonthsBetweenDates = (startDate, endDate) => {
  if (!startDate || !endDate) return [];
  
  const startMonth = parseInt(startDate.split('-')[1]);
  const endMonth = parseInt(endDate.split('-')[1]);
  const startYear = parseInt(startDate.split('-')[0]);
  const endYear = parseInt(endDate.split('-')[0]);
  
  const months = [];
  let currentYear = startYear;
  let currentMonth = startMonth;
  
  while (currentYear < endYear || (currentYear === endYear && currentMonth <= endMonth)) {
    const monthKey = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
    months.push(monthKey);
    
    currentMonth++;
    if (currentMonth > 12) {
      currentMonth = 1;
      currentYear++;
    }
  }
  
  return months;
};

// Función auxiliar para extraer distribución mensual del formData
const extractMonthlyDistribution = (formData) => {
  const rubros = ['personal', 'papeleria', 'transporte', 'asesoria', 'materiales', 'otros'];
  const distribucionMes = {};
  
  console.log('🔍 DEBUG: Datos completos del formulario:', formData);
  
  // Obtener todos los meses posibles del proyecto
  const allMonths = generateMonthsBetweenDates(formData.fechaInicio, formData.fechaCierre);
  
  rubros.forEach(rubro => {
    const monthlyData = {};
    let hasAnyMonthlyField = false;
    
    // Verificar si este rubro tiene presupuesto asignado
    const rubroTotal = parseFloat(unformatThousands(formData[rubro]) || 0);
    if (rubroTotal <= 0) {
      return; // Skip este rubro si no tiene presupuesto
    }
    
    // Para cada mes del proyecto, inicializar con 0 si no existe
    allMonths.forEach(monthKey => {
      const fieldName = `${rubro}_${monthKey}`;
      const monthIndex = parseInt(monthKey.split('-')[1]);
      const mesKey = `mes${monthIndex}`;
      
      const rawValue = formData[fieldName];
      const value = rawValue && rawValue.toString().trim() !== '' 
        ? Number(unformatThousands(rawValue) || 0)
        : 0;
      
      console.log(`🔍 DEBUG: ${fieldName} -> rawValue: "${rawValue}" -> value: ${value}`);
      monthlyData[mesKey] = value;
      hasAnyMonthlyField = true;
    });
    
    // Agregar el rubro si tiene presupuesto asignado
    if (hasAnyMonthlyField) {
      console.log(`🔍 DEBUG: Agregando rubro ${rubro}:`, monthlyData);
      distribucionMes[rubro] = monthlyData;
    }
  });
  
  return Object.keys(distribucionMes).length > 0 ? distribucionMes : null;
};

const ProyectoWizardStep3 = ({ data, onDataChange, onNext, onBack, onCancel, goToStep, onComplete, isEditMode = false, isSubmitting: externalIsSubmitting = false }) => {
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [isEditingObjectives, setIsEditingObjectives] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    const formatted = { ...data };
    if (formatted.presupuesto !== undefined && formatted.presupuesto !== null) {
      formatted.presupuesto = formatThousands(formatted.presupuesto);
    }
    setEditData(formatted);
  }, [data]);

  const formatMoneyInput = formatThousands;

  const formatDate = (dateString) => formatDateFriendly(dateString, 'es-CO');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const navigate = useNavigate();

  const currentIsSubmitting = isEditMode ? externalIsSubmitting : isSubmitting;

  const handleEditProject = () => {
    if (typeof goToStep === 'function') {
      goToStep(1);
      return;
    }
    setEditData({ ...data });
    setIsEditingProject(true);
  };

  const handleSaveProject = async () => {
    if (isEditMode && typeof onComplete === 'function') {
      setSubmitError('');
      const sourceData = editData && Object.keys(editData).length ? editData : data;
      const validationErrors = validateSubmitProject(sourceData);
      if (validationErrors.length > 0) {
        setSubmitError(validationErrors.join('\n'));
        return;
      }
      try {
        // Llamar a onComplete que se conecta con EditarProyectoWizard (el estado de envío externo lo controla allí)
        await onComplete(sourceData);
        setIsEditingProject(false);
      } catch (err) {
        setSubmitError(err.message || 'Error al editar el proyecto');
      }
      return;
    }

    // Modo creación: solo actualizar el estado local
    onDataChange({
      nombre: editData.nombre,
      presupuesto: editData.presupuesto,
      fechaInicio: editData.fechaInicio,
      fechaCierre: editData.fechaCierre,
      departamento: editData.departamento,
      gerencia: editData.gerencia,
      objGeneral: editData.objGeneral,
      tipoProyecto: editData.tipoProyecto,
      identificador: editData.identificador
    });
    setIsEditingProject(false);
  };

  const handleEditObjectives = () => {

    if (typeof goToStep === 'function') {
      goToStep(2);
      return;
    }
    setEditData({ ...data });
    setIsEditingObjectives(true);
  };

  const handleSaveObjectives = () => {
    onDataChange({ objetivos: editData.objetivos });
    setIsEditingObjectives(false);
  };

  const handleCancelObjectives = () => {
    setEditData({ ...data });
    setIsEditingObjectives(false);
  };

  // Manejar cambios en los campos del proyecto
  const handleProjectFieldChange = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  // Manejar cambios en objetivos
  const handleObjectiveChange = (objetivoId, field, value) => {
    const nuevosObjetivos = editData.objetivos?.map(obj => 
      obj.id === objetivoId ? { ...obj, [field]: value } : obj
    ) || [];
    setEditData(prev => ({ ...prev, objetivos: nuevosObjetivos }));
  };

  // Manejar cambios en actividades
  const handleActivityChange = (objetivoId, actividadId, field, value) => {
    const nuevosObjetivos = editData.objetivos?.map(obj => {
      if (obj.id === objetivoId) {
        const nuevasActividades = obj.actividades?.map(act =>
          act.id === actividadId ? { ...act, [field]: value } : act
        ) || [];
        return { ...obj, actividades: nuevasActividades };
      }
      return obj;
    }) || [];
    setEditData(prev => ({ ...prev, objetivos: nuevosObjetivos }));
  };

  // Enviar proyecto y distribución al presionar "Finalizar"
  const handleFinalize = async () => {
    setSubmitError('');
    
    const sourceData = editData && Object.keys(editData).length ? editData : data;
    
    // En modo edición, usar onComplete que maneja la lógica de edición
    if (isEditMode && typeof onComplete === 'function') {
      try {
        const validationErrors = validateSubmitProject(sourceData);
        if (validationErrors.length > 0) {
          setSubmitError(validationErrors.join('\n'));
          return;
        }
        
        // Llamar a onComplete que se conecta con EditarProyectoWizard
        await onComplete(sourceData);
      } catch (err) {
        setSubmitError(err.message || 'Error al editar el proyecto');
      }
      return;
    }

    // Modo creación: usar la lógica original
    setIsSubmitting(true);
    try {
      const validationErrors = validateSubmitProject(sourceData);
      if (validationErrors.length > 0) {
        setSubmitError(validationErrors.join('\n'));
        return;
      }

      const apiData = mapSubmitProjectToApi(sourceData);
      const result = await proyectosService.createFullProject(apiData);
      if (!result.success) {
        throw new Error(result.error || 'Error desconocido al crear el proyecto');
      }

      // El backend devuelve explícitamente el id numérico en data.id
      const proyectoId = result?.data?.id;
      if (proyectoId) {
        try {
          const distribucionPayload = {
            personal: Number(toNumber(sourceData.personal) || 0),
            papeleria: Number(toNumber(sourceData.papeleria) || 0),
            transporte: Number(toNumber(sourceData.transporte) || 0),
            asesoria: Number(toNumber(sourceData.asesoria) || 0),
            materiales: Number(toNumber(sourceData.materiales) || 0),
            otros: Number(toNumber(sourceData.otros) || 0),
          };
          
          // Agregar distribución mensual si existe
          const distribucionMensual = extractMonthlyDistribution(sourceData);
          
          if (distribucionMensual) {
            distribucionPayload.distribucionMensual = distribucionMensual;
          }
          
          
          await proyectosService.saveDistribucionPresupuesto(proyectoId, distribucionPayload);
        } catch (distErr) {
          console.error('Error guardando distribución de presupuesto:', distErr);
        }
      }

      onDataChange({ submitResult: result.data || result });
      setShowSuccess(true);
      // Redirigir después de breve delay
      setTimeout(() => {
        if (typeof onCancel === 'function') {
          navigate('/proyectos');
        }
      }, 1800);
    } catch (err) {
      setSubmitError(err.message || 'Error desconocido al crear el proyecto');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="wizard-step">
      <div className="step-header">
        <h3>{isEditMode ? 'Resumen de cambios' : 'Resumen del proyecto'}</h3>
        <p>{isEditMode 
          ? 'Revisa los cambios antes de guardar las modificaciones' 
          : 'Revisa y edita la información de tu proyecto antes de continuar'
        }</p>
      </div>

      <div className="summary-content">
        {/* Información básica del proyecto */}
        <div className="summary-section">
          <div className="section-header">
            <h4>Información básica del proyecto</h4>
            {!isEditingProject && !isEditMode && (
              <button 
                type="button" 
                onClick={handleEditProject}
                className="btn-edit-section"
              >
                Editar proyecto
              </button>
            )}
          </div>

          {isEditingProject ? (
            <div className="edit-form">
              <div className="form-grid">
                <FormInput
                  label="Nombre del proyecto"
                  type="text"
                  value={editData.nombre || ''}
                  onChange={(value) => handleProjectFieldChange('nombre', value)}
                  required
                />
                <FormInput
                  label="Identificador"
                  type="text"
                  value={editData.identificador || ''}
                  onChange={(value) => handleProjectFieldChange('identificador', value)}
                />
                <FormInput
                  label="Presupuesto"
                  name="presupuesto"
                  type="text"
                  value={editData.presupuesto || ''}
                  onChange={(e) => {
                    const v = e && e.target ? e.target.value : e;
                    const formatted = formatMoneyInput(v);
                    handleProjectFieldChange('presupuesto', formatted);
                  }}
                  inputMode="numeric"
                  min="0"
                />
                <FormInput
                  label="Tipo de proyecto"
                  type="text"
                  value={editData.tipoProyecto || ''}
                  onChange={(value) => handleProjectFieldChange('tipoProyecto', value)}
                />
                <FormInput
                  label="Fecha de inicio"
                  type="date"
                  value={editData.fechaInicio || ''}
                  onChange={(value) => handleProjectFieldChange('fechaInicio', value)}
                />
                <FormInput
                  label="Fecha de cierre"
                  type="date"
                  value={editData.fechaCierre || ''}
                  onChange={(value) => handleProjectFieldChange('fechaCierre', value)}
                />
                <FormInput
                  label="Departamento"
                  type="text"
                  value={editData.departamento || ''}
                  onChange={(value) => handleProjectFieldChange('departamento', value)}
                />
                <FormInput
                  label="Gerencia"
                  type="text"
                  value={editData.gerencia || ''}
                  onChange={(value) => handleProjectFieldChange('gerencia', value)}
                />
              </div>
              <FormInput
                label="Objetivo general"
                type="textarea"
                value={editData.objGeneral || ''}
                onChange={(value) => handleProjectFieldChange('objGeneral', value)}
                rows={3}
              />
              
              <div className="section-actions">
                {submitError && (
                  <div className="error-message" style={{marginBottom: '1rem'}}>
                    <strong>Error:</strong>
                    <div style={{whiteSpace: 'pre-wrap'}}>{submitError}</div>
                  </div>
                )}
                <button 
                  type="button" 
                  onClick={handleSaveProject}
                  className="btn-save"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </div>
          ) : (
            <div className="project-summary">
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="label">Nombre:</span>
                  <span className="value">{data.nombre || 'No especificado'}</span>
                </div>
                <div className="summary-item">
                  <span className="label">Identificador:</span>
                  <span className="value">{data.identificador || 'No especificado'}</span>
                </div>
                <div className="summary-item">
                  <span className="label">Presupuesto:</span>
                  <span className="value">{data.presupuesto}</span>
                </div>
                <div className="summary-item">
                  <span className="label">Tipo:</span>
                  <span className="value">{data.tipoProyecto || 'No especificado'}</span>
                </div>
                <div className="summary-item">
                  <span className="label">Fecha de inicio:</span>
                  <span className="value">{data.fechaInicio || 'No especificado'}</span>
                </div>
                <div className="summary-item">
                  <span className="label">Fecha de cierre:</span>
                  <span className="value">{data.fechaCierre || 'No especificado'}</span>
                </div>
                <div className="summary-item">
                  <span className="label">Departamento:</span>
                  <span className="value">{data.departamento || 'No especificado'}</span>
                </div>
                <div className="summary-item">
                  <span className="label">Gerencia:</span>
                  <span className="value">{data.gerencia || 'No especificado'}</span>
                </div>
              </div>
              <div className="summary-item full-width">
                <span className="label">Objetivo general:</span>
                <p className="value objective-text">{data.objGeneral || 'No especificado'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Objetivos y actividades */}
        <div className="summary-section">
          <div className="section-header">
            <h4>Objetivos y actividades</h4>
            {!isEditingObjectives && !isEditMode && (
              <button 
                type="button" 
                onClick={handleEditObjectives}
                className="btn-edit-section"
              >
                Editar objetivos
              </button>
            )}
          </div>

          {isEditingObjectives ? (
            <div className="edit-objectives">
              {editData.objetivos?.map((objetivo, index) => (
                <div key={objetivo.id} className="objective-edit">
                  <div className="objective-header">
                    <h5>Objetivo {index + 1}</h5>
                  </div>
                  
                  <div className="objective-form">
                    <FormInput
                      label="Descripción del objetivo"
                      type="textarea"
                      value={objetivo.nombre || ''}
                      onChange={(value) => handleObjectiveChange(objetivo.id, 'nombre', value)}
                      rows={2}
                    />
                    <FormInput
                      label="Porcentaje del proyecto (%)"
                      type="number"
                      value={objetivo.peso || ''}
                      onChange={(value) => handleObjectiveChange(objetivo.id, 'peso', value)}
                      min="0"
                      max="100"
                    />
                  </div>

                  <div className="activities-section">
                    <h6>Actividades</h6>
                    {objetivo.actividades?.map((actividad, actIndex) => (
                      <div key={actividad.id} className="activity-edit">
                        <div className="activity-header">
                          <span className="activity-number">{actIndex + 1}</span>
                          <span className="activity-title">Actividad {actIndex + 1}</span>
                        </div>
                        <div className="activity-form">
                          <FormInput
                            label="Nombre de la actividad"
                            type="text"
                            value={actividad.nombre || ''}
                            onChange={(value) => handleActivityChange(objetivo.id, actividad.id, 'nombre', value)}
                          />
                          <div className="activity-dates">
                            <FormInput
                              label="Fecha inicial"
                              type="date"
                              value={actividad.fechaInicial || ''}
                              onChange={(value) => handleActivityChange(objetivo.id, actividad.id, 'fechaInicial', value)}
                            />
                            <FormInput
                              label="Fecha final"
                              type="date"
                              value={actividad.fechaFinal || ''}
                              onChange={(value) => handleActivityChange(objetivo.id, actividad.id, 'fechaFinal', value)}
                            />
                          </div>
                          <FormInput
                            label="Porcentaje del objetivo (%)"
                            type="number"
                            value={actividad.peso || ''}
                            onChange={(value) => handleActivityChange(objetivo.id, actividad.id, 'peso', value)}
                            min="0"
                            max="100"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              
              <div className="section-actions">
                <button 
                  type="button" 
                  onClick={handleSaveObjectives}
                  className="btn-save"
                >
                  Guardar objetivos
                </button>
                <button 
                  type="button" 
                  onClick={handleCancelObjectives}
                  className="btn-cancel"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="objectives-summary">
              {data.objetivos?.length > 0 ? (
                data.objetivos.map((objetivo, index) => (
                  <div key={objetivo.id} className="objective-summary">
                    <div className="objective-header">
                      <h5>Objetivo {index + 1}</h5>
                      <span className="objective-weight">{objetivo.peso}% del proyecto</span>
                    </div>
                    <p className="objective-description">{objetivo.nombre || 'Sin descripción'}</p>
                    
                    <div className="activities-list">
                      <h6>Actividades</h6>
                      {objetivo.actividades?.length > 0 ? (
                        <table className="actividades-table summary-actividades-table" role="table">
                          <thead>
                            <tr>
                              <th>Nombre</th>
                              <th>Periodo</th>
                              <th style={{width: '120px', textAlign: 'center'}}>Peso</th>
                            </tr>
                          </thead>
                          <tbody>
                            {objetivo.actividades.map((actividad, actIndex) => (
                              <tr key={actividad.id}>
                                <td className="actividad-name">{actividad.nombre || 'Sin nombre'}</td>
                                <td className="actividad-periodo">{actividad.fechaInicial || ''} - {actividad.fechaFinal || ''}</td>
                                <td className="actividad-peso" style={{textAlign: 'center'}}>{actividad.peso}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <p className="no-activities">No hay actividades definidas</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-objectives">No hay objetivos definidos</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Botones de navegación */}
      <div className="wizard-actions">
        <div className="actions-stack" style={{display:'flex', flexDirection:'column', gap:'12px', alignItems:'center', width:'100%'}}>
          {submitError && (
            <div className="error-message" style={{marginBottom: '4px', maxWidth: '760px', textAlign:'left'}}>
              <strong style={{display:'block', marginBottom:4}}>Error:</strong>
              <div style={{whiteSpace: 'pre-wrap'}}>{submitError}</div>
            </div>
          )}
          <div className="actions-row" style={{display:'flex', gap:'18px', alignItems:'center', justifyContent:'center'}}>
            <button 
              type="button" 
              onClick={onBack}
              className="btn-secondary"
            >
              Atrás
            </button>
            <button
              type="button"
              onClick={handleFinalize}
              className="btn-primary"
              disabled={currentIsSubmitting}
            >
              {currentIsSubmitting 
                ? (isEditMode ? 'Guardando cambios...' : 'Creando proyecto...') 
                : (isEditMode ? 'Guardar cambios' : 'Crear proyecto')
              }
            </button>
          </div>
        </div>
      </div>

      {showSuccess && (
        <div className="inline-success-banner">
          <div className="icon-circle">
            <ReportCheckIcon size={24} className="success-check-icon" />
          </div>
          <div className="text">
            <strong>Proyecto creado correctamente.</strong> Redirigiendo…
          </div>
        </div>
      )}
    </div>
  );
};

export default ProyectoWizardStep3;
