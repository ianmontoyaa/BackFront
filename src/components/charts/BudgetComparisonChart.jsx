import React, { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import './charts.css';
import './chartSetup';
import { toNumber } from '../../utils/formatters/numberFormatter';

const BudgetComparisonChart = ({ data, title = 'Presupuesto vs Cargado por Rubro', formatCurrency, showTitle = true }) => {
  const categories = [
    { key: 'personal', label: 'Personal' },
    { key: 'papeleria', label: 'Papelería' },
    { key: 'transporte', label: 'Transporte' },
    { key: 'asesoria', label: 'Asesoría' },
    { key: 'materiales', label: 'Materiales' },
    { key: 'otros', label: 'Otros' },
  ];

  const { chartData, options, plugins } = useMemo(() => {
    const distrib = data?.distribucionPresupuesto || {};
    const cargo = data?.cargoPresupuesto || {};

    const labels = categories.map(c => c.label);
    const distribValues = categories.map(c => Number(toNumber(distrib[c.key])) || 0);
    const cargoValues = categories.map(c => Number(toNumber(cargo[c.key])) || 0);

    const maxValue = Math.max(...distribValues, ...cargoValues, 1);

    // Plugin para dibujar porcentaje de cargado vs presupuestado sobre las barras moradas
    const percentagePlugin = {
      id: 'cargadoPercentageLabels',
      afterDatasetsDraw: (chart) => {
        const { ctx, data } = chart;
        if (!data || !data.datasets || data.datasets.length < 2) return;

        const presupuestadoDs = data.datasets[0];
        const cargadoDs = data.datasets[1];
        const metaCargado = chart.getDatasetMeta(1);
        if (!metaCargado || metaCargado.hidden) return;

        metaCargado.data.forEach((barElement, idx) => {
          const presupVal = Number(presupuestadoDs.data[idx]) || 0;
          const cargadoVal = Number(cargadoDs.data[idx]) || 0;
          if (presupVal <= 0 || cargadoVal <= 0) return; // No mostrar si no hay base

          const percent = (cargadoVal / presupVal) * 100;
          const label = percent % 1 === 0 ? `${percent.toFixed(0)}%` : `${percent.toFixed(1)}%`;

          const { x, y } = barElement.tooltipPosition();
          // Posicionar ligeramente arriba de la barra
          const textY = y - 6;

          ctx.save();
          ctx.font = '600 12px system-ui, Arial';
          ctx.fillStyle = '#1e293b';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          // Sombra ligera para contraste
          ctx.shadowColor = 'rgba(255,255,255,0.9)';
          ctx.shadowBlur = 4;
          ctx.lineWidth = 0;
          ctx.fillText(label, x, textY);
          ctx.restore();
        });
      }
    };

    return {
      chartData: {
        labels,
        datasets: [
          {
            label: 'Presupuestado',
            data: distribValues,
            backgroundColor: 'rgba(30, 58, 138, 0.70)',
            borderColor: 'rgba(30, 58, 138, 1)',
            borderWidth: 1,
            borderRadius: 4,
            maxBarThickness: 46,
          },
          {
            label: 'Cargado',
            data: cargoValues,
            backgroundColor: 'rgba(109, 40, 217, 0.70)',
            borderColor: 'rgba(109, 40, 217, 1)',
            borderWidth: 1,
            borderRadius: 4,
            maxBarThickness: 46,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        // Reducir padding superior para acercar el gráfico a los controles/título
        layout: { padding: { top: 10 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const val = ctx.parsed.y;
                return `${ctx.dataset.label}: ${formatCurrency ? formatCurrency(val) : val}`;
              }
            }
          },
          title: { display: false }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#475569', font: { size: 12 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,0,0,0.06)' },
            ticks: {
              color: '#475569',
              font: { size: 11 },
              callback: (val) => {
                if (!formatCurrency) return val;
                if (val >= 1_000_000) return (val/1_000_000).toFixed(1) + 'M';
                if (val >= 1_000) return (val/1_000).toFixed(0) + 'K';
                return val;
              }
            }
          }
        }
      },
      plugins: [percentagePlugin]
    };
  }, [data, formatCurrency]);

    return (
    <div className="chart-container progress-chart-container">
      {showTitle && (
        <>
          <h3 className="chart-title" style={{ marginBottom: '8px' }}>{title}</h3>
          <div className="chart-subtitle">Presupuestado vs Cargado</div>
        </>
      )}

      <div className="progress-chart-canvas large" style={{ height: '380px' }}>
        <Bar data={chartData} options={options} plugins={plugins} />
      </div>

      {/* Leyenda externa: colocada debajo del canvas y en su propio contenedor para que no se mueva con el canvas */}
    <div className="external-legend" style={{ display: 'flex', gap: '16px', justifyContent: 'center', }}>
        {chartData.datasets.map((ds, idx) => (
          <div key={idx} className="legend-item-external" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="legend-color-box" style={{ width: 14, height: 14, background: ds.backgroundColor, borderRadius: 3, display: 'inline-block' }}></span>
            <span style={{ fontWeight: 600, color: '#334155', fontSize: 13 }}>{ds.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default React.memo(BudgetComparisonChart);
