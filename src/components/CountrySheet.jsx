import { useState } from 'react'

function flagEmoji(isoA2) {
  if (!isoA2 || isoA2 === '-99' || isoA2 === '-1') return ''
  try {
    return isoA2.toUpperCase().replace(/./g, ch =>
      String.fromCodePoint(ch.charCodeAt(0) + 127397)
    )
  } catch { return '' }
}

export default function CountrySheet({ country, dest, onAddVisited, onAddWishlist, onRemove, onClose }) {
  const [confirmRemove, setConfirmRemove] = useState(false)

  if (!country) return null

  const flag      = flagEmoji(country.isoA2)
  const isTracked = !!dest
  const isVisited = dest?.status === 'visited'
  const color     = isVisited ? '#34c759' : '#007aff'

  return (
    <>
      {/* Invisible backdrop to close on outside click */}
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, zIndex: 700 }} />

      <div
        className="animate-fade-up"
        style={{
          position: 'absolute',
          bottom: 28,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 800,
          background: 'rgba(255,255,255,0.94)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderRadius: 18,
          boxShadow: '0 8px 40px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)',
          border: '1px solid rgba(255,255,255,0.8)',
          padding: '18px 20px',
          minWidth: 280,
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {flag && <span style={{ fontSize: 26, lineHeight: 1 }}>{flag}</span>}
            <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.4px', color: '#1d1d1f' }}>
              {country.name}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 26, height: 26, borderRadius: 8, border: 'none',
              background: 'rgba(0,0,0,0.05)', cursor: 'pointer',
              color: '#6e6e73', fontSize: 16,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >×</button>
        </div>

        {!isTracked && (
          <div style={{ display: 'flex', gap: 8 }}>
            <ActionBtn color="#34c759" onClick={onAddVisited}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Visited
            </ActionBtn>
            <ActionBtn color="#007aff" onClick={onAddWishlist}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
              </svg>
              Wishlist
            </ActionBtn>
          </div>
        )}

        {isTracked && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '5px 12px',
              borderRadius: 999,
              background: `${color}14`,
              fontSize: 13, fontWeight: 700,
              color,
            }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
              {isVisited ? 'Visited' : 'Wishlist'}
              {dest.date && (
                <span style={{ fontWeight: 400, color: `${color}99`, fontSize: 12 }}>
                  · {dest.date}
                </span>
              )}
            </div>

            <button
              onClick={() => {
                if (confirmRemove) { onRemove(); setConfirmRemove(false) }
                else setConfirmRemove(true)
              }}
              onBlur={() => setConfirmRemove(false)}
              style={{
                border: 'none', background: 'none', cursor: 'pointer',
                fontSize: 12, fontWeight: 500,
                color: confirmRemove ? '#ff3b30' : '#aeaeb2',
                padding: '4px 6px',
                borderRadius: 6,
                fontFamily: 'var(--font)',
                transition: 'color 0.15s',
              }}
            >
              {confirmRemove ? 'Confirm?' : 'Remove'}
            </button>
          </div>
        )}
      </div>
    </>
  )
}

function ActionBtn({ color, onClick, children }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        flex: 1, padding: '10px 8px', borderRadius: 12,
        border: 'none',
        background: hover ? `${color}22` : `${color}14`,
        color, fontSize: 13, fontWeight: 700,
        cursor: 'pointer', fontFamily: 'var(--font)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        transition: 'background 0.15s ease',
      }}
    >
      {children}
    </button>
  )
}
