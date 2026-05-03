import { useEffect, useRef, useState } from 'react'

const COUNTRIES_URL =
  'https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson'

// Solid-color data URL for the minimal ocean
function solidDataURL(hex) {
  const c = document.createElement('canvas')
  c.width = 2; c.height = 2
  c.getContext('2d').fillStyle = hex
  c.getContext('2d').fillRect(0, 0, 2, 2)
  return c.toDataURL()
}

const STYLES = {
  terrain: {
    imageUrl:    '//unpkg.com/three-globe/example/img/earth-day.jpg',
    defaultCap:  'rgba(150,165,180,0.16)',
    visitedCap:  'rgba(52,199,89,0.80)',
    wishlistCap: 'rgba(0,122,255,0.70)',
    stroke:      'rgba(255,255,255,0.55)',
    side:        'rgba(0,0,0,0.05)',
    atmosphere:  '#b8d0f0',
  },
  minimal: {
    imageUrl:    null,          // computed lazily
    defaultCap:  '#d8e2ea',
    visitedCap:  '#29b84a',
    wishlistCap: '#0066dd',
    stroke:      'rgba(255,255,255,0.92)',
    side:        'rgba(200,212,224,0.6)',
    atmosphere:  '#dce8f8',
  },
}

function capColor(feat, destinations, style) {
  const s    = STYLES[style]
  const name = feat.properties.NAME
  const dest = destinations.find(d => d.name.toLowerCase() === name.toLowerCase())
  if (!dest) return s.defaultCap
  return dest.status === 'visited' ? s.visitedCap : s.wishlistCap
}

function featureCentroid(feat) {
  const rings =
    feat.geometry.type === 'Polygon'
      ? [feat.geometry.coordinates[0]]
      : feat.geometry.coordinates.map(p => p[0])
  const ring = rings.reduce((a, b) => (a.length >= b.length ? a : b))
  const lngs = ring.map(c => c[0])
  const lats  = ring.map(c => c[1])
  return {
    lat: (Math.max(...lats)  + Math.min(...lats))  / 2,
    lng: (Math.max(...lngs) + Math.min(...lngs)) / 2,
  }
}

