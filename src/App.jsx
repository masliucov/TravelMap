import { useState } from 'react'
import { useDestinations } from './hooks/useDestinations'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import GlobeView from './components/GlobeView'
import CountrySheet from './components/CountrySheet'
import AddModal from './components/AddModal'

export default function App() {
  const { destinations, visited, wishlist, addDestination, updateDestination, removeDestination } = useDestinations()

  const [sidebarOpen,     setSidebarOpen]     = useState(true)
  const [selectedCountry, setSelectedCountry] = useState(null)  // { name, isoA2, isoA3, centroid }
  const [modal,           setModal]           = useState({ open: false, initial: null })
  const [saving,          setSaving]          = useState(false)
  const [flyTarget,       setFlyTarget]       = useState(null)

  const selectedDest = selectedCountry
    ? destinations.find(d => d.name.toLowerCase() === selectedCountry.name.toLowerCase())
    : null

  function handleCountryClick(country) {
    setSelectedCountry(country)
    if (country.centroid) setFlyTarget(country.centroid)
  }

  function handleSelectFromSidebar(dest) {
    setSelectedCountry({ name: dest.name, isoA2: dest.isoA2, isoA3: '', centroid: null })
  }

  function openModal(initialData) {
    setModal({ open: true, initial: initialData })
  }

  function handleSave(form) {
    setSaving(true)
    if (modal.initial?.id) {
      updateDestination(modal.initial.id, form)
    } else {
      addDestination({ ...form, isoA2: modal.initial?.isoA2 || '' })
    }
    setSaving(false)
    setModal({ open: false, initial: null })
  }

  function handleSheetAddVisited() {
    if (!selectedCountry) return
    if (selectedDest) {
      updateDestination(selectedDest.id, { status: 'visited' })
    } else {
      addDestination({ name: selectedCountry.name, isoA2: selectedCountry.isoA2, status: 'visited', date: '', notes: '' })
    }
  }

  function handleSheetAddWishlist() {
    if (!selectedCountry) return
    if (selectedDest) {
      updateDestination(selectedDest.id, { status: 'wishlist' })
    } else {
      addDestination({ name: selectedCountry.name, isoA2: selectedCountry.isoA2, status: 'wishlist', date: '', notes: '' })
    }
  }

  function handleSheetEdit() {
    if (selectedDest) openModal(selectedDest)
  }

  function handleSheetRemove() {
    if (selectedDest) {
      removeDestination(selectedDest.id)
      setSelectedCountry(null)
    }
  }

  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Header
        visited={visited.length}
        wishlist={wishlist.length}
        percent={((visited.length / 195) * 100).toFixed(1)}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(v => !v)}
        onAdd={() => openModal(null)}
      />

      <div style={{ flex: 1, position: 'relative', marginTop: 52 }}>
        <Sidebar
          open={sidebarOpen}
          visited={visited}
          wishlist={wishlist}
          selectedName={selectedCountry?.name}
          onSelect={handleSelectFromSidebar}
          onEdit={dest => openModal(dest)}
          onRemove={id => removeDestination(id)}
        />

        <div style={{
          position: 'absolute', inset: 0,
          transition: 'padding-left 0.3s cubic-bezier(0.32,0.72,0,1)',
          paddingLeft: sidebarOpen ? 300 : 0,
        }}>
          <GlobeView
            destinations={destinations}
            onCountryClick={handleCountryClick}
            flyTarget={flyTarget}
          />

          <CountrySheet
            country={selectedCountry}
            dest={selectedDest}
            onAddVisited={handleSheetAddVisited}
            onAddWishlist={handleSheetAddWishlist}
            onRemove={handleSheetRemove}
            onClose={() => setSelectedCountry(null)}
          />
        </div>
      </div>

      <AddModal
        open={modal.open}
        initial={modal.initial}
        saving={saving}
        onSave={handleSave}
        onClose={() => !saving && setModal({ open: false, initial: null })}
      />
    </div>
  )
}
