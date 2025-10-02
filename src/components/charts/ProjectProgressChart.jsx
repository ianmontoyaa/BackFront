import React, { useMemo } from 'react';
import './charts.css';
import './chartSetup';
import { Line } from 'react-chartjs-2';
import { format } from 'date-fns';

const ProjectProgressChart = ({ series, title = 'Avance del Proyecto', isExpanded = false }) => {
  if (!series || !series.labels?.length) {
    return (
      <div className="placeholder">
        <h4>Sin datos de avances</h4>
        <p className="placeholder-sub">No hay registros de avances para graficar</p>
      </div>
    );
  }

  const data = useMemo(() => ({
    // Pasar labels ISO directamente; TimeScale + adapter harán el parseo
    labels: series.labels || [],
    datasets: [
      {
        label: 'Ideal',
        data: series.ideal,
        borderColor: '#94A3B8',
        backgroundColor: 'transparent',
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 0,
        borderDash: [6, 6],
        cubicInterpolationMode: 'monotone',
        tension: 0.4,
        spanGaps: true,
      },
      {
        label: 'Real',
        data: series.real,
        reported: series.realReported || [],
        borderColor: '#3B82F6',
        backgroundColor: (series.realReported || []).map(r => r ? 'rgba(59,130,246,0.15)' : 'rgba(59,130,246,0)'),
        borderWidth: 2,
        pointRadius: (series.realReported || []).map(r => r ? 3 : 0),
        pointHoverRadius: (series.realReported || []).map(r => r ? 5 : 0),
        cubicInterpolationMode: 'monotone',
        tension: 0.25,
        spanGaps: false,
      }
    ]
  }), [series]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          title: (tooltipItems) => {
            const index = tooltipItems[0]?.dataIndex;
            if (index !== undefined && series.labels?.[index]) {
              try {
                return format(new Date(series.labels[index]), 'dd/MM/yyyy');
              } catch (e) {
                return series.labels[index];
              }
            }
            return tooltipItems[0]?.label || '';
          },
          label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y?.toFixed?.(2) ?? ctx.parsed.y}%`
        }
      },
      // Plugin custom para etiquetas sobre puntos de la serie 'Real'
      datalabels_inline: false,
      pointLabelsPlugin: {
        // pasar el array de reportados desde el series para que el plugin lo use
        reported: series.realReported || []
      }
    },
    scales: {
      x: {
        type: 'time',
        time: {
          parser: 'yyyy-MM-dd',
          tooltipFormat: 'dd/MM/yyyy',
          displayFormats: {
            day: 'dd/MM',
            week: 'dd/MM',
            month: 'MM/yy'
          }
        },
        grid: { display: false },
        ticks: {
          maxRotation: 45,
          autoSkip: true,
          maxTicksLimit: 6,
        }
      },
      y: {
        beginAtZero: true,
        max: 100,
        ticks: { callback: (v) => `${v}%` },
        // Agregar más padding arriba para evitar que se corten los labels
        layout: {
          padding: {
            top: 20
          }
        }
      }
    }
  }), [series]);

  // Plugin ligero para dibujar los porcentajes de la serie 'Real'
  const pointLabelsPlugin = {
    id: 'pointLabelsPlugin',
    afterDatasetsDraw(chart, args, opts) {
      const { ctx } = chart;
  const realDs = chart.data.datasets.findIndex(ds => ds.label === 'Real');
      if (realDs === -1) return;
      // Dibujar etiquetas sólo si la serie 'Real' está visible
      if (!chart.isDatasetVisible(realDs)) return;
      const meta = chart.getDatasetMeta(realDs);
      ctx.save();
      ctx.font = '11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = '#1e3a8a';
      
      const canvasRect = chart.canvas.getBoundingClientRect();
      const padding = 6; // padding mínimo desde los bordes
      // Preferir el array pasado en las opciones del plugin (opts.reported)
      const reported = (opts && opts.reported) || chart.data.datasets[realDs].reported || [];
      meta.data.forEach((pt, i) => {
        const val = chart.data.datasets[realDs].data[i];
  // Solo dibujar etiqueta si existe valor y si ese punto fue reportado por backend
  // o si el punto tiene radius > 0 (seguridad adicional en caso de arrays de radius)
  if (val == null) return;
  const ptRadius = (pt && pt.options && typeof pt.options.radius === 'number') ? pt.options.radius : null;
  if (!reported[i] && !(ptRadius > 0)) return;
        const { x, y } = pt;

        // Con el espacio adicional, ahora podemos usar la posición original
        let labelY = y - 6; // Aumentado de -4 para dar un poco más de separación
        const text = `${Number(val).toFixed(0)}%`;

        // Medir ancho del texto para evitar recortarlo en los extremos
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width || 20;

        // Limites en coordenadas de canvas
        const leftLimit = padding;
        const rightLimit = chart.width - padding;

  // Ajustar X si la etiqueta se sale del canvas
  let drawX = x;

  // Si el valor es exactamente 100, empujar ligeramente a la derecha
  const smallOffset = 10; // píxeles a desplazar para que no se vea pegado al borde
  if (Number(val) === 100) drawX = x + smallOffset;

  if (x - textWidth / 2 < leftLimit) drawX = leftLimit + textWidth / 2;
  if (x + textWidth / 2 > rightLimit) drawX = rightLimit - textWidth / 2;

        // Asegurar que la etiqueta no quede por encima del área del chart (se cortaría)
        const chartArea = chart.chartArea || { top: 0, left: 0, right: chart.width, bottom: chart.height };
        const topLimit = (chartArea.top || 0) + 4; // margen desde el borde superior
        if (labelY < topLimit) {
          labelY = topLimit;
          ctx.textBaseline = 'top';
        } else {
          ctx.textBaseline = 'bottom';
        }

        ctx.fillText(text, drawX, labelY);
      });
      ctx.restore();
    }
  };

  return (
    <div className={`progress-chart-container ${isExpanded ? 'expanded' : ''}`}>
      <h3 className="chart-title">{title}</h3>
      <div className={`progress-chart-canvas ${isExpanded ? 'xlarge' : 'large'}`}>
        <Line data={data} options={options} plugins={[pointLabelsPlugin]} />
      </div>
    </div>
  );
};

export default React.memo(ProjectProgressChart);
