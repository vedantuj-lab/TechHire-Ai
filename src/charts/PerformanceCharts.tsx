import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  RadialLinearScale,
  Title,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line, Radar } from 'react-chartjs-2';
import { AssessmentResult } from '../types/assessment';
import { computeReadinessBreakdown } from '../utils/scoring';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend
);

interface PerformanceChartsProps {
  results: AssessmentResult[];
  categoryStats: { category: string; accuracy: number; total: number; avgTime: number }[];
  theme: 'dark' | 'light';
}

export function PerformanceCharts({ results, categoryStats, theme }: PerformanceChartsProps) {
  const tickColor = theme === 'dark' ? '#A3AEC2' : '#475569';
  const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';

  // 1. Category Bar Chart
  const barData = {
    labels: categoryStats.map((c) => c.category),
    datasets: [
      {
        label: 'Accuracy (%)',
        data: categoryStats.map((c) => c.accuracy),
        backgroundColor: 'rgba(124, 58, 237, 0.78)',
        borderColor: '#8B5CF6',
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  // 2. Radar Chart across core readiness pillars
  const readiness = computeReadinessBreakdown(results);
  const radarData = {
    labels: ['Frontend', 'Backend', 'DSA', 'Systems & Cloud', 'Overall Readiness'],
    datasets: [
      {
        label: 'Readiness Score (%)',
        data: [
          readiness.frontend,
          readiness.backend,
          readiness.dsa,
          readiness.systemAndCloud,
          readiness.overall,
        ],
        backgroundColor: 'rgba(0, 229, 255, 0.16)',
        borderColor: '#00E5FF',
        pointBackgroundColor: '#7C3AED',
        pointBorderColor: '#FFFFFF',
        borderWidth: 2,
      },
    ],
  };

  // 3. Trend Line Chart (chronological order)
  const chronological = [...results].reverse();
  const lineData = {
    labels: chronological.map((r, idx) => `#${idx + 1} ${r.trackName.split(' ')[0]}`),
    datasets: [
      {
        label: 'Score (%)',
        data: chronological.map((r) => r.scorePercentage),
        borderColor: '#7C3AED',
        backgroundColor: 'rgba(124, 58, 237, 0.18)',
        fill: true,
        tension: 0.3,
        pointRadius: 4,
      },
      {
        label: 'Weighted Readiness (%)',
        data: chronological.map((r) => r.readinessScore),
        borderColor: '#00E5FF',
        backgroundColor: 'transparent',
        tension: 0.3,
        pointRadius: 4,
      },
    ],
  };

  // 4. Outcome Distribution Doughnut
  const totalCorrect = results.reduce((acc, r) => acc + r.correctAnswers, 0);
  const totalIncorrect = results.reduce((acc, r) => acc + r.incorrectAnswers, 0);
  const totalSkipped = results.reduce((acc, r) => acc + r.skippedQuestions, 0);

  const doughnutData = {
    labels: ['Correct', 'Incorrect', 'Skipped'],
    datasets: [
      {
        data: [totalCorrect, totalIncorrect, totalSkipped],
        backgroundColor: ['#22C55E', '#EF4444', '#FBBF24'],
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Bar Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Category Accuracy Breakdown
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-[#A3AEC2]">
          Percentage of correct answers across evaluated engineering domains.
        </p>
        <div className="mt-4 h-72">
          <Bar
            data={barData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                y: {
                  beginAtZero: true,
                  max: 100,
                  ticks: { color: tickColor },
                  grid: { color: gridColor },
                },
                x: {
                  ticks: { color: tickColor },
                  grid: { display: false },
                },
              },
              plugins: {
                legend: { display: false },
              },
            }}
          />
        </div>
      </div>

      {/* Radar Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Engineering Readiness Radar
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-[#A3AEC2]">
          Balanced competency profile across core software engineering pillars.
        </p>
        <div className="mt-4 h-72">
          <Radar
            data={radarData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                r: {
                  min: 0,
                  max: 100,
                  ticks: { color: tickColor, backdropColor: 'transparent', stepSize: 25 },
                  grid: { color: gridColor },
                  angleLines: { color: gridColor },
                  pointLabels: { color: tickColor, font: { size: 11 } },
                },
              },
              plugins: {
                legend: { labels: { color: tickColor } },
              },
            }}
          />
        </div>
      </div>

      {/* Trend Line Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Score & Readiness Progression
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-[#A3AEC2]">
          Trajectory across your chronological assessment submissions.
        </p>
        <div className="mt-4 h-72">
          <Line
            data={lineData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                y: {
                  beginAtZero: true,
                  max: 100,
                  ticks: { color: tickColor },
                  grid: { color: gridColor },
                },
                x: {
                  ticks: { color: tickColor },
                  grid: { display: false },
                },
              },
              plugins: {
                legend: { labels: { color: tickColor } },
              },
            }}
          />
        </div>
      </div>

      {/* Outcome Doughnut Ring */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Response Outcome Distribution
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-[#A3AEC2]">
          Aggregate ratio of correct, incorrect, and skipped questions across all runs.
        </p>
        <div className="mt-4 flex h-72 items-center justify-center">
          <div className="h-60 w-60">
            <Doughnut
              data={doughnutData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '68%',
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: { color: tickColor, padding: 16 },
                  },
                },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
