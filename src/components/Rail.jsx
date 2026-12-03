import { ALL, MODS } from '../data/index.js'

const Item = ({ href, cur, children }) => (
  <li><a href={'#' + href} className={cur === href ? 'on' : ''}>{children}</a></li>
)

export default function Rail({ cur, done, open }) {
  const pct = Math.round((done.size / ALL.length) * 100)
  return (
    <nav className={'rail' + (open ? ' open' : '')} id="rail" aria-label="Índice del curso">
      <a className="brand" href="#inicio">Patrones de IA agéntica</a>
      <div className="prog">{done.size} de {ALL.length} patrones estudiados</div>
      <div className="bar"><i style={{ width: pct + '%' }} /></div>
      <ol><Item href="inicio" cur={cur}>Inicio y ruta del curso</Item></ol>
      {MODS.map((m) => (
        <div key={m.n}>
          <h4><b style={{ background: m.c }} />Módulo {m.n} · {m.name}</h4>
          <ol>
            {ALL.filter((p) => p.mod === m.n).map((p) => (
              <Item key={p.id} href={p.id} cur={cur}>
                <span className={'dot' + (done.has(p.id) ? ' ok' : '')} />{p.name}
              </Item>
            ))}
          </ol>
        </div>
      ))}
      <h4><b style={{ background: 'var(--ink)' }} />Cierre</h4>
      <ol>
        <Item href="nomenclatura" cur={cur}>Nomenclatura y equivalencias</Item>
        <Item href="criterio" cur={cur}>Criterio: qué patrón elegir</Item>
        <Item href="examen" cur={cur}>Examen final</Item>
      </ol>
    </nav>
  )
}
