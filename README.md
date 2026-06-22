# Multi-Series Chart

Комбинированный график на **React + TypeScript + [Recharts](https://recharts.org/)**, отрисовывающий **4 серии данных** четырьмя разными способами:

| Тип отрисовки | Компонент Recharts | Цвет в макете | Метрика |
|---|---|---|---|
| `area` — область с заливкой | `<Area type="monotone">` | жёлтый | Cost |
| `spline` — плавная кривая | `<Line type="natural">` | зелёный | ROI confirmed |
| `line` — ломаная из прямых | `<Line type="linear">` | фиолетовый | Conversions |
| `bar` — столбики | `<Bar>` | синий | CPA |

При наведении на любую вертикаль (значение оси X) подсвечиваются точки на всех сериях сразу и показывается тултип.

## Установка и запуск

```bash
npm install       # поставить зависимости
npm run dev       # dev-сервер с HMR (http://localhost:5173)
npm run build     # проверка типов + production-сборка в dist/ (tsc && vite build)
npm run preview   # локальный просмотр собранного билда
npm run type-check # только проверка типов (tsc --noEmit)
```

## Инициализация с четырьмя последовательностями данных

Компонент `MultiSeriesChart` принимает один проп — `data: ChartPoint[]`. В каждой точке должны быть **дата** и **по одному значению на каждую из 4 серий**. Тип `ChartPoint` экспортируется из `Chart.tsx`, поэтому данные проверяются на этапе компиляции:

```tsx
import MultiSeriesChart from './Chart';
import type { ChartPoint } from './Chart';

const data: ChartPoint[] = [
  // date — подпись точки (показывается в тултипе)
  // area / spline / line / bar — 4 независимые последовательности данных
  { date: '08.06.2026', area: 20.0,  spline: 340.0,  line: 8,  bar: 0.50 },
  { date: '09.06.2026', area: 18.5,  spline: 230.0,  line: 22, bar: 0.60 },
  { date: '10.06.2026', area: 23.0,  spline: 150.0,  line: 35, bar: 0.55 },
  { date: '11.06.2026', area: 31.0,  spline:  95.0,  line: 48, bar: 0.66 },
  { date: '12.06.2026', area: 41.5,  spline: 115.0,  line: 60, bar: 0.52 },
  { date: '13.06.2026', area: 53.0,  spline: 235.0,  line: 75, bar: 0.70 },
  { date: '14.06.2026', area: 63.75, spline: 357.25, line: 90, bar: 0.71 },
];

export default function App() {
  return <MultiSeriesChart data={data} />;
}
```

### Тип точки данных (`ChartPoint`)

```ts
export interface ChartPoint {
  date: string;   // подпись точки по оси X (заголовок тултипа)
  area: number;   // серия `area`   — заливка    (Cost)
  spline: number; // серия `spline` — кривая      (ROI confirmed)
  line: number;   // серия `line`   — ломаная     (Conversions)
  bar: number;    // серия `bar`    — столбики    (CPA)
}
```

Длина массива произвольная — добавляй столько точек, сколько нужно. Все 4 серии берутся из одного и того же массива, по своему ключу.

### Зачем 4 разные оси Y

Серии имеют сильно разный масштаб (ROI ~357 против CPA ~0.7), поэтому у каждой серии в [`Chart.tsx`](src/Chart.tsx) своя скрытая ось Y со своим `domain`. Это разводит линии по вертикали, чтобы крупные значения не сплющивали мелкие. Если меняешь диапазон своих данных — поправь `domain` соответствующей оси:

```tsx
<YAxis yAxisId="cost" hide domain={[0, 75]} />   {/* area   */}
<YAxis yAxisId="roi"  hide domain={[60, 390]} />  {/* spline */}
<YAxis yAxisId="conv" hide domain={[0, 100]} />   {/* line   */}
<YAxis yAxisId="cpa"  hide domain={[0, 6]} />     {/* bar    */}
```

## Структура

```
src/
  main.tsx      — точка входа React
  App.tsx       — моковые данные (ChartPoint[]) + рендер MultiSeriesChart
  Chart.tsx     — сам график: ComposedChart, типы, маркеры, тултип, оси
  styles.css    — стили карточки, фона и тултипа
tsconfig.json   — строгая конфигурация TypeScript
vite.config.ts  — конфигурация Vite
```

## Стек

- **React 18** + **TypeScript 5** (строгий режим: `strict`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`)
- **Recharts 2** — `ComposedChart` с сериями `Area` / `Line` / `Bar`
- **Vite 5** — сборка и dev-сервер с HMR
