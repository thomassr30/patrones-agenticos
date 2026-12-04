export class Corte extends Error {}

export class CircuitBreaker {
  private readonly t0 = Date.now()
  private iter = 0
  private usd = 0
  private ultimas: string[] = []

  constructor(private readonly lim = { maxIter: 15, maxMs: 120_000, maxUsd: 0.5, maxRepet: 3 }) {}

  check = (paso: Step, costo: number): void => {
    this.iter++
    this.usd += costo
    this.ultimas = [...this.ultimas, firma(paso)].slice(-this.lim.maxRepet)
    if (this.iter > this.lim.maxIter) throw new Corte('iteraciones')
    if (Date.now() - this.t0 > this.lim.maxMs) throw new Corte('tiempo')
    if (this.usd > this.lim.maxUsd) throw new Corte('presupuesto')
    if (this.ultimas.length === this.lim.maxRepet && new Set(this.ultimas).size === 1) {
      throw new Corte('repetición sin progreso')
    }
  }
}

export async function resolver(tarea: string): Promise<string> {
  const breaker = new CircuitBreaker()
  try {
    return await react(tarea, { maxPasos: 50, onStep: breaker.check })
  } catch (e) {
    if (!(e instanceof Corte)) throw e
    return fallback(tarea, { motivo: e.message })   // ver Escalation / Fallback
  }
}
