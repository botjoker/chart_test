import type { CSSProperties, ReactElement } from 'react';
import {
  ComposedChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { TooltipProps } from 'recharts';

/* ── Типы данных ──────────────────────────────────────────────── */

/** Одна точка графика: подпись + значение для каждой из 4 серий. */
export interface ChartPoint {
  /** Подпись точки по оси X (выводится в заголовке тултипа). */
  date: string;
  /** Серия `area` — заливка (Cost). */
  area: number;
  /** Серия `spline` — плавная кривая (ROI confirmed). */
  spline: number;
  /** Серия `line` — ломаная из прямых (Conversions). */
  line: number;
  /** Серия `bar` — столбики (CPA). */
  bar: number;
}

export interface MultiSeriesChartProps {
  data: ChartPoint[];
}

/** Пропсы, которые Recharts передаёт в кастомный рендер точки. */
interface DotRenderProps {
  cx?: number;
  cy?: number;
  index?: number;
}

/* ── Палитра под макет ───────────────────────────────────────── */
const C = {
  area: '#EFE08C', // Cost — жёлтая заливка
  areaDot: '#E6D24A', // жёлтая точка в тултипе
  spline: '#2E8B2E', // ROI confirmed — зелёный сплайн
  line: '#9B27B0', // Conversions — фиолетовая прямая
  lineEnd: '#C026D3', // магента-квадрат на конце
  bar: '#4F7BF7', // CPA — синие столбики
} as const;

const noEvents: CSSProperties = { pointerEvents: 'none' };

/* ── Статичные маркеры (всегда видны, мелкие) ─────────────────── */

// Зелёный сплайн: полые ромбы, правый конец — полое кольцо
const greenDot =
  (last: number) =>
  ({ cx, cy, index }: DotRenderProps): ReactElement => {
    if (cx == null || cy == null) return <g />;
    if (index === last) {
      return <circle cx={cx} cy={cy} r={6} fill="#fff" stroke={C.spline} strokeWidth={2.5} />;
    }
    const s = 4.5;
    return (
      <rect
        x={cx - s}
        y={cy - s}
        width={s * 2}
        height={s * 2}
        fill="#fff"
        stroke={C.spline}
        strokeWidth={2}
        transform={`rotate(45 ${cx} ${cy})`}
      />
    );
  };

// Фиолетовая прямая: квадраты, концы крупнее, правый — магента
const purpleDot =
  (last: number) =>
  ({ cx, cy, index }: DotRenderProps): ReactElement => {
    if (cx == null || cy == null) return <g />;
    if (index === last) {
      return <rect x={cx - 7} y={cy - 7} width={14} height={14} rx={2} fill={C.lineEnd} />;
    }
    if (index === 0) {
      return <rect x={cx - 6} y={cy - 6} width={12} height={12} rx={2} fill={C.line} />;
    }
    const s = 4;
    return <rect x={cx - s} y={cy - s} width={s * 2} height={s * 2} rx={1.5} fill={C.line} />;
  };

/* ── Активные маркеры (ореол на наведённом X) ─────────────────── */

const greenActive = ({ cx, cy }: DotRenderProps): ReactElement =>
  cx == null || cy == null ? (
    <g />
  ) : (
    <g style={noEvents}>
      <circle cx={cx} cy={cy} r={22} fill={C.spline} opacity={0.18} />
      <circle cx={cx} cy={cy} r={6} fill="#fff" stroke={C.spline} strokeWidth={2.5} />
    </g>
  );

const purpleActive = ({ cx, cy }: DotRenderProps): ReactElement =>
  cx == null || cy == null ? (
    <g />
  ) : (
    <g style={noEvents}>
      <circle cx={cx} cy={cy} r={24} fill={C.lineEnd} opacity={0.2} />
      <rect x={cx - 7} y={cy - 7} width={14} height={14} rx={2} fill={C.lineEnd} />
    </g>
  );

const yellowActive = ({ cx, cy }: DotRenderProps): ReactElement =>
  cx == null || cy == null ? (
    <g />
  ) : (
    <g style={noEvents}>
      <circle cx={cx} cy={cy} r={26} fill={C.area} opacity={0.6} />
      <circle cx={cx} cy={cy} r={5} fill="#fff" stroke={C.areaDot} strokeWidth={2} />
    </g>
  );

/* ── Тултип ──────────────────────────────────────────────────── */
const fmt2 = (v: number): string => v.toFixed(2);

interface TipRow {
  color: string;
  label: string;
  value: string;
}

function CustomTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0].payload as ChartPoint;
  const rows: TipRow[] = [
    { color: C.areaDot, label: 'Cost', value: fmt2(d.area) },
    { color: C.bar, label: 'CPA', value: fmt2(d.bar) },
    { color: C.spline, label: 'ROI confirmed', value: fmt2(d.spline) },
    { color: C.lineEnd, label: 'Conversions', value: String(d.line) },
  ];
  return (
    <div className="chart-tip">
      <div className="chart-tip__date">{d.date}</div>
      {rows.map((r) => (
        <div className="chart-tip__row" key={r.label}>
          <span className="chart-tip__dot" style={{ background: r.color }} />
          <span className="chart-tip__label">{r.label}:</span>
          <span className="chart-tip__value">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Левая колонка «Tdy» ─────────────────────────────────────── */
function SideColumn() {
  const values: string[] = ['0%', '$0', '$0', '0', '0', '—'];
  return (
    <div className="side-col">
      <div className="side-col__head">Tdy</div>
      {values.map((v, i) => (
        <div className="side-col__cell" key={i}>
          {v}
        </div>
      ))}
    </div>
  );
}

/* ── Сам график ──────────────────────────────────────────────── */
export default function MultiSeriesChart({ data }: MultiSeriesChartProps) {
  const last = data.length - 1;

  return (
    <div className="card">
      <div className="card__topbar" />

      <div className="card__body">
        <SideColumn />

        <div className="plot">
          <button className="plot__pencil" type="button" aria-label="Редактировать">
            <span className="plot__pencil-icon">✏️</span>
            <span className="plot__pencil-caret">▾</span>
          </button>

          <div className="plot__inner">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 34, right: 64, bottom: 8, left: 8 }}>
                <XAxis dataKey="date" hide />
                {/* Отдельная скрытая ось на каждую серию — чтобы развести их по вертикали */}
                <YAxis yAxisId="cost" hide domain={[0, 75]} />
                <YAxis yAxisId="roi" hide domain={[60, 390]} />
                <YAxis yAxisId="conv" hide domain={[0, 100]} />
                <YAxis yAxisId="cpa" hide domain={[0, 6]} />

                {/* Cost — жёлтая заливка (фон) */}
                <Area
                  yAxisId="cost"
                  dataKey="area"
                  type="monotone"
                  stroke="none"
                  fill={C.area}
                  fillOpacity={0.85}
                  isAnimationActive={false}
                  dot={false}
                  activeDot={yellowActive}
                />

                {/* CPA — синие столбики снизу */}
                <Bar
                  yAxisId="cpa"
                  dataKey="bar"
                  fill={C.bar}
                  barSize={28}
                  radius={[3, 3, 0, 0]}
                  isAnimationActive={false}
                  activeBar={{ fill: '#3f6cf0' }}
                />

                {/* ROI confirmed — зелёный сплайн */}
                <Line
                  yAxisId="roi"
                  dataKey="spline"
                  type="natural"
                  stroke={C.spline}
                  strokeWidth={3}
                  isAnimationActive={false}
                  dot={greenDot(last)}
                  activeDot={greenActive}
                />

                {/* Conversions — фиолетовая прямая (сверху) */}
                <Line
                  yAxisId="conv"
                  dataKey="line"
                  type="linear"
                  stroke={C.line}
                  strokeWidth={3}
                  isAnimationActive={false}
                  dot={purpleDot(last)}
                  activeDot={purpleActive}
                />

                <Tooltip content={<CustomTooltip />} cursor={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
