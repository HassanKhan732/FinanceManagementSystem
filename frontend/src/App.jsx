import { useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Search,
  Settings,
  Target,
  WalletCards,
} from 'lucide-react'
import { findUser, registerUser } from './authStorage'
import './App.css'

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'about', label: 'About Us', icon: Settings },
]

function money(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(value)
}

function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ fullName: '', username: '', password: '' })
  const [message, setMessage] = useState('')

  function submit(event) {
    event.preventDefault()
    setMessage('')
    const username = form.username.trim()
    const password = form.password

    if (mode === 'register') {
      const result = registerUser({
        fullName: form.fullName,
        username,
        password,
      })
      if (!result.success) {
        setMessage(result.message)
        return
      }
      onLogin(result.user)
      return
    }

    const user = findUser(username, password)
    if (!user) {
      setMessage('Incorrect username or password.')
      return
    }
    onLogin(user)
  }

  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <div className="brand auth-brand">
          <div className="brand-mark"><WalletCards size={21} /></div>
          <span>Finora</span>
        </div>
        <div className="auth-quote">
          <p>Take control of your money.</p>
          <h1>Build habits.<br />Create freedom.</h1>
        </div>
        <div className="auth-decoration" />
      </section>

      <section className="auth-form-panel">
        <form className="auth-form" onSubmit={submit}>
          <div className="auth-mobile-brand">
            <div className="brand-mark"><WalletCards size={21} /></div>
            <span>Finora</span>
          </div>
          <p className="eyebrow">{mode === 'login' ? 'Welcome back' : 'Start today'}</p>
          <h2>{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</h2>
          <p className="auth-subtitle">
            {mode === 'login'
              ? 'Enter your details to access your finance dashboard.'
              : 'Set up your personal finance account in seconds.'}
          </p>

          {mode === 'register' && (
            <label>Full name
              <input value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} placeholder="Hassan Ali" />
            </label>
          )}
          <label>Username
            <input value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} placeholder="hassan" />
          </label>
          <label>Password
            <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="At least 4 characters" />
          </label>

          {message && <div className="auth-message">{message}</div>}
          <button className="auth-submit" type="submit">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </button>

          <button
            type="button"
            className="auth-switch"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login')
              setMessage('')
            }}
          >
            {mode === 'login' ? 'New to Finora? Create an account' : 'Already have an account? Sign in'}
          </button>
        </form>
      </section>
    </main>
  )
}

