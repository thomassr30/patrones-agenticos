import { useState } from 'react'
import { tokenize } from '../lib/highlight.js'

// Divide los tokens por línea para numerarlas
function lines(code) {
  const out = [[]]
  for (const k of tokenize(code)) {
    const parts = k.t.split('\n')
    parts.forEach((part, i) => {
      if (i > 0) out.push([])
      if (part) out[out.length - 1].push({ t: part, c: k.c })
    })
  }
  return out
}

export default function CodeBlock({ code, lang = 'Python' }) {
  const [label, setLabel] = useState('Copiar')
  const copy = () =>
    navigator.clipboard.writeText(code).then(
      () => { setLabel('Copiado'); setTimeout(() => setLabel('Copiar'), 1500) },
      () => setLabel('No se pudo copiar')
    )
  const L = lines(code)
  return (
    <div className="codewrap">
      <div className="codehead"><span>{lang}</span><button className="copy" onClick={copy}>{label}</button></div>
      <pre>
        {L.map((ln, i) => [
          <span key={'n' + i} className="ln">{i + 1}</span>,
          <code key={'c' + i}>{ln.length ? ln.map((k, j) => (k.c ? <span key={j} className={k.c}>{k.t}</span> : k.t)) : ' '}</code>,
        ])}
      </pre>
    </div>
  )
}