export default function GlobeView({ destinations, onCountryClick, flyTarget }) {
  const wrapRef    = useRef(null)
  const mountRef   = useRef(null)
  const globeRef   = useRef(null)
  const destRef    = useRef(destinations)
  const hoveredRef = useRef(null)
  const [loading,   setLoading]   = useState(true)
  const [err,       setErr]       = useState(null)
  const [mapStyle,  setMapStyle]  = useState('terrain')
  const mapStyleRef = useRef('terrain')

  useEffect(() => {
    destRef.current = destinations
    const g = globeRef.current
    if (g) g.polygonCapColor(f => capColor(f, destRef.current, mapStyleRef.current))
  }, [destinations])

  useEffect(() => {
    const g = globeRef.current
    if (g && flyTarget?.lat != null && flyTarget?.lng != null) {
      g.pointOfView({ lat: flyTarget.lat, lng: flyTarget.lng, altitude: 1.8 }, 900)
    }
  }, [flyTarget])

  useEffect(() => {
    const g = globeRef.current
    if (!g) return
    applyStyle(g, mapStyle, destRef.current)
  }, [mapStyle])

  useEffect(() => {
    const wrap  = wrapRef.current
    const mount = mountRef.current
    if (!wrap || !mount) return

    let active = true
    let globe  = null

    async function init() {
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
      if (!active) return

      let Globe
      try {
        Globe = (await import('globe.gl')).default
      } catch (e) {
        if (active) setErr('Could not load globe: ' + e.message)
        return
      }
      if (!active) return

      const w = wrap.clientWidth  || 800
      const h = wrap.clientHeight || 600

      globe = Globe()(mount)
      globeRef.current = globe

      const canvas = globe.renderer().domElement
      Object.assign(canvas.style, {
        position: 'absolute', top: '0', left: '0',
        width: '100%', height: '100%', display: 'block',
      })

      // Zoom limits: globe radius is 100 units, minDistance prevents going inside
      const controls = globe.controls()
      controls.minDistance = 130   // closest zoom (~30 units above surface)
      controls.maxDistance = 700   // furthest zoom out

      globe
        .width(w)
        .height(h)
        .backgroundColor('rgba(0,0,0,0)')
        .atmosphereColor(STYLES.terrain.atmosphere)
        .atmosphereAltitude(0.15)
        .globeImageUrl(STYLES.terrain.imageUrl)

      try {
        const res = await fetch(COUNTRIES_URL)
        if (!active) return
        const { features } = await res.json()
        if (!active) return

        globe
          .polygonsData(features)
          .polygonAltitude(f => (f === hoveredRef.current ? 0.06 : 0.006))
          .polygonCapColor(f => capColor(f, destRef.current, mapStyleRef.current))
          .polygonSideColor(() => STYLES[mapStyleRef.current].side)
          .polygonStrokeColor(() => STYLES[mapStyleRef.current].stroke)
          .polygonLabel(feat => buildLabel(feat, destRef.current))
          .onPolygonHover(feat => {
            hoveredRef.current = feat || null
            globe.polygonAltitude(f => (f === hoveredRef.current ? 0.06 : 0.006))
            mount.style.cursor = feat ? 'pointer' : 'grab'
          })
          .onPolygonClick(feat => {
            onCountryClick({
              name:     feat.properties.NAME,
              isoA2:    feat.properties.ISO_A2,
              isoA3:    feat.properties.ISO_A3,
              centroid: featureCentroid(feat),
            })
          })

        if (active) setLoading(false)
      } catch (e) {
        console.error('Failed to load GeoJSON:', e)
        if (active) setLoading(false)
      }
    }

    init()

    const ro = new ResizeObserver(() => {
      if (globeRef.current && wrap) {
        globeRef.current.width(wrap.clientWidth).height(wrap.clientHeight)
      }
    })
    ro.observe(wrap)

    return () => {
      active = false
      ro.disconnect()
      if (globe) { try { globe.renderer().dispose() } catch {} }
      mount.innerHTML = ''
      globeRef.current = null
    }
  }, [])

  function toggleStyle() {
    const next = mapStyleRef.current === 'terrain' ? 'minimal' : 'terrain'
    mapStyleRef.current = next
    setMapStyle(next)
  }

  return (
    <div
      ref={wrapRef}
      style={{
        width: '100%', height: '100%',
        position: 'relative', overflow: 'hidden',
        background: mapStyle === 'minimal'
          ? 'linear-gradient(160deg, #c8dcf4 0%, #dce8f8 50%, #edf2fa 100%)'
          : 'radial-gradient(ellipse at 50% 38%, #cfe0ff 0%, #e4eeff 45%, #f0f4ff 100%)',
        transition: 'background 0.6s ease',
      }}
    >
      <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />

      {!loading && (
        <button
          onClick={toggleStyle}
          title={mapStyle === 'terrain' ? 'Switch to minimal view' : 'Switch to terrain view'}
          style={{
            position: 'absolute',
            bottom: 24,
            right: 24,
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 13px',
            borderRadius: 999,
            border: '1px solid rgba(255,255,255,0.7)',
            background: 'rgba(255,255,255,0.82)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
            fontSize: 12,
            fontWeight: 600,
            color: '#1d1d1f',
            cursor: 'pointer',
            fontFamily: 'var(--font)',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.96)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.82)' }}
        >
          {mapStyle === 'terrain' ? (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="#1d1d1f" strokeWidth="1.8"/>
                <path d="M12 3a9 9 0 0 1 0 18" stroke="#1d1d1f" strokeWidth="1.8"/>
                <path d="M3.6 9h16.8M3.6 15h16.8" stroke="#1d1d1f" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
              Minimal
            </>
          ) : (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path d="M3 17l4-8 4 5 3-3 4 6" stroke="#1d1d1f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="18" cy="6" r="2" fill="#f5a623"/>
              </svg>
              Terrain
            </>
          )}
        </button>
      )}

      {loading && !err && (
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 14,
          pointerEvents: 'none',
        }}>
          <div style={{
            width: 44, height: 44, borderRadius: '50%',
            border: '3px solid rgba(0,122,255,0.15)',
            borderTopColor: '#007aff',
            animation: 'spin 0.9s linear infinite',
          }} />
          <p style={{ fontSize: 13, color: '#6e6e73', fontFamily: 'var(--font)', fontWeight: 500 }}>
            Loading globe…
          </p>
        </div>
      )}

      {err && (
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          <p style={{ fontSize: 15, color: '#ff3b30', fontFamily: 'var(--font)', fontWeight: 600 }}>
            Failed to load globe
          </p>
          <p style={{ fontSize: 13, color: '#6e6e73' }}>{err}</p>
        </div>
      )}
    </div>
  )
}

function applyStyle(g, style, destinations) {
  const s = STYLES[style]
  const imageUrl = style === 'minimal' ? solidDataURL('#b8cfe8') : s.imageUrl
  g.globeImageUrl(imageUrl)
   .atmosphereColor(s.atmosphere)
   .polygonCapColor(f => capColor(f, destinations, style))
   .polygonStrokeColor(() => s.stroke)
   .polygonSideColor(() => s.side)
}

function buildLabel(feat, destinations) {
  const name = feat.properties.NAME
  const dest = destinations.find(d => d.name.toLowerCase() === name.toLowerCase())
  const badge = dest
    ? `<span style="margin-left:6px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:${dest.status === 'visited' ? 'rgba(52,199,89,0.15)' : 'rgba(0,122,255,0.12)'};color:${dest.status === 'visited' ? '#1a8f3c' : '#005bcc'}">${dest.status === 'visited' ? 'Visited' : 'Wishlist'}</span>`
    : ''
  return `<div style="font-family:-apple-system,sans-serif;background:rgba(255,255,255,0.94);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);padding:7px 12px;border-radius:10px;font-size:13px;font-weight:600;color:#1d1d1f;box-shadow:0 3px 16px rgba(0,0,0,0.14);display:flex;align-items:center;gap:4px;">${name}${badge}</div>`
}
