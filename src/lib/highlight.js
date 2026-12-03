// Resaltado mínimo de Python. Devuelve tokens para renderizar con React (sin innerHTML).
const KW = new Set(
  'def return for in if else elif while import from class try except raise with as not and or None True False lambda async await assert is break continue pass'.split(' ')
)
const RE = /("""[\s\S]*?"""|[rf]?"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*|\b[A-Za-z_]\w*\b)/g

export function tokenize(code) {
  const out = []
  let last = 0
  let m
  RE.lastIndex = 0
  while ((m = RE.exec(code))) {
    if (m.index > last) out.push({ t: code.slice(last, m.index) })
    const t = m[0]
    let c = null
    if (t.startsWith('#')) c = 'com'
    else if (/^[rf]?["']/.test(t)) c = 'str'
    else if (KW.has(t)) c = 'kw'
    else if (code[RE.lastIndex] === '(') c = 'fn'
    out.push({ t, c })
    last = RE.lastIndex
  }
  if (last < code.length) out.push({ t: code.slice(last) })
  return out
}
