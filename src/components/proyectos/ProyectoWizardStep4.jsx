import React from 'react';
import './ProyectoWizardStep4.css';
import { formatCurrencyCOP, toNumber } from '../../utils/formatters/numberFormatter';

const ProyectoWizardStep4 = ({ data, onFinish, onBack, onCancel, goToStep }) => {
  // Step4 ahora es sólo confirmación: se asume que Step3 ya realizó el envío

  return (
    <div className="wizard-step">
      <div className="step-header">
        <h3>Guardar proyecto</h3>
        <p>Revisa los datos y confirma la creación del proyecto</p>
      </div>

      <div className="step4-content">
  {/* Step4 ya no muestra errores de validación ni realiza envío; se muestra confirmación */}

        <div className="project-summary-final">
          <h4>Resumen del proyecto</h4>
          <div className="summary-items">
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
              <span className="value">
                {data.presupuesto ? formatCurrencyCOP(toNumber(data.presupuesto)) : 'No especificado'}
              </span>
            </div>
            <div className="summary-item">
              <span className="label">Objetivos:</span>
              <span className="value">{data.objetivos?.length || 0}</span>
            </div>
            <div className="summary-item">
              <span className="label">Actividades:</span>
              <span className="value">
                {data.objetivos?.reduce((total, obj) => total + (obj.actividades?.length || 0), 0) || 0}
              </span>
            </div>
          </div>
        </div>

        <div className="confirmation-section">
          <h4>Confirmación</h4>
          <p>El proyecto fue enviado. Esta es la confirmación de creación. Si todo está correcto, puedes finalizar.</p>
        </div>
      </div>

      {/* Botones de navegación */}
      <div className="wizard-actions">
        <button 
          type="button" 
          onClick={onBack}
          className="btn-secondary"
        >
          Atrás
        </button>
        <div className="actions-right">
          <button 
            type="button" 
            onClick={() => onFinish(data.submitResult || data)}
            className="btn-primary"
          >
            Finalizar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProyectoWizardStep4;
