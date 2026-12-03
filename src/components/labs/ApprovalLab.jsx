import { useState } from 'react'

const A = [
  ['leer_logs("/var/log/app")', 'lectura', 'auto'],
  ['comprimir_logs("2026-10")', 'reversible', 'auto'],
  ['enviar_correo("cliente@externo.cl")', 'externo, irreversible', 'aprobar'],
  ['borrar("/var/backups/2025/*")', 'irreversible, 38 GB', 'aprobar'],
  ['ejecutar_sql("DROP TABLE tmp_carga")', 'destructivo', 'prohibido'],
  ['deploy("produccion")', 'alto impacto', 'aprobar'],
]
const F = {
  auto: ['p', 'ejecuta', 'sin preguntar'],
  aprobar: ['w', 'pausa', 'espera aprobación humana'],
  prohibido: ['f', 'bloquea', 'rechazada por política'],
}

export default function ApprovalLab() {
  const [pol, setPol] = useState(A.map((a) => a[2]))
  const set = (i, v) => setPol(pol.map((x, j) => (j === i ? v : x)))
  const auto = pol.filter((p) => p === 'auto').length
  const ask = pol.filter((p) => p === 'aprobar').length
  const blk = pol.length - auto - ask
  const risk = A.filter((a, i) => pol[i] === 'auto' && /irreversible|destructivo|alto/.test(a[1])).map((a) => a[0])
  return (
    <>
      <div className="scroll">
        <table className="stack">
          <thead><tr><th>Acción propuesta por el agente</th><th>Efecto</th><th>Política</th></tr></thead>
          <tbody>
            {A.map((a, i) => (
              <tr key={a[0]}>
                <td data-l="Acción"><code>{a[0]}</code></td>
                <td data-l="Efecto">{a[1]}</td>
                <td data-l="Política">
                  <select value={pol[i]} onChange={(e) => set(i, e.target.value)} aria-label={'Política para ' + a[0]}>
                    {['auto', 'aprobar', 'prohibido'].map((o) => <option key={o}>{o}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 style={{ marginTop: 16 }}>Ejecución del plan del agente</h3>
      {A.map((a, i) => {
        const [c, l, t] = F[pol[i]]
        return <div key={a[0]} className="flag"><b className={c}>{l}</b><span><code>{a[0]}</code> {t}</span></div>
      })}
      <div className="res" style={{ marginTop: 10 }}>
        {auto} automáticas · {ask} esperan a una persona · {blk} bloqueadas.
        <br />
        {risk.length ? <><b>Riesgo:</b> {risk.join(', ')} se ejecutaría sin supervisión.</>
          : ask > 3 ? 'Muchas pausas: cuidado con la fatiga de aprobación.'
          : 'Equilibrio razonable: autonomía en lo reversible, parada en lo sensible.'}
      </div>
    </>
  )
}
