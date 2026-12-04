import { useEffect, useState } from 'react'
import { tokenize } from '../lib/highlight.js'
import { LANGS } from '../lib/examples.js'

// Divide los tokens por línea para numerarlas
function lines(code, lang) {
  const out = [[]]
  for (const k of tokenize(code, lang)) {
    k.t.split('\n').forEach((part, i) => {
      if (i > 0) out.push([])
      if (part) out[out.length - 1].push({ t: part, c: k.c })
    })
  }
  return out
}

const KEY = 'cpa-lang'
const readLang = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || 'typescript'
  } catch {
    return 'typescript'
  }
}

// Lenguaje elegido, compartido por todos los bloques de código de la página y recordado entre visitas
function useLang() {
  const [lang, setLang] = useState(readLang)
  useEffect(() => {
    const on = () => setLang(readLang())
    window.addEventListener('cpa-lang', on)
    return () => window.removeEventListener('cpa-lang', on)
  }, [])
  const choose = (l) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(l))
    } catch {
      /* sin almacenamiento */
    }
    window.dispatchEvent(new Event('cpa-lang'))
  }
  return [lang, choose]
}

// examples = { node: { code, file }, go: {...}, python: {...}, java: {...} }
export default function CodeBlock({ examples }) {
  const [pref, choose] = useLang()
  const [label, setLabel] = useState('Copiar')
  const avail = LANGS.filter((l) => examples[l.id])
  const lang = examples[pref] ? pref : avail[0]?.id
  if (!lang) return null
  const { code, file } = examples[lang]
  const copy = () =>
    navigator.clipboard.writeText(code).then(
      () => { setLabel('Copiado'); setTimeout(() => setLabel('Copiar'), 1500) },
      () => setLabel('No se pudo copiar')
    )
  const onKey = (e) => {
    const i = avail.findIndex((l) => l.id === lang)
    if (e.key === 'ArrowRight') choose(avail[(i + 1) % avail.length].id)
    if (e.key === 'ArrowLeft') choose(avail[(i - 1 + avail.length) % avail.length].id)
  }
  return (
    <div className="codewrap">
      <div className="codehead">
        <div className="ltabs" role="tablist" aria-label="Lenguaje del ejemplo" onKeyDown={onKey}>
          {avail.map((l) => (
            <button key={l.id} role="tab" aria-selected={l.id === lang} tabIndex={l.id === lang ? 0 : -1}
              className={l.id === lang ? 'on' : ''} onClick={() => choose(l.id)}>{l.label}</button>
          ))}
        </div>
        <button className="copy" onClick={copy}>{label}</button>
      </div>
      <div className="codefile">{file}</div>
      <pre role="tabpanel">
        {lines(code.replace(/\n$/, ''), lang).map((ln, i) => [
          <span key={'n' + i} className="ln">{i + 1}</span>,
          <code key={'c' + i}>{ln.length ? ln.map((k, j) => (k.c ? <span key={j} className={k.c}>{k.t}</span> : k.t)) : ' '}</code>,
        ])}
      </pre>
    </div>
  )
}
