import React, { useMemo, useRef, useEffect } from 'react';
import './charts.css';
import './chartSetup';
import { Doughnut } from 'react-chartjs-2';
import { toNumber } from '../../utils/formatters/numberFormatter';

const BudgetDistributionChart = ({ data, total, title = 'Distribución del Presupuesto', formatCurrency }) => {
  const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];
  const original = useMemo(() => (data || []).map(d => ({ label: d.label, value: Number(toNumber(d.value)) || 0 })), [data]);


  const ensureMinAngle = (items, minDeg = 3) => {
  
    const vals = items.map(i => i.value);
    const total = vals.reduce((s, v) => s + v, 0);
    if (total <= 0) return vals; 

    const degs = vals.map(v => (v / total) * 360);
    const min = minDeg;

    let adjusted = degs.slice();
    let changed = true;
    for (let iter = 0; iter < 10 && changed; iter++) {
      changed = false;
      let extra = 0;
      let reducibleTotal = 0;
      for (let i = 0; i < adjusted.length; i++) {
        if (adjusted[i] > 0 && adjusted[i] < min) {
          extra += (min - adjusted[i]);
          adjusted[i] = min;
          changed = true;
        }
      }
      if (extra > 0) {
        // compute total available to reduce from items > min
        for (let i = 0; i < adjusted.length; i++) {
          if (adjusted[i] > min) reducibleTotal += (adjusted[i] - min);
        }
        if (reducibleTotal <= 0) break; // nothing to reduce
        // reduce proportionally
        for (let i = 0; i < adjusted.length; i++) {
          if (adjusted[i] > min) {
            const reducible = adjusted[i] - min;
            const take = (reducible / reducibleTotal) * extra;
            adjusted[i] = Math.max(min, adjusted[i] - take);
          }
        }
      }
    }

    // Convert back to values proportional to adjusted angles
    const adjustedTotal = adjusted.reduce((s, v) => s + v, 0);
    if (adjustedTotal <= 0) return vals;
    const adjustedValues = adjusted.map(a => (a / adjustedTotal) * total);
    return adjustedValues;
  };

  const adjustedValues = useMemo(() => ensureMinAngle(original, 3), [original]);
  const labels = useMemo(() => original.map(d => d.label), [original]);
  const values = adjustedValues;

  const chartData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: colors.slice(0, values.length),
        borderColor: '#ffffff',
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  };

  const chartRef = useRef(null);

  // External tooltip renderer to avoid canvas clipping
  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    cutout: '66%',
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: false, // disable built-in canvas tooltip
        external: function(context) {
          // Tooltip element id unique per chart instance
          const chart = context.chart;
          const tooltipModel = context.tooltip;
          const container = chart.canvas.closest('.chart-container') || document.body;
          let tooltipEl = container.querySelector('.chartjs-external-tooltip');

          if (!tooltipEl) {
            tooltipEl = document.createElement('div');
            tooltipEl.className = 'chartjs-external-tooltip';
            tooltipEl.style.position = 'absolute';
            tooltipEl.style.pointerEvents = 'none';
            tooltipEl.style.transition = 'opacity 0.15s ease';
            container.appendChild(tooltipEl);
          }

          // Hide if no tooltip
          if (tooltipModel.opacity === 0) {
            tooltipEl.style.opacity = '0';
            return;
          }

          // Set text
          const idx = tooltipModel.dataPoints && tooltipModel.dataPoints[0] && tooltipModel.dataPoints[0].dataIndex;
          const label = tooltipModel.title && tooltipModel.title.length ? tooltipModel.title[0] : '';
          const originalValue = (original && typeof idx === 'number' && original[idx] && original[idx].value) != null ? original[idx].value : null;
          const content = label + (originalValue != null ? `: ${formatCurrency(originalValue)}` : '');
          tooltipEl.innerHTML = content;

          // Position tooltip
          const canvasRect = chart.canvas.getBoundingClientRect();
          const bodyRect = document.body.getBoundingClientRect();
          // caretX/Y are relative to canvas
          const x = canvasRect.left + (tooltipModel.caretX || 0);
          const y = canvasRect.top + (tooltipModel.caretY || 0) - 10; // slight offset above

          tooltipEl.style.left = `${x}px`;
          tooltipEl.style.top = `${y}px`;
          tooltipEl.style.opacity = '1';
          tooltipEl.style.zIndex = '99999';
        }
      },
    },
  }), [original, formatCurrency]);

  return (
    <div className="chart-container budget-chart-container">
      <h3 className="chart-title">{title}</h3>
      <div className="chart-content" style={{ gap: '48px' }}>
        <div className="circular-chart-wrapper">
          <div className="circular-chart-canvas">
            <Doughnut ref={chartRef} data={chartData} options={options} />
            <div className="chart-center-overlay">
              <div className="chart-center-text">{formatCurrency(total)}</div>
              <div className="chart-center-label">Total</div>
            </div>
          </div>
        </div>
        <div className="chart-legend">
          {original.map((item, index) => (
            <div key={index} className="legend-item">
              <div className="legend-color" style={{ backgroundColor: colors[index % colors.length] }}></div>
              <span className="legend-text">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(BudgetDistributionChart);
