import { useCallback, useEffect, useMemo, useState } from 'react'
import { buildFinancialReport } from './lib/adminReports'
import './AdminDashboard.css'

const SECTIONS = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'verification', label: 'Payment Verification', icon: '◷' },
  { id: 'users', label: 'User Management', icon: '♙' },
  { id: 'subscriptions', label: 'Subscription Management', icon: '◇' },
  { id: 'transactions', label: 'Transaction History', icon: '▤' },
  { id: 'reports', label: 'Financial Reports', icon: '▥' },
]

const STATUS_FILTERS = ['all', 'pending', 'approved', 'rejected']

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value || 0)
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function getSubscriptionStatus(user) {
  if (user.active_plan === 'free') return 'Free'
  if (user.subscription_expires_at && new Date(user.subscription_expires_at) <= new Date()) return 'Expired'
  return 'Active'
}

function getStatusClass(status) {
  return `admin-status status-${String(status || '').toLowerCase()}`
}

function normalizeTransaction(row) {
  const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles
  const plan = Array.isArray(row.plans) ? row.plans[0] : row.plans
  return {
    ...row,
    user_name: profile?.full_name || 'Unknown user',
    user_email: profile?.email || '—',
    plan_name: plan?.name || row.plan_id,
    storage_limit_bytes: plan?.storage_limit_bytes || null,
  }
}

function MetricCard({ label, value, detail, tone = 'blue' }) {
  return <article className={`admin-metric metric-${tone}`}>
    <span>{label}</span>
    <strong>{value}</strong>
    {detail && <small>{detail}</small>}
  </article>
}

function EmptyTable({ children, columns }) {
  return <tr><td className="admin-empty-cell" colSpan={columns}>{children}</td></tr>
}

async function fetchAllPages(buildQuery) {
  const pageSize = 500
  const rows = []
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await buildQuery().range(from, from + pageSize - 1)
    if (error) throw error
    rows.push(...(data || []))
    if (!data || data.length < pageSize) return rows
  }
}

