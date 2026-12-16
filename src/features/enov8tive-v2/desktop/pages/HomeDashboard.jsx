import './HomeDashboard.css'

const NAV_ITEMS = [
  { label: 'Overview', icon: 'overview', active: true },
  { label: 'Patients', icon: 'patients' },
  { label: 'Households', icon: 'households' },
  { label: 'Surveys', icon: 'surveys' },
  { label: 'Analytics', icon: 'analytics' },
]

const METRICS = [
  { label: 'Households', icon: 'households' },
  { label: 'Community members', icon: 'patients' },
  { label: 'Surveys in progress', icon: 'surveys' },
  { label: 'Health services', icon: 'analytics' },
]

function DashboardIcon({ name }) {
  const paths = {
    overview: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
    patients: <><circle cx="9" cy="8" r="3.25" /><path d="M3.5 20v-1.25a5.5 5.5 0 0 1 11 0V20M16 5.2a3.25 3.25 0 0 1 0 6.1m1.25 2.2a4.75 4.75 0 0 1 3.25 4.5V20" /></>,
    households: <><path d="m3 10 9-7 9 7v10.5a.5.5 0 0 1-.5.5h-17a.5.5 0 0 1-.5-.5V10Z" /><path d="M9 21v-7h6v7" /></>,
    surveys: <><rect x="5" y="3.5" width="14" height="17" rx="2" /><path d="M9 3.5v-1h6v1M8.5 9h7M8.5 13h7M8.5 17h4" /></>,
    analytics: <><path d="M4 19.5h16M6.5 16V10m5 6V5m5 11v-4" /><path d="m5 7 5-3 5 4 4-3" /></>,
    calendar: <><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M7.5 3v4M16.5 3v4M3.5 10h17" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4" /></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6" /></>,
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

export default function HomeDashboard() {
  return (
    <div className="ev2-desktop">
      <aside className="ev2-desktop__sidebar">
        <div className="ev2-desktop__brand">
          <span className="ev2-desktop__brand-mark">e</span>
          <span>enov8tive <strong>CI</strong></span>
        </div>

        <p className="ev2-desktop__nav-label">WORKSPACE</p>
        <nav className="ev2-desktop__nav" aria-label="Desktop navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              className={`ev2-desktop__nav-item${item.active ? ' ev2-desktop__nav-item--active' : ''}`}
              aria-current={item.active ? 'page' : undefined}
              disabled={!item.active}
            >
              <DashboardIcon name={item.icon} />
              <span>{item.label}</span>
              {!item.active && <span className="ev2-desktop__nav-soon">Soon</span>}
            </button>
          ))}
        </nav>

        <div className="ev2-desktop__sidebar-footer">
          <div className="ev2-desktop__avatar">DD</div>
          <div className="ev2-desktop__user-copy">
            <strong>David Dalisay</strong>
            <span>Community health worker</span>
          </div>
          <span className="ev2-desktop__user-menu" aria-hidden="true">···</span>
        </div>
      </aside>

      <div className="ev2-desktop__workspace">
        <header className="ev2-desktop__topbar">
          <div className="ev2-desktop__breadcrumb">
            <span>Workspace</span>
            <span aria-hidden="true">/</span>
            <strong>Overview</strong>
          </div>
          <div className="ev2-desktop__topbar-actions">
            <div className="ev2-desktop__search">
              <DashboardIcon name="search" />
              <span>Search dashboard</span>
              <kbd>⌘ K</kbd>
            </div>
            <button className="ev2-desktop__icon-button" type="button" aria-label="Notifications">
              <DashboardIcon name="bell" />
              <i />
            </button>
          </div>
        </header>

        <main className="ev2-desktop__main">
          <section className="ev2-desktop__welcome">
            <div>
              <p className="ev2-desktop__eyebrow">COMMUNITY INTELLIGENCE</p>
              <h1>Welcome back, David</h1>
              <p className="ev2-desktop__subtitle">Here’s your community at a glance.</p>
            </div>
            <button className="ev2-desktop__date-button" type="button">
              <DashboardIcon name="calendar" />
              <span>Today</span>
            </button>
          </section>

          <div className="ev2-desktop__preview-note">
            <span className="ev2-desktop__preview-dot" />
            Dashboard preview · Live community data is not connected yet.
          </div>

          <section className="ev2-desktop__metrics" aria-label="Community overview">
            {METRICS.map((metric) => (
              <article className="ev2-desktop__metric" key={metric.label}>
                <div className="ev2-desktop__metric-top">
                  <span>{metric.label}</span>
                  <span className="ev2-desktop__metric-icon"><DashboardIcon name={metric.icon} /></span>
                </div>
                <strong className="ev2-desktop__metric-value">—</strong>
                <span className="ev2-desktop__metric-caption">Waiting for dashboard data</span>
              </article>
            ))}
          </section>

          <section className="ev2-desktop__content-grid">
            <article className="ev2-desktop__panel ev2-desktop__activity">
              <div className="ev2-desktop__panel-heading">
                <div>
                  <h2>Community activity</h2>
                  <p>Updates from your barangay</p>
                </div>
                <span className="ev2-desktop__period">Last 7 days</span>
              </div>
              <div className="ev2-desktop__empty-chart">
                <span className="ev2-desktop__chart-icon"><DashboardIcon name="analytics" /></span>
                <strong>Your activity overview will appear here</strong>
                <span>Connect community data to see trends and recent progress.</span>
              </div>
            </article>

            <article className="ev2-desktop__panel ev2-desktop__quick-actions">
              <div className="ev2-desktop__panel-heading">
                <div>
                  <h2>Quick actions</h2>
                  <p>Common tasks</p>
                </div>
              </div>
              <div className="ev2-desktop__action-list">
                {['Add a household', 'Register a patient', 'Start a survey'].map((action) => (
                  <div className="ev2-desktop__action" key={action}>
                    <span>{action}</span>
                    <DashboardIcon name="arrow" />
                  </div>
                ))}
              </div>
              <p className="ev2-desktop__action-note">Actions will be available as desktop modules are added.</p>
            </article>
          </section>
        </main>
      </div>
    </div>
  )
}
