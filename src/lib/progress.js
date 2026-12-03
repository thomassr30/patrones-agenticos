import { useCallback, useEffect, useState } from 'react'

const KEY = 'cpa-done'

// Progreso del alumno guardado en localStorage (solo en este navegador)
export function useProgress() {
  const [done, setDone] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(KEY) || '[]'))
    } catch {
      return new Set()
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify([...done]))
    } catch {
      /* almacenamiento no disponible */
    }
  }, [done])
  const toggle = useCallback((id, value) => {
    setDone((prev) => {
      const next = new Set(prev)
      value ? next.add(id) : next.delete(id)
      return next
    })
  }, [])
  return { done, toggle }
}
