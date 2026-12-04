// Resaltado mínimo por lenguaje. Devuelve tokens para renderizar con React (sin innerHTML).
const words = (s) => new Set(s.split(' '))

const KW = {
  python: words('def return for in if else elif while import from class try except raise with as not and or None True False lambda async await assert is break continue pass yield global'),
  node: words('const let var function async await return if else for of in while do new class extends import export from default try catch finally throw typeof instanceof null undefined true false this switch case break continue static'),
  typescript: words('const let var function async await return if else for of in while do new class extends implements import export from default try catch finally throw typeof instanceof null undefined true false this switch case break continue static interface type enum readonly private public protected declare as satisfies keyof never unknown any void string number boolean'),
  go: words('package import func return if else for range var const type struct interface map chan go defer select switch case default break continue fallthrough nil true false'),
  java: words('public private protected static final class interface record enum void return if else for while do new try catch finally throw throws import package var null true false this super extends implements switch case default break continue boolean int long double float char byte short instanceof'),
}

const STR = {
  python: String.raw`"""[\s\S]*?"""|[rbf]?"(?:\\.|[^"\\\n])*"|[rbf]?'(?:\\.|[^'\\\n])*'`,
  node: String.raw`` + '`(?:\\\\.|[^`\\\\])*`' + String.raw`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'`,
  typescript: String.raw`` + '`(?:\\\\.|[^`\\\\])*`' + String.raw`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'`,
  go: '`[^`]*`' + String.raw`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'`,
  java: String.raw`"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'`,
}
const COM = { python: '#[^\\n]*', typescript: '//[^\\n]*|/\\*[\\s\\S]*?\\*/', node: '//[^\\n]*|/\\*[\\s\\S]*?\\*/', go: '//[^\\n]*|/\\*[\\s\\S]*?\\*/', java: '//[^\\n]*|/\\*[\\s\\S]*?\\*/' }
const RE = Object.fromEntries(
  Object.keys(KW).map((l) => [l, new RegExp(`(${COM[l]})|(${STR[l]})|(@\\w+)|(\\b[A-Za-z_]\\w*\\b)`, 'g')])
)

export function tokenize(code, lang = 'python') {
  const re = RE[lang] || RE.python
  const kw = KW[lang] || KW.python
  const out = []
  let last = 0
  let m
  re.lastIndex = 0
  while ((m = re.exec(code))) {
    if (m.index > last) out.push({ t: code.slice(last, m.index) })
    const t = m[0]
    let c = null
    if (m[1]) c = 'com'
    else if (m[2]) c = 'str'
    else if (m[3]) c = 'fn' // anotaciones Java (@Test)
    else if (kw.has(t)) c = 'kw'
    else if (code[re.lastIndex] === '(') c = 'fn'
    out.push({ t, c })
    last = re.lastIndex
  }
  if (last < code.length) out.push({ t: code.slice(last) })
  return out
}
