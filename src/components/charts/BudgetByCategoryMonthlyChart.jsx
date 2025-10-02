import React, { useMemo } from 'react';
import './charts.css';
import './chartSetup';
import { Bar } from 'react-chartjs-2';

const BudgetByCategoryMonthlyChart = ({ distribucionMesResponse, distribMes, CargosPorMes, rubro = 'personal', startDate, endDate, formatCurrency, isExpanded = false }) => {
  const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"]; // mismos colores
  const rubros = ['personal', 'papeleria', 'transporte', 'asesoria', 'materiales', 'otros'];

  const monthList = useMemo(() => {
    if (!startDate || !endDate) return [];
    const startY = parseInt(startDate.slice(0, 4), 10);
    const startM = parseInt(startDate.slice(5, 7), 10);
    const endY = parseInt(endDate.slice(0, 4), 10);
    const endM = parseInt(endDate.slice(5, 7), 10);
    const out = [];
    let y = startY, m = startM;
    while (y < endY || (y === endY && m <= endM)) {
      out.push(`${y}-${String(m).padStart(2, '0')}`);
      m++;
      if (m > 12) { m = 1; y++; }
    }
    return out;
  }, [startDate, endDate]);

  const { labels, values, cargosValues, color } = useMemo(() => {
    const rIndex = Math.max(0, rubros.indexOf(rubro));
    const color = colors[rIndex % colors.length];
    const labels = monthList.map(k => {
      const [yy, mm] = k.split('-');
      return `${mm}-${yy}`;
    });

    // Preferir `distribMes` si viene del backend nuevo, luego `distribucionMesResponse` por compatibilidad
    const distSource = (distribMes && distribMes[rubro]) || distribucionMesResponse?.[rubro] || {};
    const cargosSource = (CargosPorMes && CargosPorMes[rubro]) || {};

    console.log(`🔍 BudgetByCategoryMonthlyChart - ${rubro}:`, {
      distribMes: distribMes?.[rubro],
      CargosPorMes: CargosPorMes?.[rubro],
      distSource,
      cargosSource
    });

    const values = monthList.map((monthStr) => {
      // Extraer el mes calendario de la fecha YYYY-MM
      const [, mm] = monthStr.split('-');
      const mesCalendario = parseInt(mm, 10);
      const key = `mes${mesCalendario}`;
      const v = distSource[key];
      return typeof v === 'number' ? v : 0;
    });

    const cargosValues = monthList.map((monthStr) => {
      const [, mm] = monthStr.split('-');
      const mesCalendario = parseInt(mm, 10);
      const key = `mes${mesCalendario}`;
      const v = cargosSource[key];
      return typeof v === 'number' ? v : 0;
    });
    return { labels, values, cargosValues, color };
  }, [distribucionMesResponse, distribMes, CargosPorMes, rubro, monthList]);

  const chartData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: `Distribución mensual - ${rubro.charAt(0).toUpperCase() + rubro.slice(1)}`,
        data: values,
        backgroundColor: color + 'CC',
        borderColor: color,
        borderWidth: 1,
        borderRadius: 4,
        maxBarThickness: 44,
      },
      {
        label: `Gastos (Cargos) - ${rubro.charAt(0).toUpperCase() + rubro.slice(1)}`,
        data: cargosValues,
        backgroundColor: '#11182766',
        borderColor: '#111827',
        borderWidth: 1,
        borderRadius: 4,
        maxBarThickness: 44,
      }
    ]
  }), [labels, values, cargosValues, color, rubro]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const val = ctx.parsed.y || 0;
            return `${formatCurrency ? formatCurrency(val) : val}`;
          }
        }
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#475569', font: { size: 12 } } },
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0,0,0,0.06)' },
        ticks: {
          color: '#475569',
          font: { size: 11 },
          callback: (val) => {
            if (!formatCurrency) return val;
            if (val >= 1_000_000_000) return (val/1_000_000_000).toFixed(1) + 'B';
            if (val >= 1_000_000) return (val/1_000_000).toFixed(1) + 'M';
            if (val >= 1_000) return (val/1_000).toFixed(0) + 'K';
            return val;
          }
        }
      }
    }
  }), [formatCurrency]);

  return (
    <div className={`comparison-chart-container ${isExpanded ? 'expanded' : ''}`}>
      <div className={`progress-chart-canvas ${isExpanded ? 'xlarge' : ''}`} style={{ height: isExpanded ? '520px' : '340px' }}>
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
};

export default React.memo(BudgetByCategoryMonthlyChart);
