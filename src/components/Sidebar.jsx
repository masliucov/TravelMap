import { useState } from 'react'

function flagEmoji(isoA2) {
  if (!isoA2 || isoA2 === '-99' || isoA2 === '-1') return ''
  try {
    return isoA2.toUpperCase().replace(/./g, ch =>
      String.fromCodePoint(ch.charCodeAt(0) + 127397)
    )
  } catch { return '' }
}

export default function Sidebar({ open, visited, wishlist, onSelect, onRemove, onEdit, selectedName }) {
  const [tab,   setTab]   = useState('all')
  const [query, setQuery] = useState('')

  const all      = [...visited, ...wishlist]
  const list     = tab === 'visited' ? visited : tab === 'wishlist' ? wishlist : all
  const filtered = list.filter(d =>
    d.name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <aside style={{
      position: 'fixed',
      top: 52, left: 0, bottom: 0,
      width: 300,
      background: 'rgba(255,255,255,0.78)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderRight: '1px solid rgba(0,0,0,0.08)',
      zIndex: 900,
      display: 'flex',
      flexDirection: 'column',
      transform: open ? 'translateX(0)' : 'translateX(-100%)',
      transition: 'transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
    }}>
      <div style={{ padding: '14px 16px 0' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#f5f5f7', borderRadius: 10, padding: '7px 12px',
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, opacity: 0.35 }}>
            <circle cx="11" cy="11" r="8" stroke="#1d1d1f" strokeWidth="2"/>
            <path d="m21 21-4.35-4.35" stroke="#1d1d1f" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search countries…"
            style={{
              border: 'none', background: 'transparent', outline: 'none',
              fontSize: 13, color: '#1d1d1f', width: '100%', fontFamily: 'var(--font)',
            }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#aeaeb2', padding: 0, lineHeight: 1, fontSize: 16 }}
            >×</button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 2, padding: '10px 16px 0' }}>
        {[
          { id: 'all',      label: `All (${all.length})` },
          { id: 'visited',  label: `Visited (${visited.length})` },
          { id: 'wishlist', label: `Wishlist (${wishlist.length})` },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              flex: 1, padding: '5px 2px', border: 'none',
              borderRadius: 8,
              background: tab === t.id ? '#f5f5f7' : 'transparent',
              color: tab === t.id ? '#1d1d1f' : '#aeaeb2',
              fontSize: 11, fontWeight: tab === t.id ? 600 : 400,
              cursor: 'pointer', fontFamily: 'var(--font)',
              transition: 'all 0.15s ease',
            }}
          >{t.label}</button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 10px 20px' }}>
        {filtered.length === 0 ? (
          <Empty query={query} />
        ) : (
          filtered.map((dest, i) => (
            <DestCard
              key={dest.id}
              dest={dest}
              selected={dest.name === selectedName}
              onClick={() => onSelect(dest)}
              onEdit={() => onEdit(dest)}
              onRemove={() => onRemove(dest.id)}
            />
          ))
        )}
      </div>
    </aside>
  )
}

function DestCard({ dest, selected, onClick, onEdit, onRemove }) {
  const [hover, setHover] = useState(false)
  const isVisited = dest.status === 'visited'
  const flag = flagEmoji(dest.isoA2)

  return (
    <div
      className="animate-fade-up"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onClick}
      style={{
        position: 'relative',
        borderRadius: 12,
        padding: '10px 12px',
        marginBottom: 4,
        cursor: 'pointer',
        background: selected ? '#f5f5f7' : hover ? 'rgba(0,0,0,0.03)' : 'transparent',
        transition: 'background 0.15s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {flag ? (
          <span style={{ fontSize: 22, lineHeight: 1, flexShrink: 0 }}>{flag}</span>
        ) : (
          <div style={{
            width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
            background: isVisited ? 'rgba(52,199,89,0.15)' : 'rgba(0,122,255,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: isVisited ? '#34c759' : '#007aff' }} />
          </div>
        )}

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1d1d1f', letterSpacing: '-0.2px' }}>
              {dest.name}
            </span>
            {dest.date && (
              <span style={{ fontSize: 11, color: '#aeaeb2', marginLeft: 6, flexShrink: 0 }}>
                {dest.date}
              </span>
            )}
          </div>
          <span style={{
            fontSize: 11, fontWeight: 500,
            color: isVisited ? '#1a8f3c' : '#005bcc',
          }}>
            {isVisited ? 'Visited' : 'Wishlist'}
          </span>
        </div>
      </div>

      {hover && (
        <div
          style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: 2 }}
          onClick={e => e.stopPropagation()}
        >
          <IconBtn onClick={onEdit} title="Edit">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </IconBtn>
          <IconBtn onClick={onRemove} title="Remove" danger>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
              <polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path d="M19 6l-1 14H6L5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </IconBtn>
        </div>
      )}
    </div>
  )
}

function IconBtn({ onClick, title, danger, children }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        width: 26, height: 26, borderRadius: 7,
        border: 'none',
        background: hover ? (danger ? 'rgba(255,59,48,0.1)' : '#f5f5f7') : 'transparent',
        color: hover && danger ? '#ff3b30' : '#6e6e73',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.15s ease',
      }}
    >
      {children}
    </button>
  )
}

function Empty({ query }) {
  return (
    <div style={{ textAlign: 'center', padding: '40px 20px', color: '#aeaeb2' }}>
      <div style={{ fontSize: 32, marginBottom: 10 }}>🌍</div>
      <p style={{ fontSize: 13, fontWeight: 500 }}>
        {query ? `No results for "${query}"` : 'No destinations yet'}
      </p>
      <p style={{ fontSize: 12, marginTop: 4 }}>
        {query ? 'Try a different search' : 'Click a country on the globe'}
      </p>
    </div>
  )
}
