import React from 'react';
import FormInput from '../../common/FormInput';
import { formatThousands, unformatThousands } from '../../../utils/formatters/numberFormatter';

// Subcomponente presentacional para la sección 
// "Distribución del presupuesto"

const DistributionBudget = ({ values, errors, onChange, isEditMode = false }) => {
  // Calcular totales asignado vs distribuido y estado
  const rubroKeys = ['personal', 'papeleria', 'transporte', 'asesoria'  , 'materiales', 'otros'];
  const presupuesto = parseFloat(unformatThousands(values.presupuesto || '0')) || 0;
  const totalDistribuido = rubroKeys.reduce((acc, key) => {
    const v = parseFloat(unformatThousands(values[key] || '0')) || 0;
    return acc + v;
  }, 0);
  const diferencia = presupuesto - totalDistribuido;
  const status = totalDistribuido > presupuesto + 0.01
    ? 'exceeded'
    : Math.abs(diferencia) <= 0.01 && presupuesto > 0
      ? 'completed'
      : 'mismatch';

  return (
    <div className="form-section distribution-section">
      <div className="distribution-header">
        <h4>Distribución del presupuesto</h4>
        <div className="distribution-header-right">
          <div className="budget-totals">
            <span className="badge assigned" title="Presupuesto total asignado">
              Asignado: {formatThousands(presupuesto)}
            </span>
            <span className="badge distributed" title="Suma distribuida en rubros">
              Distribuido: {formatThousands(totalDistribuido)}
            </span>
          </div>
          <span className={`budget-counter-badge ${status}`} title={status === 'exceeded' ? 'La distribución excede el presupuesto' : status === 'completed' ? 'Distribución completa' : 'Falta por distribuir'}>
            {status === 'exceeded' && (
              <>Exceso: {formatThousands(Math.abs(diferencia))}</>
            )}
            {status === 'mismatch' && (
              <>Restante: {formatThousands(Math.max(0, diferencia))}</>
            )}
            {status === 'completed' && (
              <>Completado</>
            )}
          </span>
        </div>
      </div>
      {errors.distribucion && (
        <div className="distribution-error error-message">{errors.distribucion}</div>
      )}

  <div className="distribution-grid">
        <div className="distribution-row">
          <FormInput
            label="Personal"
            id="cp-personal"
            type="text"
            name="personal"
            value={values.personal}
            onChange={onChange}
            error={errors.personal}
            inputMode="numeric"
            min="0"
          />

          <FormInput
            label="Papelería"
            id="cp-papeleria"
            type="text"
            name="papeleria"
            value={values.papeleria}
            onChange={onChange}
            error={errors.papeleria}
            inputMode="numeric"
            min="0"
          />

          <FormInput
            label="Transporte"
            id="cp-transporte"
            type="text"
            name="transporte"
            value={values.transporte}
            onChange={onChange}
            error={errors.transporte}
            inputMode="numeric"
            min="0"
          />
        </div>

        <div className="distribution-row">
          <FormInput
            label="Asesoría"
            id="cp-asesoria"
            type="text"
            name="asesoria"
            value={values.asesoria}
            onChange={onChange}
            error={errors.asesoria}
            inputMode="numeric"
            min="0"
          />

          <FormInput
            label="Materiales"
            id="cp-materiales"
            type="text"
            name="materiales"
            value={values.materiales}
            onChange={onChange}
            error={errors.materiales}
            inputMode="numeric"
            min="0"
          />

          <FormInput
            label="Otros"
            id="cp-otros"
            type="text"
            name="otros"
            value={values.otros}
            onChange={onChange}
            error={errors.otros}
            inputMode="numeric"
            min="0"
          />
        </div>
      </div>
    </div>
  );
};

export default DistributionBudget;