function App() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('finora_session')) || null
    } catch {
      return null
    }
  })
  const [activePage, setActivePage] = useState('overview')
  const storageKey = session ? `finora_finance_${session.username}` : 'finora_finance_guest'
  const [finance, setFinance] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || { monthlyIncome: 0, monthlyBudget: 0, transactions: [] }
    } catch {
      return { monthlyIncome: 0, monthlyBudget: 0, transactions: [] }
    }
  })
  const [setupForm, setSetupForm] = useState({ monthlyIncome: '', monthlyBudget: '' })
  const [setupError, setSetupError] = useState('')
  const transactions = finance.transactions
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', amount: '', type: 'expense', category: 'Food' })

  const totals = useMemo(() => {
    const baseIncome = Number(finance.monthlyIncome) || 0
    const income = baseIncome + transactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
    const expenses = transactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + Math.abs(item.amount), 0)
    return { income, expenses, balance: income - expenses }
  }, [transactions])

  function addTransaction(event) {
    event.preventDefault()
    const amount = Number(form.amount)
    if (!form.name.trim() || amount <= 0) return

    const nextFinance = {
      ...finance,
      transactions: [{
        id: Date.now(),
        name: form.name.trim(),
        category: form.type === 'income' ? 'Income' : form.category,
        date: 'Today',
        amount: form.type === 'income' ? amount : -amount,
        type: form.type,
      }, ...finance.transactions],
    }
    setFinance(nextFinance)
    localStorage.setItem(storageKey, JSON.stringify(nextFinance))
    setForm({ name: '', amount: '', type: 'expense', category: 'Food' })
    setShowForm(false)
  }

  function saveSetup(event) {
    event.preventDefault()
    const monthlyIncome = Number(setupForm.monthlyIncome)
    const monthlyBudget = Number(setupForm.monthlyBudget)
    if (monthlyIncome <= 0 || monthlyBudget <= 0) {
      setSetupError('Enter a valid monthly income and budget greater than zero.')
      return
    }
    const nextFinance = { monthlyIncome, monthlyBudget, transactions: [] }
    setFinance(nextFinance)
    localStorage.setItem(storageKey, JSON.stringify(nextFinance))
    setSetupError('')
  }

  function handleLogin(user) {
    setSession(user)
    localStorage.setItem('finora_session', JSON.stringify(user))
    try {
      setFinance(JSON.parse(localStorage.getItem(`finora_finance_${user.username}`)) || { monthlyIncome: 0, monthlyBudget: 0, transactions: [] })
    } catch {
      setFinance({ monthlyIncome: 0, monthlyBudget: 0, transactions: [] })
    }
  }

  function handleLogout() {
    setSession(null)
    localStorage.removeItem('finora_session')
  }

  if (!session) {
    return <AuthScreen onLogin={handleLogin} />
  }

  const displayName = session.fullName || session.username

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><WalletCards size={21} /></div>
          <span>Finora</span>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                key={item.id}
                onClick={() => setActivePage(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="profile">
            <div className="avatar">{displayName.charAt(0).toUpperCase()}</div>
            <div>
              <strong>{displayName}</strong>
              <small>Personal account</small>
            </div>
            <button className="logout-button" onClick={handleLogout} aria-label="Logout"><LogOut size={18} /></button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Sunday, December 14</p>
            <h1>{activePage === 'overview' ? `Good morning, ${displayName}` : navItems.find((item) => item.id === activePage)?.label}</h1>
          </div>
          <div className="header-actions">
            <label className="search-box">
              <Search size={17} />
              <input aria-label="Search" placeholder="Search" />
            </label>
            <button className="icon-button" aria-label="Notifications"><Bell size={19} /></button>
            {activePage === 'overview' && finance.monthlyIncome > 0 && finance.monthlyBudget > 0 && (
              <button className="add-button" onClick={() => setShowForm(true)}>+ Add transaction</button>
            )}
          </div>
        </header>

        {showForm && (
          <div className="modal-backdrop" onMouseDown={() => setShowForm(false)}>
            <form className="transaction-modal" onSubmit={addTransaction} onMouseDown={(event) => event.stopPropagation()}>
              <div className="modal-heading">
                <div><p className="eyebrow">New record</p><h2>Add transaction</h2></div>
                <button type="button" className="close-button" onClick={() => setShowForm(false)}>×</button>
              </div>
              <label>Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Grocery shopping" /></label>
              <label>Amount<input type="number" min="1" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} placeholder="0" /></label>
              <label>Type
                <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </label>
              {form.type === 'expense' && (
                <label>Category
                  <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                    <option>Food</option><option>Housing</option><option>Transport</option><option>Shopping</option><option>Other</option>
                  </select>
                </label>
              )}
              <button className="save-button" type="submit">Save transaction</button>
            </form>
          </div>
        )}

        {activePage === 'overview' && (!finance.monthlyIncome || !finance.monthlyBudget) && (
          <section className="setup-page">
            <div className="setup-card">
              <div className="setup-icon"><WalletCards size={26} /></div>
              <p className="eyebrow">First-time setup</p>
              <h2>Set up your monthly finances</h2>
              <p>Enter your own details. The dashboard will update from these values and the transactions you add.</p>
              <form onSubmit={saveSetup}>
                <label>Monthly income
                  <input type="number" min="1" value={setupForm.monthlyIncome} onChange={(event) => setSetupForm({ ...setupForm, monthlyIncome: event.target.value })} placeholder="50000" />
                </label>
                <label>Monthly budget
                  <input type="number" min="1" value={setupForm.monthlyBudget} onChange={(event) => setSetupForm({ ...setupForm, monthlyBudget: event.target.value })} placeholder="40000" />
                </label>
                {setupError && <div className="auth-message">{setupError}</div>}
                <button className="save-button" type="submit">Create my dashboard</button>
              </form>
            </div>
          </section>
        )}

        {finance.monthlyIncome > 0 && finance.monthlyBudget > 0 && activePage === 'overview' && (
          <section className="dashboard">
            <div className="stats-grid">
              <article className="stat-card dark">
                <div className="stat-label"><span>Total balance</span><WalletCards size={20} /></div>
                <strong>{money(totals.balance)}</strong>
                <div className="trend"><ArrowUpRight size={15} /> Available <span>after expenses</span></div>
              </article>
              <article className="stat-card">
                <div className="stat-label"><span>Income</span><div className="mini-icon green"><ArrowDownLeft size={18} /></div></div>
                <strong>{money(totals.income)}</strong>
                <div className="muted-trend">This month</div>
              </article>
              <article className="stat-card">
                <div className="stat-label"><span>Expenses</span><div className="mini-icon coral"><ArrowUpRight size={18} /></div></div>
                <strong>{money(totals.expenses)}</strong>
                <div className="muted-trend">This month</div>
              </article>
              <article className="stat-card">
                <div className="stat-label"><span>Savings</span><div className="mini-icon blue"><Target size={18} /></div></div>
                <strong>{money(Math.max(totals.balance, 0))}</strong>
                <div className="muted-trend">Available balance</div>
              </article>
            </div>

            <div className="content-grid">
              <article className="panel spending-panel">
                <div className="panel-heading">
                  <div><p>Cash flow</p><h2>Spending overview</h2></div>
                  <button className="period-button">Monthly <ChevronDown size={15} /></button>
                </div>
                <div className="chart">
                  {totals.expenses > 0 ? (
                    <div className="bar-column dynamic-bar">
                      <div className="bar" style={{ height: `${Math.min(totals.expenses / Math.max(finance.monthlyBudget, 1) * 100, 100)}%` }} />
                      <span>Current month</span>
                    </div>
                  ) : (
                    <div className="empty-chart">No expenses added yet</div>
                  )}
                </div>
              </article>

              <article className="panel budget-panel">
                <div className="panel-heading"><div><p>Monthly limit</p><h2>Budget</h2></div></div>
                <div className="budget-ring" style={{ '--progress': `${Math.min(totals.expenses / finance.monthlyBudget * 100, 100)}%` }}>
                  <div><strong>{Math.round(Math.min(totals.expenses / finance.monthlyBudget * 100, 100))}%</strong><span>used</span></div>
                </div>
                <div className="budget-legend">
                  <div><span className="dot spent" />Spent <strong>{money(totals.expenses)}</strong></div>
                  <div><span className="dot left" />Remaining <strong>{money(Math.max(finance.monthlyBudget - totals.expenses, 0))}</strong></div>
                </div>
              </article>

              <article className="panel transactions-panel">
                <div className="panel-heading">
                  <div><p>Latest activity</p><h2>Recent transactions</h2></div>
                  <span className="muted-trend">All activity</span>
                </div>
                <div className="transaction-list">
                  {transactions.slice(0, 5).map((item) => (
                    <div className="transaction-row" key={item.id}>
                      <div className={`transaction-icon ${item.type}`}>
                        {item.type === 'income' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                      </div>
                      <div className="transaction-name"><strong>{item.name}</strong><span>{item.category}</span></div>
                      <span className="transaction-date">{item.date}</span>
                      <strong className={item.type === 'income' ? 'amount income' : 'amount'}>{item.amount > 0 ? '+' : ''}{money(item.amount)}</strong>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </section>
        )}

        {activePage === 'about' && (
          <section className="panel about-page">
            <div className="setup-icon"><WalletCards size={28} /></div>
            <p className="eyebrow">About Finora</p>
            <h2>Simple personal finance management</h2>
            <p>
                Finora was created by BSCS 1st-year students as our first semester
                final project. It applies what we have learned in programming to
                solve a real-life problem: helping people manage income, expenses,
                and monthly budgets.
            </p>
            <div className="about-grid">
              <article><strong>Private</strong><span>Account data stays in this browser.</span></article>
              <article><strong>Simple</strong><span>All financial tools are available on the overview page.</span></article>
              <article><strong>Flexible</strong><span>Add and review income or expense transactions anytime.</span></article>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