export default function AdminDashboard({ supabase, profile, email, onLogout }) {
  const [section, setSection] = useState('dashboard')
  const [users, setUsers] = useState([])
  const [transactions, setTransactions] = useState([])
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [dataReady, setDataReady] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyTransactionId, setBusyTransactionId] = useState(null)
  const [userSearch, setUserSearch] = useState('')
  const [userPlanFilter, setUserPlanFilter] = useState('all')
  const [transactionSearch, setTransactionSearch] = useState('')
  const [transactionStatus, setTransactionStatus] = useState('all')
  const [transactionStart, setTransactionStart] = useState('')
  const [transactionEnd, setTransactionEnd] = useState('')
  const [reportStart, setReportStart] = useState('')
  const [reportEnd, setReportEnd] = useState('')
  const [detailTransaction, setDetailTransaction] = useState(null)
  const [proofModal, setProofModal] = useState(null)

  const fetchData = useCallback(async () => {
    const [usersResult, transactionsResult, plansResult] = await Promise.all([
      fetchAllPages(() => supabase.rpc('documind_admin_list_users')),
      fetchAllPages(() => supabase.from('transactions')
        .select('id,user_id,plan_id,amount,status,payment_proof,payment_proof_uploaded_at,payment_email,payment_reference,rejection_reason,verified_by,verified_at,created_at,profiles!transactions_user_id_fkey(full_name,email),plans(name,storage_limit_bytes)')
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })),
      supabase.from('plans')
        .select('id,name,storage_limit_bytes,price_idr,billing_period,is_active')
        .order('price_idr', { ascending: true }),
    ])
    if (plansResult.error) throw plansResult.error
    return {
      users: usersResult,
      transactions: transactionsResult.map(normalizeTransaction),
      plans: plansResult.data || [],
    }
  }, [supabase])

  useEffect(() => {
    let active = true
    fetchData()
      .then((data) => {
        if (!active) return
        setError('')
        setUsers(data.users)
        setTransactions(data.transactions)
        setPlans(data.plans)
        setDataReady(true)
      })
      .catch((loadError) => {
        console.error('Could not load Admin dashboard data:', loadError)
        if (active) setError(loadError.message || 'Admin dashboard data could not be loaded.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [fetchData])

  async function refreshData() {
    setRefreshing(true)
    setError('')
    try {
      const data = await fetchData()
      setUsers(data.users)
      setTransactions(data.transactions)
      setPlans(data.plans)
      setDataReady(true)
    } catch (loadError) {
      console.error('Could not refresh Admin dashboard data:', loadError)
      setError(loadError.message || 'Admin dashboard data could not be refreshed.')
    } finally {
      setRefreshing(false)
    }
  }

  const pendingTransactions = useMemo(
    () => transactions.filter((transaction) => transaction.status === 'pending'),
    [transactions],
  )

  const approvedTransactions = useMemo(
    () => transactions.filter((transaction) => transaction.status === 'approved'),
    [transactions],
  )

  const totalRevenue = useMemo(
    () => approvedTransactions.reduce((sum, transaction) => sum + transaction.amount, 0),
    [approvedTransactions],
  )

  const freeUsers = users.filter((user) => getSubscriptionStatus(user) === 'Free').length
  const premiumUsers = users.filter((user) => getSubscriptionStatus(user) === 'Active').length

  const filteredUsers = useMemo(() => {
    const search = userSearch.trim().toLowerCase()
    return users.filter((user) => {
      const matchesSearch = !search || `${user.full_name} ${user.email}`.toLowerCase().includes(search)
      const matchesPlan = userPlanFilter === 'all' || user.active_plan === userPlanFilter
      return matchesSearch && matchesPlan
    })
  }, [users, userSearch, userPlanFilter])

  const filteredTransactions = useMemo(() => {
    const search = transactionSearch.trim().toLowerCase()
    const start = transactionStart ? new Date(`${transactionStart}T00:00:00`) : null
    const end = transactionEnd ? new Date(`${transactionEnd}T23:59:59.999`) : null
    return transactions.filter((transaction) => {
      const created = new Date(transaction.created_at)
      const matchesSearch = !search
        || `${transaction.id} ${transaction.user_name} ${transaction.user_email}`.toLowerCase().includes(search)
      const matchesStatus = transactionStatus === 'all' || transaction.status === transactionStatus
      const matchesStart = !start || created >= start
      const matchesEnd = !end || created <= end
      return matchesSearch && matchesStatus && matchesStart && matchesEnd
    })
  }, [transactions, transactionSearch, transactionStatus, transactionStart, transactionEnd])

  const report = useMemo(
    () => buildFinancialReport(transactions, plans, reportStart, reportEnd),
    [transactions, plans, reportStart, reportEnd],
  )
  const { transactions: reportTransactions, approved: reportApproved, revenue: reportRevenue, revenueByPlan, topPlan, chartRows } = report
  const maxMonthlyRevenue = Math.max(1, ...chartRows.map(([, revenue]) => revenue))

  async function verifyPayment(transaction, decision) {
    let rejectionReason = null
    if (decision === 'rejected') {
      rejectionReason = window.prompt('Enter a reason the user can understand (required, max 500 characters):')?.trim()
      if (!rejectionReason) return
      if (rejectionReason.length > 500) {
        setError('Rejection reasons must be 500 characters or fewer.')
        return
      }
    }

    const action = decision === 'approved' ? 'approve' : 'reject'
    const prompt = decision === 'approved'
      ? `Approve ${transaction.plan_name} for ${transaction.user_email}? Verify Lynk.id reference "${transaction.payment_reference || 'no reference'}" in the Lynk.id dashboard first. The plan and quota will be activated immediately.`
      : `Reject this payment for ${transaction.user_email} with the reason:\n\n${rejectionReason}`
    if (!window.confirm(prompt)) return

    setBusyTransactionId(transaction.id)
    setError('')
    setNotice('')
    try {
      const { error: rpcError } = await supabase.rpc('documind_verify_transaction', {
        p_transaction_id: transaction.id,
        p_decision: decision,
        p_rejection_reason: rejectionReason,
      })
      if (rpcError) throw rpcError
      setNotice(`Payment ${action}d successfully.`)
      if (detailTransaction?.id === transaction.id) setDetailTransaction(null)
      await refreshData()
    } catch (verificationError) {
      console.error(`Could not ${action} payment:`, verificationError)
      setError(verificationError.message || `The payment could not be ${action}d.`)
    } finally {
      setBusyTransactionId(null)
    }
  }

  async function viewProof(transaction) {
    if (!transaction.payment_proof) {
      setError('No payment proof has been uploaded for this transaction.')
      return
    }
    setError('')
    setProofModal({ loading: true, transactionId: transaction.id })
    try {
      const { data, error: signedUrlError } = await supabase.storage
        .from('payment-proofs')
        .createSignedUrl(transaction.payment_proof, 300)
      if (signedUrlError) throw signedUrlError
      setProofModal({ url: data.signedUrl, transactionId: transaction.id })
    } catch (proofError) {
      console.error('Could not open the payment proof:', proofError)
      setProofModal(null)
      setError(proofError.message || 'The payment proof could not be opened.')
    }
  }

  const currentSection = SECTIONS.find((item) => item.id === section)

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <span className="admin-brand-mark">D</span>
        <span>docu<strong>mind</strong></span>
      </div>
      <div className="admin-identity">
        <span className="admin-avatar">{(profile.full_name || 'D').trim().charAt(0).toUpperCase()}</span>
        <span><strong>{profile.full_name || 'DocuMind Admin'}</strong><small>{email || profile.email}</small><em>Administrator</em></span>
      </div>
      <span className="admin-nav-label">ADMINISTRATION</span>
      <nav className="admin-nav" aria-label="Admin navigation">
        {SECTIONS.map((item) => <button
          key={item.id}
          type="button"
          className={section === item.id ? 'active' : ''}
          onClick={() => setSection(item.id)}
        >
          <span aria-hidden="true">{item.icon}</span>{item.label}
          {item.id === 'verification' && pendingTransactions.length > 0 && <b>{pendingTransactions.length}</b>}
        </button>)}
      </nav>
      <button className="admin-logout" type="button" onClick={onLogout}><span aria-hidden="true">↪</span>Log out</button>
    </aside>

    <main className="admin-main">
      <header className="admin-topbar">
        <div><span>DocuMind / Admin</span><h1>{currentSection?.label || 'Dashboard'}</h1></div>
        <button type="button" className="admin-refresh" onClick={refreshData} disabled={refreshing}>
          <span aria-hidden="true">↻</span>{refreshing ? 'Refreshing…' : 'Refresh data'}
        </button>
      </header>

      <div className="admin-content">
        {error && <div className="admin-alert alert-error" role="alert">{error}<button type="button" onClick={() => setError('')} aria-label="Dismiss error">×</button></div>}
        {notice && <div className="admin-alert alert-success" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}
        {loading
          ? <div className="admin-loading" role="status">Loading verified Supabase data…</div>
          : !dataReady
            ? <div className="admin-loading" role="status">Admin data is unavailable. Check the Supabase setup and refresh.</div>
          : <>
            {section === 'dashboard' && <section>
              <div className="admin-welcome"><div><p>OVERVIEW</p><h2>Welcome back, {profile.full_name || 'Admin'}</h2><span>Live account and payment data from Supabase.</span></div><span className="live-indicator"><i /> Live database</span></div>
              <div className="admin-metrics">
                <MetricCard label="Registered users" value={users.length.toLocaleString()} detail="All registered profiles" />
                <MetricCard label="Free users" value={freeUsers.toLocaleString()} detail="Current Free plan" tone="purple" />
                <MetricCard label="Premium users" value={premiumUsers.toLocaleString()} detail="Unexpired subscriptions" tone="green" />
                <MetricCard label="Pending verification" value={pendingTransactions.length.toLocaleString()} detail="Awaiting review" tone="orange" />
                <MetricCard label="Approved transactions" value={approvedTransactions.length.toLocaleString()} detail="Verified payments" tone="blue" />
                <MetricCard label="Total revenue" value={formatCurrency(totalRevenue)} detail="Approved transactions only" tone="navy" />
              </div>
              <section className="admin-panel">
                <div className="admin-panel-heading"><div><h2>Payments awaiting review</h2><p>Verify the Lynk.id email/reference in Lynk.id before approving; review any optional proof image.</p></div><button type="button" onClick={() => setSection('verification')}>View all</button></div>
                <TransactionTable transactions={pendingTransactions.slice(0, 5)} columns="review" onViewProof={viewProof} onVerify={verifyPayment} busyTransactionId={busyTransactionId} onDetails={setDetailTransaction} />
              </section>
            </section>}

            {section === 'verification' && <section className="admin-panel">
              <div className="admin-panel-heading"><div><h2>Payment verification</h2><p>Confirm the Lynk.id payment reference in Lynk.id before approval. Approval activates the selected subscription and storage quota.</p></div><span className="admin-count">{pendingTransactions.length} pending</span></div>
              <TransactionTable transactions={pendingTransactions} columns="review" onViewProof={viewProof} onVerify={verifyPayment} busyTransactionId={busyTransactionId} onDetails={setDetailTransaction} />
            </section>}

            {section === 'users' && <section className="admin-panel">
              <div className="admin-panel-heading"><div><h2>User management</h2><p>Registered accounts and their current storage plans.</p></div><span className="admin-count">{filteredUsers.length} users</span></div>
              <div className="admin-filters">
                <input type="search" aria-label="Search users" placeholder="Search name or email…" value={userSearch} onChange={(event) => setUserSearch(event.target.value)} />
                <select aria-label="Filter users by plan" value={userPlanFilter} onChange={(event) => setUserPlanFilter(event.target.value)}>
                  <option value="all">All plans</option>
                  {plans.map((plan) => <option value={plan.id} key={plan.id}>{plan.name}</option>)}
                </select>
              </div>
              <div className="admin-table-wrap"><table className="admin-table">
                <thead><tr><th>User</th><th>Registered</th><th>Plan</th><th>Storage quota</th><th>Account status</th></tr></thead>
                <tbody>{filteredUsers.length ? filteredUsers.map((user) => <tr key={user.id}>
                  <td><strong>{user.full_name || 'Unnamed user'}</strong><small>{user.email || '—'}</small></td>
                  <td>{formatDate(user.created_at)}</td>
                  <td>{user.plan_name || user.active_plan}</td>
                  <td>{formatBytes(user.storage_limit_bytes)}</td>
                  <td><span className={getStatusClass(user.account_status)}>{user.account_status || 'unknown'}</span></td>
                </tr>) : <EmptyTable columns={5}>No users match these filters.</EmptyTable>}</tbody>
              </table></div>
            </section>}

            {section === 'subscriptions' && <section className="admin-panel">
              <div className="admin-panel-heading"><div><h2>Subscription management</h2><p>Active plans expire one month after payment approval. Expired accounts return to Free.</p></div><span className="admin-count">{users.filter((user) => user.active_plan !== 'free').length} paid plans</span></div>
              <div className="admin-plan-cards">{plans.map((plan) => <article key={plan.id}><span>{plan.name}</span><strong>{formatBytes(plan.storage_limit_bytes)}</strong><small>{formatCurrency(plan.price_idr)}{plan.billing_period ? ' / month' : ''}</small></article>)}</div>
              <div className="admin-table-wrap"><table className="admin-table">
                <thead><tr><th>User</th><th>Plan</th><th>Subscription status</th><th>Started</th><th>Expires</th></tr></thead>
                <tbody>{users.filter((user) => user.active_plan !== 'free').length
                  ? users.filter((user) => user.active_plan !== 'free').map((user) => <tr key={user.id}>
                    <td><strong>{user.full_name || 'Unnamed user'}</strong><small>{user.email || '—'}</small></td>
                    <td>{user.plan_name || user.active_plan}</td>
                    <td><span className={getStatusClass(getSubscriptionStatus(user))}>{getSubscriptionStatus(user)}</span></td>
                    <td>{formatDate(user.subscription_started_at)}</td>
                    <td>{formatDate(user.subscription_expires_at)}</td>
                  </tr>)
                  : <EmptyTable columns={5}>No paid subscriptions found.</EmptyTable>}</tbody>
              </table></div>
            </section>}

            {section === 'transactions' && <section className="admin-panel">
              <div className="admin-panel-heading"><div><h2>Transaction history</h2><p>Search and filter every payment submission.</p></div><span className="admin-count">{filteredTransactions.length} transactions</span></div>
              <div className="admin-filters">
                <input type="search" aria-label="Search transactions" placeholder="Search user or transaction ID…" value={transactionSearch} onChange={(event) => setTransactionSearch(event.target.value)} />
                <select aria-label="Filter by payment status" value={transactionStatus} onChange={(event) => setTransactionStatus(event.target.value)}>
                  {STATUS_FILTERS.map((status) => <option value={status} key={status}>{status === 'all' ? 'All statuses' : status.toUpperCase()}</option>)}
                </select>
                <label>From <input type="date" value={transactionStart} onChange={(event) => setTransactionStart(event.target.value)} /></label>
                <label>To <input type="date" value={transactionEnd} onChange={(event) => setTransactionEnd(event.target.value)} /></label>
              </div>
              <TransactionTable transactions={filteredTransactions} columns="history" onDetails={setDetailTransaction} onViewProof={viewProof} />
            </section>}

            {section === 'reports' && <section>
              <div className="admin-panel report-filter-panel">
                <div className="admin-panel-heading"><div><h2>Financial reports</h2><p>Revenue includes approved transactions only.</p></div></div>
                <div className="admin-filters report-filters">
                  <label>From <input type="date" value={reportStart} onChange={(event) => setReportStart(event.target.value)} /></label>
                  <label>To <input type="date" value={reportEnd} onChange={(event) => setReportEnd(event.target.value)} /></label>
                </div>
              </div>
              <div className="admin-report-metrics">
                <MetricCard label="Approved revenue" value={formatCurrency(reportRevenue)} detail="Approved only" tone="navy" />
                <MetricCard label="Approved transactions" value={reportApproved.length.toLocaleString()} tone="green" />
                <MetricCard label="Pending transactions" value={reportTransactions.filter((transaction) => transaction.status === 'pending').length.toLocaleString()} tone="orange" />
                <MetricCard label="Rejected transactions" value={reportTransactions.filter((transaction) => transaction.status === 'rejected').length.toLocaleString()} tone="purple" />
              </div>
              <div className="admin-report-grid">
                <section className="admin-panel">
                  <div className="admin-panel-heading"><div><h2>Monthly revenue</h2><p>Based on approved payments.</p></div></div>
                  {chartRows.length
                    ? <div className="revenue-chart">{chartRows.map(([month, revenue]) => <div className="revenue-bar-row" key={month}><span>{new Intl.DateTimeFormat('en', { month: 'short', year: '2-digit' }).format(new Date(`${month}-01T00:00:00`))}</span><div><i style={{ width: `${Math.max(3, revenue / maxMonthlyRevenue * 100)}%` }} /></div><strong>{formatCurrency(revenue)}</strong></div>)}</div>
                    : <p className="admin-empty-message">No approved revenue in this date range.</p>}
                </section>
                <section className="admin-panel">
                  <div className="admin-panel-heading"><div><h2>Plan performance</h2><p>Approved payments in the selected range.</p></div></div>
                  <p className="top-plan-label">Most purchased Premium plan</p>
                  <strong className="top-plan-value">{topPlan?.count ? topPlan.name : 'No approved purchases'}</strong>
                  <div className="plan-revenue-list">{revenueByPlan.map((plan) => <div key={plan.id}><span>{plan.name}<small>{plan.count} approved</small></span><strong>{formatCurrency(plan.revenue)}</strong></div>)}</div>
                </section>
              </div>
            </section>}
          </>}
      </div>
    </main>

    {detailTransaction && <div className="admin-modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setDetailTransaction(null) }}>
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="transaction-detail-title">
        <div className="admin-modal-heading"><div><p>TRANSACTION DETAILS</p><h2 id="transaction-detail-title">{detailTransaction.id}</h2></div><button type="button" onClick={() => setDetailTransaction(null)} aria-label="Close details">×</button></div>
        <dl className="admin-detail-list">
          <div><dt>User</dt><dd>{detailTransaction.user_name} · {detailTransaction.user_email}</dd></div>
          <div><dt>Plan</dt><dd>{detailTransaction.plan_name}</dd></div>
          <div><dt>Amount</dt><dd>{formatCurrency(detailTransaction.amount)}</dd></div>
          <div><dt>Lynk.id buyer email</dt><dd>{detailTransaction.payment_email || '—'}</dd></div>
          <div><dt>Lynk.id payment reference</dt><dd>{detailTransaction.payment_reference || '—'}</dd></div>
          <div><dt>Transaction date</dt><dd>{formatDate(detailTransaction.created_at)}</dd></div>
          <div><dt>Proof submitted</dt><dd>{formatDate(detailTransaction.payment_proof_uploaded_at)}</dd></div>
          <div><dt>Status</dt><dd><span className={getStatusClass(detailTransaction.status)}>{detailTransaction.status}</span></dd></div>
          {detailTransaction.rejection_reason && <div><dt>Rejection reason</dt><dd>{detailTransaction.rejection_reason}</dd></div>}
        </dl>
        <div className="admin-modal-actions">
          {detailTransaction.payment_proof && <button className="admin-secondary-button" type="button" onClick={() => viewProof(detailTransaction)}>View payment proof</button>}
          {detailTransaction.status === 'pending' && <><button className="admin-reject-button" type="button" disabled={busyTransactionId === detailTransaction.id} onClick={() => verifyPayment(detailTransaction, 'rejected')}>Reject</button><button className="admin-primary-button" type="button" disabled={busyTransactionId === detailTransaction.id || (!detailTransaction.payment_proof && !detailTransaction.payment_reference)} onClick={() => verifyPayment(detailTransaction, 'approved')}>Approve payment</button></>}
        </div>
      </section>
    </div>}

    {proofModal && <div className="admin-modal-backdrop proof-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setProofModal(null) }}>
      <section className="admin-proof-modal" role="dialog" aria-modal="true" aria-label="Payment proof">
        <button type="button" className="proof-close" onClick={() => setProofModal(null)} aria-label="Close proof">×</button>
        {proofModal.loading ? <p>Loading private payment proof…</p> : <img src={proofModal.url} alt="Uploaded payment proof" />}
      </section>
    </div>}
  </div>
}

function TransactionTable({ transactions, columns, onViewProof, onVerify, busyTransactionId, onDetails }) {
  const review = columns === 'review'
  const count = 7
  return <div className="admin-table-wrap"><table className="admin-table">
    <thead><tr>
      <th>Transaction</th><th>User</th><th>Plan</th><th>Amount</th><th>Date</th><th>Status</th>{review ? <th>Review</th> : <th>Details</th>}
    </tr></thead>
    <tbody>{transactions.length ? transactions.map((transaction) => <tr key={transaction.id}>
      <td><strong className="admin-transaction-id">{transaction.id.slice(0, 8).toUpperCase()}</strong></td>
      <td><strong>{transaction.user_name}</strong><small>{transaction.user_email}</small></td>
      <td>{transaction.plan_name}</td>
      <td>{formatCurrency(transaction.amount)}</td>
      <td>{formatDate(review ? transaction.payment_proof_uploaded_at || transaction.created_at : transaction.created_at)}</td>
      <td><span className={getStatusClass(transaction.status)}>{transaction.status}</span></td>
      {review
        ? <td><div className="admin-row-actions">
          <button type="button" className="admin-secondary-button" onClick={() => onDetails(transaction)}>Details</button>
          <button type="button" className="admin-secondary-button" onClick={() => onViewProof(transaction)} disabled={!transaction.payment_proof}>Proof</button>
          <button type="button" className="admin-primary-button" onClick={() => onVerify(transaction, 'approved')} disabled={busyTransactionId === transaction.id || (!transaction.payment_proof && !transaction.payment_reference)}>Approve</button>
          <button type="button" className="admin-reject-button" onClick={() => onVerify(transaction, 'rejected')} disabled={busyTransactionId === transaction.id}>Reject</button>
        </div></td>
        : <td><div className="admin-row-actions"><button type="button" className="admin-secondary-button" onClick={() => onDetails(transaction)}>Details</button>{transaction.payment_proof && <button type="button" className="admin-secondary-button" onClick={() => onViewProof(transaction)}>Proof</button>}</div></td>}
    </tr>) : <EmptyTable columns={count}>{review ? 'No pending payment submissions.' : 'No transactions match these filters.'}</EmptyTable>}</tbody>
  </table></div>
}

function formatBytes(bytes) {
  const value = Number(bytes)
  if (!Number.isFinite(value) || value <= 0) return '—'
  const gb = value / (1024 ** 3)
  return `${Number.isInteger(gb) ? gb : gb.toFixed(1)} GB`
}
