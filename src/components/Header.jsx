export default function Header({ visited, wishlist, percent, onToggleSidebar, sidebarOpen, onAdd }) {
  return (
    <header style={{
      position: 'fixed', top: 0, left: 0, right: 0,
      zIndex: 1000, height: 52,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 20px',
      background: 'rgba(255,255,255,0.78)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(0,0,0,0.08)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          style={{
            width: 32, height: 32, borderRadius: 8, border: 'none',
            background: sidebarOpen ? 'rgba(0,0,0,0.05)' : 'transparent',
            cursor: 'pointer',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
            transition: 'background 0.15s ease',
          }}
        >
          <span style={{ display: 'block', width: 14, height: 1.5, background: '#1d1d1f', borderRadius: 2 }} />
          <span style={{ display: 'block', width: 14, height: 1.5, background: '#1d1d1f', borderRadius: 2 }} />
          <span style={{ display: 'block', width: 10, height: 1.5, background: '#1d1d1f', borderRadius: 2, alignSelf: 'flex-start', marginLeft: 2 }} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#1d1d1f" strokeWidth="1.5"/>
            <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke="#1d1d1f" strokeWidth="1.5"/>
          </svg>
          <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.4px', color: '#1d1d1f' }}>
            TravelMap
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <StatChip color="#34c759" count={visited}  label="visited"  />
        <StatChip color="#007aff" count={wishlist} label="to visit" />

        <div style={{
          display: 'flex', alignItems: 'center', gap: 5,
          padding: '4px 10px',
          borderRadius: 999,
          background: 'linear-gradient(135deg, #f0f4ff 0%, #e8f0ff 100%)',
          border: '1px solid rgba(0,100,255,0.1)',
          fontSize: 12, fontWeight: 700,
          color: '#1d1d1f',
          userSelect: 'none',
          letterSpacing: '-0.2px',
        }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.5 }}>
            <circle cx="12" cy="12" r="10" stroke="#1d1d1f" strokeWidth="2"/>
            <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke="#1d1d1f" strokeWidth="2"/>
          </svg>
          {percent}%
          <span style={{ fontWeight: 400, color: '#6e6e73' }}>explored</span>
        </div>

        <button
          onClick={onAdd}
          title="Add destination manually"
          style={{
            marginLeft: 4,
            height: 30, padding: '0 12px',
            borderRadius: 999, border: 'none',
            background: '#1d1d1f', color: '#fff',
            fontSize: 12, fontWeight: 600,
            cursor: 'pointer', fontFamily: 'var(--font)',
            display: 'flex', alignItems: 'center', gap: 5,
            transition: 'opacity 0.15s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
            <line x1="12" y1="5" x2="12" y2="19" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            <line x1="5"  y1="12" x2="19" y2="12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
          Add
        </button>
      </div>
    </header>
  )
}

function StatChip({ color, count, label }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '4px 10px 4px 8px',
      borderRadius: 999,
      background: '#f5f5f7',
      fontSize: 12, fontWeight: 500, color: '#6e6e73',
      userSelect: 'none',
    }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0 }} />
      <span style={{ color: '#1d1d1f', fontWeight: 700 }}>{count}</span>
      <span>{label}</span>
    </div>
  )
}
