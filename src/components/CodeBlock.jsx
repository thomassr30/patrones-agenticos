import { useState } from 'react'
import { tokenize } from '../lib/highlight.js'

export default function CodeBlock({ code }) {
  const [label, setLabel] = useState('Copiar')
  const copy = () =>
    navigator.clipboard.writeText(code).then(
      () => {
        setLabel('Copiado')
        setTimeout(() => setLabel('Copiar'), 1500)
      },
      () => setLabel('No se pudo copiar')
    )
  return (
    <div className="codewrap">
      <button className="copy" onClick={copy}>{label}</button>
      <pre>
        <code style={{ background: 'none', padding: 0 }}>
          {tokenize(code).map((k, i) => (k.c ? <span key={i} className={k.c}>{k.t}</span> : k.t))}
        </code>
      </pre>
    </div>
  )
}
