import { useEffect, useState } from 'react'

// Estado simple persistido en localStorage (preferencias del alumno en este navegador)
export function useLocal(key, initial) {
  const [v, setV] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? initial : JSON.parse(raw)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      /* sin almacenamiento */
    }
  }, [key, v])
  return [v, setV]
}
