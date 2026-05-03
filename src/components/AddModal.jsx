import { useState, useEffect, useRef } from 'react'

export default function AddModal({ open, initial, saving, onSave, onClose }) {
  const [form, setForm] = useState(defaultForm())
  const nameRef = useRef(null)

  useEffect(() => {
    if (open) {
      setForm(initial ? {
        name:   initial.name   || '',
        isoA2:  initial.isoA2  || '',
        status: initial.status || 'wishlist',
        date:   initial.date   || '',
      } : defaultForm())
      setTimeout(() => nameRef.current?.focus(), 50)
    }
  }, [open, initial])

  function defaultForm() {
    return { name: '', isoA2: '', status: 'wishlist', date: '' }
  }

  function set(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim() || saving) return
    onSave(form)
  }

  if (!open) return null

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 2000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20,
        background: 'rgba(0,0,0,0.25)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
      }}
      onClick={e => { if (e.target === e.currentTarget && !saving) onClose() }}
    >
      <div
        className="animate-scale-in"
        style={{
          background: '#fff',
          borderRadius: 20,
          boxShadow: '0 24px 80px rgba(0,0,0,0.16), 0 4px 16px rgba(0,0,0,0.08)',
          width: '100%',
          maxWidth: 420,
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '20px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.3px', color: '#1d1d1f' }}>
            {initial?.id ? 'Edit destination' : 'Add destination'}
          </h2>
          <button
            onClick={onClose}
            disabled={saving}
            style={{
              width: 28, height: 28, borderRadius: 8,
              border: 'none', background: '#f5f5f7',
              cursor: 'pointer', color: '#6e6e73',
              fontSize: 18, lineHeight: 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >×</button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '16px 24px 24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Field label="Country / destination *">
              <input
                ref={nameRef}
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="e.g. Japan"
                required
                readOnly={!!(initial && !initial.id && initial.name)}
                style={{
                  ...inputStyle,
                  background: (initial && !initial.id && initial.name) ? '#f5f5f7' : '#f5f5f7',
                  color: '#1d1d1f',
                }}
              />
            </Field>

            <Field label="Status">
              <div style={{ display: 'flex', gap: 6 }}>
                <StatusBtn active={form.status === 'wishlist'} color="#007aff" onClick={() => set('status', 'wishlist')}>
                  Wishlist
                </StatusBtn>
                <StatusBtn active={form.status === 'visited'} color="#34c759" onClick={() => set('status', 'visited')}>
                  Visited
                </StatusBtn>
              </div>
            </Field>

            {form.status === 'visited' && (
              <Field label="When (optional)">
                <input
                  type="month"
                  value={form.date}
                  onChange={e => set('date', e.target.value)}
                  style={inputStyle}
                />
              </Field>
            )}


          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              style={{
                flex: 1, padding: '10px 0', borderRadius: 12,
                border: '1px solid rgba(0,0,0,0.1)',
                background: 'transparent', fontSize: 14, fontWeight: 500,
                color: '#6e6e73', cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.4 : 1,
                fontFamily: 'var(--font)',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!form.name.trim() || saving}
              style={{
                flex: 2, padding: '10px 0', borderRadius: 12,
                border: 'none',
                background: form.status === 'visited' ? '#34c759' : '#007aff',
                fontSize: 14, fontWeight: 700,
                color: '#fff',
                cursor: form.name.trim() && !saving ? 'pointer' : 'not-allowed',
                opacity: form.name.trim() && !saving ? 1 : 0.45,
                fontFamily: 'var(--font)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              {saving && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.8s linear infinite' }}>
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="2.5"/>
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                </svg>
              )}
              {saving ? 'Saving…' : initial?.id ? 'Save changes' : 'Add destination'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '9px 12px', borderRadius: 10,
  border: '1px solid rgba(0,0,0,0.08)',
  background: '#f5f5f7', fontSize: 14, color: '#1d1d1f',
  outline: 'none', fontFamily: 'var(--font)',
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#6e6e73', marginBottom: 5 }}>
        {label}
      </label>
      {children}
    </div>
  )
}

function StatusBtn({ active, color, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        flex: 1, padding: '9px 0', borderRadius: 10,
        border: active ? `1.5px solid ${color}` : '1px solid rgba(0,0,0,0.08)',
        background: active ? `${color}14` : 'transparent',
        fontSize: 13, fontWeight: active ? 700 : 400,
        color: active ? color : '#6e6e73',
        cursor: 'pointer', fontFamily: 'var(--font)',
        transition: 'all 0.15s ease',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: active ? color : '#aeaeb2', transition: 'background 0.15s' }} />
      {children}
    </button>
  )
}
