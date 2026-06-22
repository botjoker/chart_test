import MultiSeriesChart from './Chart';
import type { ChartPoint } from './Chart';

// 4 серии данных. Маппинг на легенду из макета:
//   area   -> Cost            (жёлтая заливка)
//   spline -> ROI confirmed   (зелёный сплайн)
//   line   -> Conversions     (фиолетовая прямая с квадратами)
//   bar    -> CPA             (синие столбики снизу)
const sampleData: ChartPoint[] = [
  { date: '08.06.2026', area: 20.0, spline: 340.0, line: 8, bar: 0.5 },
  { date: '09.06.2026', area: 18.5, spline: 230.0, line: 22, bar: 0.6 },
  { date: '10.06.2026', area: 23.0, spline: 150.0, line: 35, bar: 0.55 },
  { date: '11.06.2026', area: 31.0, spline: 95.0, line: 48, bar: 0.66 },
  { date: '12.06.2026', area: 41.5, spline: 115.0, line: 60, bar: 0.52 },
  { date: '13.06.2026', area: 53.0, spline: 235.0, line: 75, bar: 0.7 },
  { date: '14.06.2026', area: 63.75, spline: 357.25, line: 90, bar: 0.71 },
];

export default function App() {
  return (
    <div className="app-shell">
      <MultiSeriesChart data={sampleData} />
    </div>
  );
}
