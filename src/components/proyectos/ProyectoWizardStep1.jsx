import React, { useState, useRef, useEffect } from 'react';
import proyectosService from '../../services/proyectosService';
import FormInput from '../common/FormInput';
import { validateEntityName, isProjectNameUnique } from '../../utils/validation';
import { validateProyectoStep1, validateMontoRealVsPresupuesto } from '../../utils/validation/projectValidation';
import { formatThousands, unformatThousands, toNumber } from '../../utils/formatters/numberFormatter';
import { DEPARTAMENTOS, GERENCIAS, TIPOS_PROYECTO, ESTADOS_PROYECTO } from '../../constants/proyectoOptions';
import DistributionBudget from './Distribucion/DistributionBudget';
import MonthlyDistribution from './Distribucion/MonthlyDistribution';
import { scrollToFirstError } from '../../utils/ui/scrollToFirstError';
import './ProyectoWizardStep1.css';
import './Distribucion/MonthlyDistribution.css';

const ProyectoWizardStep1 = ({ data, onDataChange, onNext, onCancel, isEditMode = false }) => {
  const [formData, setFormData] = useState({
    nombre: data.nombre || '',
    fechaCierre: data.fechaCierre || '',
    fechaInicio: data.fechaInicio || '',
    departamento: data.departamento || '',
    gerencia: data.gerencia || '',
    presupuesto: data.presupuesto || '',
    montoReal: data.montoReal || '',
    costoCargado: data.costoCargado || '',
    objGeneral: data.objGeneral || '',
    estado: data.estado || 'EN_PROCESO',
    tipoProyecto: data.tipoProyecto || '',
    identificador: data.identificador || '',
    // Distribución del presupuesto
    personal: data.personal || '',
    papeleria: data.papeleria || '',
    transporte: data.transporte || '',
    asesoria: data.asesoria || '',
    materiales: data.materiales || '',
    otros: data.otros || '',
    // Campos para fase
  tieneFase: data.tieneFase || false,
  proyectoFase: data.proyectoFase || '',
  // Nombre legible de la fase que se enviará al backend
  nombreFase: data.nombreFase || '',
  });

  // Sincronizar cambios en la prop `data` con el estado local
  useEffect(() => {
    setFormData(prev => {
      const merged = { ...prev, ...data };
      // Formatear todos los campos monetarios, incluyendo distribución mensual
      Object.keys(merged).forEach((key) => {
        if (isMoneyField(key) && merged[key] !== undefined && merged[key] !== null) {
          merged[key] = formatThousands(merged[key]);
        }
      });
      return merged;
    });
  }, [data]);

  const [errors, setErrors] = useState({});
  const [projectOptions, setProjectOptions] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  useEffect(() => {
    let mounted = true;
    const loadProjects = async () => {
      try {
        setLoadingProjects(true);
        const res = await proyectosService.getProjectNames();
        if (!mounted) return;
        if (Array.isArray(res)) {
          const filtered = res.filter(p => String(p.estado || '').toUpperCase() === 'COMPLETADO');
          const mapped = filtered.map(p => ({ id: p.nombre, nombre: p.nombre, estado: p.estado }));
          setProjectOptions(mapped);
        } else {
          setProjectOptions([]);
        }
      } catch (err) {
        console.error('Error cargando proyectos para proyecto padre:', err);
        setProjectOptions([]);
      }
      finally {
        setLoadingProjects(false);
      }
    };
    loadProjects();
    return () => { mounted = false; };
  }, []);

  const isMoneyField = (fieldName) => {
    const basicMoneyFields = ['presupuesto', 'montoReal', 'costoCargado', 'personal', 'papeleria', 'transporte', 'asesoria', 'materiales', 'otros'];
    const isBasicMoney = basicMoneyFields.includes(fieldName);
    const isMonthlyDistribution = /^(personal|papeleria|transporte|asesoria|materiales|otros)_\d{4}-\d{2}$/.test(fieldName);
    return isBasicMoney || isMonthlyDistribution;
  };

  const handleChange = (e) => {
  const { name, value, type, checked } = e.target;
  let processedValue = type === 'checkbox' ? checked : value;
    
    if (name === 'tieneFase' && !checked) {
      setFormData(prev => ({
        ...prev,
        tieneFase: false,
        proyectoFase: null,
        nombreFase: ''
      }));
      onDataChange({
        ...formData,
        tieneFase: false,
        proyectoFase: null,
        nombreFase: ''
      });
      return;
    }
    
    if (name === 'presupuesto') {
      const formatted = formatThousands(value);
      const newFormData = {
        ...formData,
        [name]: formatted,
        personal: '',
        papeleria: '',
        transporte: '',
        asesoria: '',
        materiales: '',
        otros: ''
      };
      setFormData(newFormData);
      onDataChange({
        ...newFormData,
        [name]: unformatThousands(formatted),
      });
      return;
    }
    
    if (isMoneyField(name)) {
      processedValue = value === '' ? '' : formatThousands(value);
    }
    
    // Actualizar formulario localmente y también disponer del nuevo estado para validaciones inmediatas
    const newForm = {
      ...formData,
      [name]: processedValue
    };

    // Si el usuario seleccionó un proyecto padre, derivar y guardar también el nombre de la fase
    if (name === 'proyectoFase') {
      const selectedId = processedValue;
      const proj = projectOptions.find(p => String(p.id) === String(selectedId) || String(p.nombre) === String(selectedId));
      newForm.nombreFase = proj ? (proj.nombre || proj.nombreProyecto || proj.identificador || `Proyecto ${proj.id}`) : '';
    }
    setFormData(newForm);

    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Validación inmediata: montoReal no puede ser mayor al presupuesto
    if (name === 'montoReal' || name === 'presupuesto') {
      const err = validateMontoRealVsPresupuesto(newForm.montoReal, newForm.presupuesto);
      if (err) {
        setErrors(prev => ({ ...prev, montoReal: err }));
      } else {
        setErrors(prev => {
          const copy = { ...prev };
          if (copy.montoReal) delete copy.montoReal;
          return copy;
        });
      }
    }
  };

  const validateForm = async () => {
    const { isValid, errors } = validateProyectoStep1(formData);
    setErrors(errors);
    return isValid;
  };

  // Verificación de unicidad con token para evitar condiciones de carrera
  const latestNameCheck = useRef(0);
  const handleNameBlur = async () => {
    const trimmed = (formData.nombre || '').trim();
    if (!trimmed) return;
    const token = Date.now();
    latestNameCheck.current = token;
    try {
      const unique = await isProjectNameUnique(trimmed);
      // Ignorar si no es la última petición
      if (latestNameCheck.current !== token) return;
      if (!unique) {
        setErrors(prev => ({ ...prev, nombre: 'Ya existe un proyecto con este nombre' }));
      } else {
        setErrors(prev => {
          const copy = { ...prev };
          if (copy.nombre === 'Ya existe un proyecto con este nombre') delete copy.nombre;
          return copy;
        });
      }
    } catch (err) {
      console.error('Error verificando unicidad del nombre:', err);
    }
  };

    // Función para avanzar al siguiente paso: valida y en caso de errores desplaza al primer error
    const handleNext = async () => {
      const isValid = await validateForm();
      if (isValid) {
        // Convertir campos monetarios de formato visual a valores numéricos
        const payload = { ...formData };
        Object.keys(payload).forEach(key => {
          if (isMoneyField(key) && payload[key]) {
            payload[key] = unformatThousands(payload[key]);
          }
        });
        
        // Normalizar proyectoFase: enviar null si no está seleccionado
        payload.proyectoFase = payload.proyectoFase && String(payload.proyectoFase).trim() !== '' ? payload.proyectoFase : null;
        
        onDataChange(payload);
        onNext();
        return;
      }

  scrollToFirstError(containerRef);
    };

  const containerRef = useRef(null);

  return (
    <div className="wizard-step" ref={containerRef}>

      <form className="wizard-form">
        <div className="form-section">

          <div className="step-header">
            <h3>Paso 1: Información Básica del Proyecto</h3>
            <p>Complete la información fundamental del proyecto</p>
          </div>
          <div className="form-row">
            <FormInput
              label="Nombre"
              type="text"
              name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                onBlur={handleNameBlur}
                error={errors.nombre}
              required
              disabled={isEditMode}
            />
          </div>

          {/* Campo para indicar si tiene fase */}
          <div className="form-row">
            <div className="form-group checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="tieneFase"
                  checked={formData.tieneFase}
                  onChange={handleChange}
                  disabled={isEditMode}
                />
                <span className="checkbox-text">¿Este proyecto es una fase de otro proyecto?</span>
              </label>
            </div>
          </div>

          {/* Campo para seleccionar proyecto padre (solo si tiene fase) */}
          {formData.tieneFase && (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="proyectoFase">Proyecto padre*</label>
                <select
                  id="proyectoFase"
                  name="proyectoFase"
                  value={formData.proyectoFase}
                  onChange={handleChange}
                  className={errors.proyectoFase || errors.nombreFase ? 'error' : ''}
                  required
                  disabled={isEditMode}
                >
                  <option value="">Seleccione un proyecto</option>
                  {projectOptions.map(proj => (
                    <option key={proj.id} value={proj.id}>{proj.nombre || proj.nombreProyecto || proj.identificador || `Proyecto ${proj.id}`}</option>
                  ))}
                </select>
                {(errors.proyectoFase || errors.nombreFase) && <span className="error-message">{errors.proyectoFase || errors.nombreFase}</span>}
              </div>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="gerencia">Gerencia*</label>
              <select
                id="gerencia"
                name="gerencia"
                value={formData.gerencia}
                onChange={handleChange}
                className={errors.gerencia ? 'error' : ''}
                required
                disabled={isEditMode}
              >
                <option value="">Seleccione una gerencia</option>
                {GERENCIAS.map(ger => (
                  <option key={ger} value={ger}>{ger}</option>
                ))}
              </select>
              {errors.gerencia && <span className="error-message">{errors.gerencia}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="departamento">Departamento*</label>
              <select
                id="departamento"
                name="departamento"
                value={formData.departamento}
                onChange={handleChange}
                className={errors.departamento ? 'error' : ''}
                required
                disabled={isEditMode}
              >
                <option value="">Seleccione un departamento</option>
                {DEPARTAMENTOS.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              {errors.departamento && <span className="error-message">{errors.departamento}</span>}
            </div>
          </div>

          <div className="form-row">
            <FormInput
              label="Identificador"
              type="text"
              name="identificador"
              value={formData.identificador}
              onChange={handleChange}
              error={errors.identificador}
              required
              disabled={isEditMode}
            />

            <div className="form-group">
              <label htmlFor="tipoProyecto">Tipo de Proyecto *</label>
              {isEditMode ? (
                <div className="readonly-field">
                  <input
                    type="text"
                    id="tipoProyecto"
                    value={formData.tipoProyecto}
                    className="form-input"
                    readOnly
                    disabled
                  />
                  <span className="readonly-indicator">(Solo lectura)</span>
                </div>
              ) : (
                <select
                  id="tipoProyecto"
                  name="tipoProyecto"
                  value={formData.tipoProyecto}
                  onChange={handleChange}
                  className={errors.tipoProyecto ? 'error' : ''}
                  required
                >
                  <option value="">Seleccione un tipo</option>
                  {TIPOS_PROYECTO.map(tipo => (
                    <option key={tipo} value={tipo}>{tipo}</option>
                  ))}
                </select>
              )}
              {errors.tipoProyecto && <span className="error-message">{errors.tipoProyecto}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="estado">Estado del Proyecto</label>
              <select
                id="estado"
                name="estado"
                value={formData.estado}
                onChange={handleChange}
                disabled={isEditMode}
              >
                {ESTADOS_PROYECTO.map(estado => (
                  <option key={estado} value={estado}>
                    {estado.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <FormInput
              label="Fecha de inicio"
              type="date"
              name="fechaInicio"
              value={formData.fechaInicio}
              onChange={handleChange}
              error={errors.fechaInicio}
              required
            />

            <FormInput
              label="Fecha de cierre"
              type="date"
              name="fechaCierre"
              value={formData.fechaCierre}
              onChange={handleChange}
              error={errors.fechaCierre}
              required
            />

            <FormInput
              label="Presupuesto"
              type="text"
              name="presupuesto"
              value={formData.presupuesto}
              onChange={handleChange}
              error={errors.presupuesto}
              required
              inputMode="numeric"
              min="0"
            />
          </div>

          <div className="form-row">
            <FormInput
              label="Recurso asignado"
              type="text"
              name="montoReal"
              value={formData.montoReal}
              onChange={handleChange}
              inputMode="numeric"
              min="0"
              error={errors.montoReal}
            />

            <div className="form-group full-width">
              <label htmlFor="objGeneral">Objetivo general del proyecto*</label>
              <textarea
                id="objGeneral"
                name="objGeneral"
                value={formData.objGeneral}
                onChange={handleChange}
                className={errors.objGeneral ? 'error' : ''}
                rows="3"
                required
                disabled={isEditMode}
              />
              {errors.objGeneral && <span className="error-message">{errors.objGeneral}</span>}
            </div>
          </div>
        </div>

  <DistributionBudget values={formData} errors={errors} onChange={handleChange} isEditMode={isEditMode} />
        
        <MonthlyDistribution 
          values={formData} 
          errors={errors} 
          onChange={handleChange} 
          tipoProyecto={formData.tipoProyecto}
          fechaInicio={formData.fechaInicio}
          fechaCierre={formData.fechaCierre}
          isEditMode={isEditMode} 
        />
      </form>

      <div className="wizard-actions">
        <button 
          type="button" 
          className="btn-secondary" 
          onClick={onCancel}
        >
          Cancelar
        </button>
        
        <button 
          type="button" 
          className="btn-primary" 
          onClick={handleNext}
        >
          Continuar
        </button>
      </div>
    </div>
  );
};

export default ProyectoWizardStep1;
