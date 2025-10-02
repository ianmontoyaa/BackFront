import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Filler, TimeScale } from 'chart.js';
// Adaptador de fechas para Chart.js (usa date-fns instalado)
import 'chartjs-adapter-date-fns';

// Registrar elementos necesarios para Doughnut, Line, Bar y ejes de tiempo
ChartJS.register(
	ArcElement,
	Tooltip,
	Legend,
	CategoryScale,
	LinearScale,
	TimeScale,
	PointElement,
	LineElement,
	BarElement,
	Filler
);

export default ChartJS;
