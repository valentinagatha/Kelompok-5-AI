import assert from 'node:assert/strict'
import test from 'node:test'
import { buildFinancialReport } from './adminReports.js'

const plans = [
  { id: 'free', name: 'Free' },
  { id: 'starter', name: 'Premium Starter' },
  { id: 'plus', name: 'Premium Plus' },
]

test('only approved transactions count toward revenue and purchased plans', () => {
  const transactions = [
    { status: 'approved', plan_id: 'starter', amount: 9900, created_at: '2026-03-02T10:00:00Z' },
    { status: 'approved', plan_id: 'starter', amount: 9900, created_at: '2026-03-03T10:00:00Z' },
    { status: 'pending', plan_id: 'plus', amount: 17900, created_at: '2026-03-04T10:00:00Z' },
    { status: 'rejected', plan_id: 'plus', amount: 17900, created_at: '2026-03-05T10:00:00Z' },
  ]

  const report = buildFinancialReport(transactions, plans)

  assert.equal(report.revenue, 19800)
  assert.equal(report.approved.length, 2)
  assert.equal(report.topPlan.id, 'starter')
  assert.deepEqual(report.revenueByPlan.map(({ id, revenue }) => [id, revenue]), [
    ['starter', 19800],
    ['plus', 0],
  ])
})

test('date range includes its start and end dates', () => {
  const transactions = [
    { status: 'approved', plan_id: 'starter', amount: 9900, created_at: '2026-03-01T00:00:00' },
    { status: 'approved', plan_id: 'plus', amount: 17900, created_at: '2026-03-31T23:59:59' },
    { status: 'approved', plan_id: 'plus', amount: 17900, created_at: '2026-04-01T00:00:00' },
  ]

  const report = buildFinancialReport(transactions, plans, '2026-03-01', '2026-03-31')

  assert.equal(report.transactions.length, 2)
  assert.equal(report.revenue, 27800)
  assert.deepEqual(report.chartRows, [['2026-03', 27800]])
})

test('empty reports have no top plan and zero revenue', () => {
  const report = buildFinancialReport([], plans)

  assert.equal(report.revenue, 0)
  assert.equal(report.topPlan, null)
  assert.deepEqual(report.chartRows, [])
})
