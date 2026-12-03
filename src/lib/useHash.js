import { useEffect, useState } from 'react'

// Enrutado por hash (#react, #criterio...) para funcionar en GitHub Pages sin configuración
export function useHash(def = 'inicio') {
  const read = () => window.location.hash.slice(1) || def
  const [hash, setHash] = useState(read)
  useEffect(() => {
    const on = () => {
      setHash(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
}
