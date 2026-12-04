export class CircuitBreaker {
  constructor({ maxIter = 15, maxMs = 120_000, maxUsd = 0.5, maxRepet = 3 } = {}) {
    Object.assign(this, { maxIter, maxMs, maxUsd, maxRepet })
    this.t0 = Date.now(); this.iter = 0; this.usd = 0; this.ultimas = []
  }
  check(llamada, costo) {
    this.iter++; this.usd += costo
    this.ultimas = [...this.ultimas, firma(llamada)].slice(-this.maxRepet)
    if (this.iter > this.maxIter) throw new Corte('iteraciones')
    if (Date.now() - this.t0 > this.maxMs) throw new Corte('tiempo')
    if (this.usd > this.maxUsd) throw new Corte('presupuesto')
    if (this.ultimas.length === this.maxRepet && new Set(this.ultimas).size === 1) {
      throw new Corte('repetición sin progreso')
    }
  }
}

let resultado
try {
  resultado = await react(tarea, { onStep: (l, c) => breaker.check(l, c) })
} catch (e) {
  if (!(e instanceof Corte)) throw e
  resultado = await fallback(tarea, { motivo: e.message })   // ver Escalation / Fallback
}
