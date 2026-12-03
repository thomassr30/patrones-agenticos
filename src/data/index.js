import { M1 } from './modulo1.js'
import { M2 } from './modulo2.js'
import { M3 } from './modulo3.js'
import { M4 } from './modulo4.js'

export const MODS = [
  { n: 1, name: 'Agente único', c: 'var(--m1)', d: 'Cómo razona, actúa y se corrige un solo agente.' },
  { n: 2, name: 'Multi-agente', c: 'var(--m2)', d: 'Cómo se reparten y coordinan el trabajo varios agentes.' },
  { n: 3, name: 'Control y seguridad', c: 'var(--m3)', d: 'Cómo se limita, supervisa y detiene un agente.' },
  { n: 4, name: 'Contexto y memoria', c: 'var(--m4)', d: 'Cómo se gestiona lo que el agente sabe y recuerda.' },
]

export const ALL = [...M1, ...M2, ...M3, ...M4]
export const BY = Object.fromEntries(ALL.map((p) => [p.id, p]))
