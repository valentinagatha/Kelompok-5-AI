export function buildFinancialReport(transactions, plans, startDate = '', endDate = '') {
  const start = startDate ? new Date(`${startDate}T00:00:00`) : null
  const end = endDate ? new Date(`${endDate}T23:59:59.999`) : null
  const inRange = transactions.filter((transaction) => {
    const created = new Date(transaction.created_at)
    return (!start || created >= start) && (!end || created <= end)
  })
  const approved = inRange.filter((transaction) => transaction.status === 'approved')
  const revenueByPlan = plans
    .filter((plan) => plan.id !== 'free')
    .map((plan) => {
      const planTransactions = approved.filter((transaction) => transaction.plan_id === plan.id)
      return {
        ...plan,
        revenue: planTransactions.reduce((sum, transaction) => sum + transaction.amount, 0),
        count: planTransactions.length,
      }
    })
  const monthlyRevenue = new Map()
  for (const transaction of approved) {
    const date = new Date(transaction.created_at)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    monthlyRevenue.set(key, (monthlyRevenue.get(key) || 0) + transaction.amount)
  }
  const chartRows = [...monthlyRevenue.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-6)
  const topPlan = [...revenueByPlan]
    .sort((a, b) => b.count - a.count)
    .find((plan) => plan.count > 0) || null

  return {
    transactions: inRange,
    approved,
    revenue: approved.reduce((sum, transaction) => sum + transaction.amount, 0),
    revenueByPlan,
    topPlan,
    chartRows,
  }
}
