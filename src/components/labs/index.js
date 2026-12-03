import CostLab from './CostLab.jsx'
import VoteLab from './VoteLab.jsx'
import RouterLab from './RouterLab.jsx'
import ParallelLab from './ParallelLab.jsx'
import ApprovalLab from './ApprovalLab.jsx'
import GuardLab from './GuardLab.jsx'
import BreakerLab from './BreakerLab.jsx'
import CompactLab from './CompactLab.jsx'

// Clave = campo `special` del patrón en src/data
export const LABS = {
  cost: { title: 'Calculadora: ReAct vs Plan-and-Execute vs ReWOO', C: CostLab },
  vote: { title: 'Simulador: votación por mayoría', C: VoteLab },
  router: { title: 'Pruébalo: clasifica una consulta', C: RouterLab },
  parallel: { title: 'Simulador: latencia secuencial vs paralela', C: ParallelLab },
  approval: { title: 'Pruébalo: define la política de cada acción', C: ApprovalLab },
  guard: { title: 'Pruébalo: guardrail de entrada en vivo', C: GuardLab },
  breaker: { title: 'Simulador: ¿qué límite corta primero?', C: BreakerLab },
  compact: { title: 'Simulador: la ventana de contexto en una sesión larga', C: CompactLab },
}
