import React from 'react';
import FormInput from '../common/FormInput';
import { formatThousands, unformatThousands } from '../../utils/formatters/numberFormatter';

/**
 * Componente para mostrar y editar el cargo de presupuesto en informes
 * Más compacto que DistributionBudget, enfocado en cargo vs distribución
 */
const BudgetChargeDistribution = ({ values, errors = {}, onChange, isEditMode = true }) => {
  // Campos de cargo (mismo orden que distribución pero enfocado en lo cargado)
  const cargoKeys = ['personal', 'papeleria', 'transporte', 'asesoria', 'materiales', 'otros'];
  
  // Calcular total cargado
  const totalCargado = cargoKeys.reduce((acc, key) => {
    const v = parseFloat(unformatThousands(values[key] || '0')) || 0;
    return acc + v;
  }, 0);

  // Estado del cargo (simplificado vs el original)
  const presupuesto = parseFloat(unformatThousands(values.presupuesto || '0')) || 0;
  const porcentajeCargado = presupuesto > 0 ? (totalCargado / presupuesto) * 100 : 0;
  const status = porcentajeCargado > 100 ? 'exceeded' : porcentajeCargado > 80 ? 'warning' : 'normal';

  // Interceta cambios y formatea usando formatThousands antes de propagar
  const handleFormattedChange = (e) => {
    if (!onChange) return;
    const name = e.target.name;
    const raw = e.target.value;
    const formatted = formatThousands(raw);
    // Propagar un evento sintético similar a un input event
    onChange({ target: { name, value: formatted } });
  };

  return (
    <div className="budget-charge-container">
      <div className="budget-charge-header">
        <h5>Cargo de Presupuesto</h5>
        <div className="budget-charge-summary">
          <span className="total-cargado">
            Total: {formatThousands(totalCargado)}
          </span>
          <span className={`charge-status ${status}`}>
            {porcentajeCargado.toFixed(1)}%
          </span>
        </div>
      </div>
      
      <div className="budget-charge-grid">
        <FormInput
          label="Personal"
          type="text"
          name="personal"
          value={values.personal ? formatThousands(values.personal) : ''}
          onChange={handleFormattedChange}
          error={errors.personal}
          inputMode="numeric"
          min="0"
        />

        <FormInput
          label="Papelería"
          type="text"
          name="papeleria"
          value={values.papeleria ? formatThousands(values.papeleria) : ''}
          onChange={handleFormattedChange}
          error={errors.papeleria}
          inputMode="numeric"
          min="0"
        />

        <FormInput
          label="Transporte"
          type="text"
          name="transporte"
          value={values.transporte ? formatThousands(values.transporte) : ''}
          onChange={handleFormattedChange}
          error={errors.transporte}
          inputMode="numeric"
          min="0"
        />

        <FormInput
          label="Asesoría"
          type="text"
          name="asesoria"
          value={values.asesoria ? formatThousands(values.asesoria) : ''}
          onChange={handleFormattedChange}
          error={errors.asesoria}
          inputMode="numeric"
          min="0"
        />

        <FormInput
          label="Materiales"
          type="text"
          name="materiales"
          value={values.materiales ? formatThousands(values.materiales) : ''}
          onChange={handleFormattedChange}
          error={errors.materiales}
          inputMode="numeric"
          min="0"
        />

        <FormInput
          label="Otros"
          type="text"
          name="otros"
          value={values.otros ? formatThousands(values.otros) : ''}
          onChange={handleFormattedChange}
          error={errors.otros}
          inputMode="numeric"
          min="0"
        />
      </div>
    </div>
  );
};

export default BudgetChargeDistribution;