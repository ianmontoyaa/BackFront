import React, { useMemo, useState } from 'react';
import BudgetComparisonChart from './BudgetComparisonChart';
import BudgetByCategoryMonthlyChart from './BudgetByCategoryMonthlyChart';

// Componente switcher: permite alternar entre
// 1) vista actual (comparación presupuestado vs cargado por rubros)
// 2) vista nueva (por rubro → distribución mensual)
// Props esperadas:
// - comparisonData: datos para BudgetComparisonChart
// - distribucionMesResponse: objeto leído del servicio de distribución de presupuesto
// - proyecto: { fechaInicio, fechaCierre }
// - formatCurrency: función formateadora
const BudgetDistributionSwitcher = ({ comparisonData, distribucionMesResponse, proyecto, formatCurrency, isExpanded = false }) => {
  const [mode, setMode] = useState('resumen'); // 'resumen' | 'rubro'
  const [rubro, setRubro] = useState('personal');

  const rubros = useMemo(() => (
    [
      { key: 'personal', label: 'Personal' },
      { key: 'papeleria', label: 'Papelería' },
      { key: 'transporte', label: 'Transporte' },
      { key: 'asesoria', label: 'Asesoría' },
      { key: 'materiales', label: 'Materiales' },
      { key: 'otros', label: 'Otros' },
    ]
  ), []);

  return (
  <div className={`chart-container ${isExpanded ? 'expanded-vertical' : ''}`}>
      <h3 className="chart-title" style={{ marginBottom: 4 }}>Distribución de Presupuesto</h3>

  <div className="chart-controls">
        <div className="mode-toggle">
          <button
            onClick={() => setMode('resumen')}
            className={`toggle-btn ${mode==='resumen' ? 'active' : ''}`}
          >Resumen</button>
          <button
            onClick={() => setMode('rubro')}
            className={`toggle-btn ${mode==='rubro' ? 'active' : ''}`}
          >Por rubro</button>
        </div>
        {mode === 'rubro' && (
          <div className="mode-extra">
            <label className="select-label" htmlFor="rubro-select">Rubro</label>
            <select id="rubro-select" value={rubro} onChange={(e) => setRubro(e.target.value)} className="select-input">
              {rubros.map(r => (
                <option key={r.key} value={r.key}>{r.label}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div key={mode} className={`chart-animated ${isExpanded ? 'expanded' : ''}`}>
        {mode === 'resumen' ? (
          <BudgetComparisonChart data={comparisonData} formatCurrency={formatCurrency} showTitle={false} isExpanded={isExpanded} />
        ) : (
          <BudgetByCategoryMonthlyChart
            distribucionMesResponse={distribucionMesResponse}
            distribMes={comparisonData?.distribMes}
            CargosPorMes={comparisonData?.CargosPorMes}
            rubro={rubro}
            startDate={proyecto?.fechaInicio}
            endDate={proyecto?.fechaCierre}
            formatCurrency={formatCurrency}
            isExpanded={isExpanded}
          />
        )}
      </div>
    </div>
  );
};

export default React.memo(BudgetDistributionSwitcher);
