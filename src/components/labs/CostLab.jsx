import { useState } from 'react'
import { Bars, Range } from '../ui.jsx'
import { fmtN } from '../../lib/random.js'

// ReAct vs Plan-and-Execute vs ReWOO: tokens de entrada aproximados
export default function CostLab({ current }) {
  const [n, setN] = useState(6)
  const [o, setO] = useState(1200)
  const P = 1500
  const re = (n + 1) * P + ((180 + o) * n * (n + 1)) / 2
  const pe = P + (P + n * 300) + n * (800 + o)
  const rw = P + (P + n * o)
  const mx = Math.max(re, pe, rw)
  return (
    <>
      <div className="row">
        <Range id="cn" label="Pasos con herramientas" min={2} max={15} value={n} onChange={setN} />
        <Range id="co" label="Tokens por observación" min={200} max={4000} step={100} value={o} onChange={setO} />
      </div>
      <Bars max={mx} rows={[
        ['ReAct', re, `${fmtN(re)} tok · ${n + 1} grandes`, current === 'react'],
        ['Plan-and-Execute', pe, `${fmtN(pe)} tok · 2 grandes + ${n} peq.`, current === 'plan-execute'],
        ['ReWOO', rw, `${fmtN(rw)} tok · 2 grandes`, current === 'rewoo'],
      ]} />
      <p className="note" style={{ marginTop: 10 }}>
        Con {n} pasos, ReAct consume {(re / rw).toFixed(1)}× lo que ReWOO. El costo de ReAct crece con el cuadrado del número de pasos.
      </p>
      <p className="note">
        Modelo simplificado: prompt base de 1.500 tokens; ReAct reenvía todo el historial en cada vuelta; Plan-and-Execute usa un modelo pequeño para ejecutar; ReWOO solo llama al LLM para planificar y resolver.
      </p>
    </>
  )
}
