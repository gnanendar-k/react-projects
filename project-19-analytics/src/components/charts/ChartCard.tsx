import type { ReactNode } from 'react'

interface ChartCardProps {
  title: string
  subtitle?: string
  children: ReactNode
}

function ChartCard({ title, subtitle, children }: ChartCardProps) {
  return (
    <section className="chart-card">
      <header className="chart-card__header">
        <h3 className="chart-card__title">{title}</h3>
        {subtitle && <span className="chart-card__subtitle">{subtitle}</span>}
      </header>
      {children}
    </section>
  )
}

export default ChartCard
