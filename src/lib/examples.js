// Ejemplos de código: archivos reales en src/examples/<lenguaje>/<id-del-patrón>.<ext>
// Vite los incluye como texto al compilar.
const files = import.meta.glob('../examples/*/*', { query: '?raw', import: 'default', eager: true })

export const LANGS = [
  { id: 'typescript', label: 'TypeScript', ext: 'ts' },
  { id: 'go', label: 'Go', ext: 'go' },
  { id: 'python', label: 'Python', ext: 'py' },
  { id: 'java', label: 'Java', ext: 'java' },
  { id: 'json', label: 'JSON', ext: 'json' }, // solo para artefactos como la Agent Card de A2A
]

// Devuelve { node: '...', go: '...', ... } solo con los lenguajes que tienen archivo
export function examplesFor(id) {
  const out = {}
  for (const l of LANGS) {
    const path = `../examples/${l.id}/${id}.${l.ext}`
    if (files[path]) out[l.id] = { code: files[path], file: `src/examples/${l.id}/${id}.${l.ext}` }
  }
  return out
}
