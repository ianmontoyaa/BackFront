import React, { useMemo } from 'react';
import { formatThousands, unformatThousands } from '../../../utils/formatters/numberFormatter';

// Utilidad para generar los meses entre dos fechas
const generateMonthsBetweenDates = (startDate, endDate) => {
  if (!startDate || !endDate) return [];
  
  // Extraer el mes directamente de las fechas (formato YYYY-MM-DD)
  const startMonth = parseInt(startDate.split('-')[1]); // Mes del 1-12
  const endMonth = parseInt(endDate.split('-')[1]); // Mes del 1-12
  const startYear = parseInt(startDate.split('-')[0]);
  const endYear = parseInt(endDate.split('-')[0]);
  
  const months = [];
  
  // Calcular la diferencia de meses
  let currentYear = startYear;
  let currentMonth = startMonth;
  
  while (currentYear < endYear || (currentYear === endYear && currentMonth <= endMonth)) {
    const monthKey = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
    const date = new Date(currentYear, currentMonth - 1, 1); // -1 porque Date usa base 0
    
    months.push({
      key: monthKey,
      label: date.toLocaleDateString('es-ES', { year: 'numeric', month: 'long' })
    });
    
    // Avanzar al siguiente mes
    currentMonth++;
    if (currentMonth > 12) {
      currentMonth = 1;
      currentYear++;
    }
  }
  
  return months;
};

