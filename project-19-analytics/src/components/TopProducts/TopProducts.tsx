import type { ProductAggregate } from '../../utils/stats'
import './top-products.css'

interface TopProductsProps {
  rows: ProductAggregate[]
  formatValue: (value: number) => string
}

function TopProducts({ rows, formatValue }: TopProductsProps) {
  if (rows.length === 0) {
    return <p className="top-products__empty">No sales in this period.</p>
  }

  const maxRevenue = rows[0].revenue

  return (
    <table className="top-products">
      <thead>
        <tr>
          <th className="top-products__rank">#</th>
          <th>Product</th>
          <th className="top-products__num">Category</th>
          <th className="top-products__num">Units</th>
          <th className="top-products__num">Revenue</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={row.product.id}>
            <td className="top-products__rank">{index + 1}</td>
            <td className="top-products__name">
              {row.product.name}
              <span className="top-products__bar-track">
                <span
                  className="top-products__bar"
                  style={{ width: `${(row.revenue / maxRevenue) * 100}%` }}
                />
              </span>
            </td>
            <td className="top-products__num">
              <span className="top-products__category">{row.product.category}</span>
            </td>
            <td className="top-products__num">{row.units.toLocaleString('en-US')}</td>
            <td className="top-products__num top-products__revenue">
              {formatValue(row.revenue)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default TopProducts
