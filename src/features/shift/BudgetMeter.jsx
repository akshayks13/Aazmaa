export function BudgetMeter({ cost, budget, scale = Math.max(cost, budget, 1) }) {
  return (
    <div className="shiftBudgetTrack" aria-hidden="true">
      <span
        className={cost > budget ? 'overBudget' : ''}
        style={{ width: `${(cost / scale) * 100}%` }}
      />
      <i style={{ left: `${(budget / scale) * 100}%` }} />
    </div>
  )
}
