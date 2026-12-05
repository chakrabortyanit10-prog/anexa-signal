
import './Sidebar.css'

const navigationItems = [
  { label: 'Overview', icon: '◫' },
  { label: 'Internet Monitor', icon: '◎' },
  { label: 'Network Performance', icon: '⌁' },
  { label: 'Network Information', icon: '▤' },
  { label: 'Connection Diagnostics', icon: '⌕' },
  { label: 'Monitoring History', icon: '◷' },
]

function Sidebar({ activePage = 'Overview', onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark">A</div>

        <div className="brand-text">
          <h2>ANEXA</h2>
          <span> SIGNAL</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-navigation">
          {navigationItems.map((item) => (
            <button
              key={item.label}
              className={`sidebar-item ${
                activePage === item.label ? 'active' : ''
              }`}
              type="button"
              onClick={() => onNavigate?.(item.label)}
              aria-current={
                activePage === item.label ? 'page' : undefined
              }
            >
              <span className="sidebar-icon">
                {item.icon}
              </span>

              <span className="sidebar-item-label">
                {item.label}
              </span>
            </button>
          ))}
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-status">
          <span className="status-indicator"></span>
          <span>System Ready</span>
        </div>

        <div className="sidebar-version">
          ANEXA Signal <span>v1.0</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
