import { useState, useEffect } from 'react'

const STORAGE_KEY = 'travelmap-destinations-v2'

const SAMPLE_DATA = [
  { id: '1', name: 'Japan',     isoA2: 'JP', status: 'visited',  date: '2023-04' },
  { id: '2', name: 'Portugal',  isoA2: 'PT', status: 'visited',  date: '2024-09' },
  { id: '3', name: 'Iceland',   isoA2: 'IS', status: 'wishlist', date: '' },
  { id: '4', name: 'Morocco',   isoA2: 'MA', status: 'wishlist', date: '' },
  { id: '5', name: 'Argentina', isoA2: 'AR', status: 'wishlist', date: '' },
]

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return []
}

export function useDestinations() {
  const [destinations, setDestinations] = useState(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(destinations))
  }, [destinations])

  function addDestination(dest) {
    const newDest = { ...dest, id: crypto.randomUUID() }
    setDestinations(prev => [...prev, newDest])
    return newDest
  }

  function updateDestination(id, updates) {
    setDestinations(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d))
  }

  function removeDestination(id) {
    setDestinations(prev => prev.filter(d => d.id !== id))
  }

  const visited  = destinations.filter(d => d.status === 'visited')
  const wishlist = destinations.filter(d => d.status === 'wishlist')

  return { destinations, visited, wishlist, addDestination, updateDestination, removeDestination }
}
