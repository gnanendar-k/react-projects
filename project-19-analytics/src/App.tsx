import { useMemo, useState } from 'react'
import { DATASET, CATEGORY_COLORS } from './data/dataset'
import {
  aggregateProducts,
  computeKpis,
  rangeDates,
  revenueByCategory,
  seriesForRange,
} from './utils/stats'
import { formatCompact, formatCurrency, formatDayShort, formatNumber } from './utils/format'
import type { RangeId } from './types'
import RangeFilter from './components/RangeFilter/RangeFilter'
import KpiCard from './components/KpiCard/KpiCard'
import ChartCard from './components/charts/ChartCard'
import LineChart from './components/charts/LineChart'
import BarChart from './components/charts/BarChart'
import CategoryDonut from './components/charts/CategoryDonut'
import TopProducts from './components/TopProducts/TopProducts'
import './app.css'
import './components/charts/charts.css'

function App() {
  const [range, setRange] = useState<RangeId>('30d')

  const view = useMemo(() => {
    const window = rangeDates(range, DATASET.days)
    const kpis = computeKpis(DATASET.days, range)
    const revenueSeries = seriesForRange(DATASET.days, window, (day) => day.revenue)
    const ordersSeries = seriesForRange(DATASET.days, window, (day) => day.orders)
    const visitorsSeries = seriesForRange(DATASET.days, window, (day) => day.visitors)
    const products = aggregateProducts(DATASET.products, DATASET.productDays, window)
    const categories = revenueByCategory(DATASET.products, DATASET.productDays, window).map(
      (item) => ({ category: item.category, value: item.revenue, color: CATEGORY_COLORS[item.category] ?? '#94a3b8' }),
    )
    return { window, kpis, revenueSeries, ordersSeries, visitorsSeries, products, categories }
  }, [range])

  const formatValue = (value: number) => formatCurrency(value)

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <h1 className="app__title">Analytics</h1>
          <p className="app__period">
            {formatDayShort(view.window.start)} – {formatDayShort(view.window.end)}
          </p>
        </div>
        <RangeFilter value={range} onChange={setRange} />
      </header>

      <main className="app__main">
        <section className="app__kpis">
          <KpiCard label="Revenue" value={formatCurrency(view.kpis.revenue.value)} delta={view.kpis.revenue.delta} />
          <KpiCard label="Orders" value={formatNumber(view.kpis.orders.value)} delta={view.kpis.orders.delta} />
          <KpiCard label="Visitors" value={formatNumber(view.kpis.visitors.value)} delta={view.kpis.visitors.delta} />
          <KpiCard
            label="Conversion"
            value={`${view.kpis.conversion.value.toFixed(1)}%`}
            delta={view.kpis.conversion.delta}
          />
        </section>

        <section className="app__charts app__charts--top">
          <ChartCard title="Revenue" subtitle="Daily gross revenue">
            <LineChart
              points={view.revenueSeries}
              color="#6366f1"
              formatValue={formatCompact}
              formatLabel={formatDayShort}
            />
          </ChartCard>

          <ChartCard title="Revenue by category">
            <CategoryDonut data={view.categories} formatValue={formatCompact} />
          </ChartCard>
        </section>

        <section className="app__charts app__charts--bottom">
          <ChartCard title="Orders" subtitle="Daily orders">
            <BarChart
              points={view.ordersSeries}
              color="#22d3ee"
              formatValue={formatCompact}
              formatLabel={formatDayShort}
            />
          </ChartCard>

          <ChartCard title="Visitors" subtitle="Daily visitors">
            <LineChart
              points={view.visitorsSeries}
              color="#ec4899"
              formatValue={formatCompact}
              formatLabel={formatDayShort}
            />
          </ChartCard>
        </section>

        <section className="app__products">
          <ChartCard title="Top products" subtitle="By revenue in this period">
            <TopProducts rows={view.products} formatValue={formatValue} />
          </ChartCard>
        </section>
      </main>
    </div>
  )
}

export default App
