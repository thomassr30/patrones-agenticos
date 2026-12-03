// Piezas pequeñas compartidas por los laboratorios
export function Range({ id, label, min, max, step = 1, value, onChange, fmt = (v) => v }) {
  return (
    <label className="rng" htmlFor={id}>
      {label} <output>{fmt(value)}</output>
      <input type="range" id={id} min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  )
}

// Barras horizontales: rows = [[etiqueta, valor, texto, resaltar]]
export function Bars({ rows, max }) {
  return (
    <div className="hb">
      {rows.map(([l, v, txt, hi]) => [
        <span key={l + 'a'}>{l}</span>,
        <span key={l + 'b'} className="tr"><i className={hi ? 'hi' : ''} style={{ width: Math.max(1, (v / max) * 100) + '%' }} /></span>,
        <span key={l + 'c'}>{txt}</span>,
      ])}
    </div>
  )
}