const MonthlyDistribution = ({ 
  values, 
  errors, 
  onChange, 
  tipoProyecto,
  fechaInicio,
  fechaCierre,
  isEditMode = false 
}) => {
  // Solo mostrar si es un proyecto PDTI
  if (tipoProyecto !== 'PDTI') {
    return null;
  }

  const months = useMemo(() => 
    generateMonthsBetweenDates(fechaInicio, fechaCierre), 
    [fechaInicio, fechaCierre]
  );

  const rubros = [
    { key: 'personal', label: 'Personal' },
    { key: 'papeleria', label: 'Papelería' },
    { key: 'transporte', label: 'Transporte' },
    { key: 'asesoria', label: 'Asesoría' },
    { key: 'materiales', label: 'Materiales' },
    { key: 'otros', label: 'Otros' }
  ];

  // Función para manejar cambios en la distribución mensual
  const handleMonthlyChange = (rubro, monthKey, value) => {
    const fieldName = `${rubro}_${monthKey}`;
    
    // Crear evento sintético para mantener compatibilidad con handleChange del padre
    // No limitamos el valor, solo permitimos que se ingrese y la validación visual se encarga del resto
    const syntheticEvent = {
      target: {
        name: fieldName,
        value: value,
        type: 'text'
      }
    };
    
    onChange(syntheticEvent);
  };

  // Calcular el total mensual para un rubro específico
  const getMonthlyTotal = (rubro) => {
    return months.reduce((total, month) => {
      const fieldName = `${rubro}_${month.key}`;
      const value = values[fieldName] || '0';
      return total + (parseFloat(unformatThousands(value)) || 0);
    }, 0);
  };

  // Calcular el presupuesto total asignado para un rubro
  const getRubroTotal = (rubro) => {
    const value = values[rubro] || '0';
    return parseFloat(unformatThousands(value)) || 0;
  };

  // Verificar si la distribución mensual coincide con el presupuesto del rubro
  const isDistributionValid = (rubro) => {
    const monthlyTotal = getMonthlyTotal(rubro);
    const rubroTotal = getRubroTotal(rubro);
    return Math.abs(monthlyTotal - rubroTotal) < 0.01; // Tolerancia para decimales
  };

  // Verificar si la distribución mensual excede el presupuesto del rubro
  const isDistributionExceeded = (rubro) => {
    const monthlyTotal = getMonthlyTotal(rubro);
    const rubroTotal = getRubroTotal(rubro);
    return monthlyTotal > rubroTotal + 0.01; // Tolerancia para decimales
  };

  // Obtener el tipo de estado de distribución para mostrar mensajes apropiados
  const getDistributionStatus = (rubro) => {
    const monthlyTotal = getMonthlyTotal(rubro);
    const rubroTotal = getRubroTotal(rubro);
    const difference = Math.abs(monthlyTotal - rubroTotal);
    
    if (monthlyTotal > rubroTotal + 0.01) {
      return { type: 'exceeded', message: 'Excede presupuesto' };
    } else if (difference > 0.01) {
      return { type: 'mismatch', message: 'No coincide' };
    } else {
      return { type: 'valid', message: 'Correcto' };
    }
  };

  if (months.length === 0) {
    return (
      <div className="form-section monthly-distribution-section">
        <h4>Distribución Mensual del Presupuesto</h4>
        <div className="info-message">
          Seleccione las fechas de inicio y cierre del proyecto para habilitar la distribución mensual.
        </div>
      </div>
    );
  }

  return (
    <div className="form-section monthly-distribution-section">
      <h4>Distribución Mensual del Presupuesto</h4>
      <p className="section-description">
        Distribuya el presupuesto de cada rubro a lo largo de los meses del proyecto.
        El total mensual debe coincidir con el monto asignado a cada rubro. 
        <strong>La distribución no puede exceder el presupuesto asignado.</strong>
      </p>

      <div className="monthly-distribution-container">
        {rubros.map(rubro => {
          const rubroTotal = getRubroTotal(rubro.key);
          const monthlyTotal = getMonthlyTotal(rubro.key);
          const isValid = isDistributionValid(rubro.key);
          const isExceeded = isDistributionExceeded(rubro.key);
          const status = getDistributionStatus(rubro.key);
          
          // Solo mostrar rubros que tienen presupuesto asignado
          if (rubroTotal <= 0) return null;

          return (
            <div key={rubro.key} className={`rubro-distribution ${!isValid ? 'invalid' : ''} ${isExceeded ? 'exceeded' : ''}`}>
              <div className="rubro-header">
                <h5>{rubro.label}</h5>
                <div className="rubro-totals">
                  <span className="rubro-badge total-assigned" title="Total asignado al rubro">
                    Asignado: {formatThousands(rubroTotal)}
                  </span>
                  <span className={`rubro-badge total-distributed ${status.type === 'exceeded' ? 'exceeded' : (!isValid ? 'error' : '')}`} title="Total distribuido en meses">
                    Distribuido: {formatThousands(monthlyTotal)}
                  </span>
                  {/* Contador elegante tipo badge */}
                  <span
                    className={`rubro-counter ${status.type} ${isValid ? 'ok' : ''}`}
                    title={
                      status.type === 'exceeded'
                        ? 'La distribución excede el presupuesto asignado'
                        : isValid
                          ? 'Distribución correcta'
                          : 'Pendiente por ajustar'
                    }
                  >
                    {status.type === 'exceeded' && (
                      <>
                        Excede: {formatThousands(Math.abs(rubroTotal - monthlyTotal))}
                      </>
                    )}
                    {status.type === 'mismatch' && (
                      <>
                        Restante: {formatThousands(Math.abs(rubroTotal - monthlyTotal))}
                      </>
                    )}
                    {status.type === 'valid' && (
                      <>Completado</>
                    )}
                  </span>
                </div>
              </div>

              <div className={`months-grid ${months.length > 6 ? 'many-months' : ''}`}>
                {months.map(month => {
                  const fieldName = `${rubro.key}_${month.key}`;
                  const value = values[fieldName] || '';
                  const hasError = errors[fieldName];

                  return (
                    <div key={month.key} className="month-input">
                          <label htmlFor={`cp-${fieldName}`}>{month.label}</label>
                          <input
                            type="text"
                            id={`cp-${fieldName}`}
                            name={fieldName}
                            value={value}
                            onChange={(e) => handleMonthlyChange(rubro.key, month.key, e.target.value)}
                            className={hasError ? 'error' : ''}
                            placeholder="0"
                            inputMode="numeric"
                          />
                      {hasError && <span className="error-message">{hasError}</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MonthlyDistribution;