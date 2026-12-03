import { useState } from 'react'
import { Bars } from '../ui.jsx'

const K = {
  soporte: ['error', 'caída', 'cae', 'entrar', 'contraseña', 'lento', '500', 'acceso', 'portal', 'falla', 'bug', 'sistema'],
  facturación: ['cobro', 'cobraron', 'factura', 'pago', 'pagar', 'nota de crédito', 'orden de compra', 'precio', 'monto'],
  normativa: ['plazo', 'procedimiento', 'requisito', 'norma', 'resolución', 'plaga', 'legal', 'certificado', 'muestra'],
}
const PRESETS = [
  'Me cobraron dos veces el análisis',
  '¿Cuál es el plazo para entregar la muestra?',
  'No puedo pagar la factura porque el portal da error 500',
  '¿Hacen asados el viernes?',
]

export default function RouterLab() {
  const [q, setQ] = useState(PRESETS[2])
  const t = q.toLowerCase()
  const sc = Object.entries(K).map(([k, ws]) => [k, ws.filter((w) => t.includes(w))]).sort((a, b) => b[1].length - a[1].length)
  const top = sc[0][1].length
  const sec = sc[1][1].length
  const cat = top === 0 ? 'otro' : sc[0][0]
  return (
    <>
      <label htmlFor="rq" style={{ fontWeight: 700 }}>Consulta</label>
      <textarea id="rq" rows={2} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="pills" style={{ margin: '10px 0' }}>
        {PRESETS.map((p) => <button key={p} className="pill" onClick={() => setQ(p)}>{p}</button>)}
      </div>
      <Bars max={Math.max(top, 1)} rows={sc.map(([k, w]) => [k, w.length, w.length + ' señales' + (w.length ? ': ' + w.join(', ') : ''), k === cat])} />
      <div className="res" style={{ marginTop: 12 }}>
        <b>Despacho → {cat === 'otro' ? 'categoría por defecto (otro)' : 'especialista de ' + cat}</b>
        <br />
        {top === 0
          ? 'Ninguna categoría aplica: sin una categoría "otro", esta consulta se forzaría a un especialista equivocado.'
          : top - sec <= 1
          ? 'Frontera difusa: dos categorías casi empatan. Este es el fallo típico del Router: hace falta una regla de desempate explícita, no un modelo mejor.'
          : 'Clasificación clara. El router se retira y el especialista toma la consulta.'}
      </div>
      <p className="note">Esta demo usa palabras clave para que veas el mecanismo; en producción el clasificador suele ser un modelo pequeño con salida estructurada.</p>
    </>
  )
}
