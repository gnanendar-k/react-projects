export interface ExpenseHeaderProps {
  expenseCount: number
}

function ExpenseHeader({ expenseCount }: ExpenseHeaderProps) {
  return (
    <header className="expense-header">
      <h1 className="expense-header__title">Expense Tracker</h1>
      <p className="expense-header__subtitle">
        {expenseCount} expense{expenseCount === 1 ? '' : 's'} tracked
      </p>
    </header>
  )
}

export default ExpenseHeader
