// Calcula la geometría del diagrama de un patrón para un ancho dado.
// diag = { nodes: [[id, label, col, row, kind]], edges: [[from, to, label]] }

function wrapTxt(s, max) {
  const out = []
  for (const part of s.split('\n')) {
    let line = ''
    for (const w of part.split(' ')) {
      if ((line + ' ' + w).trim().length > max && line) {
        out.push(line)
        line = w
      } else line = (line + ' ' + w).trim()
    }
    out.push(line)
  }
  return out
}

export function layoutDiagram(d, W) {
  let nodes = d.nodes.map(([id, l, c, r, k]) => ({ id, l, c, r, k }))
  let cols = Math.max(...nodes.map((n) => n.c)) + 1
  let rows = Math.max(...nodes.map((n) => n.r)) + 1
  const vert = W / cols < 150 // sin ancho para etiquetas entre columnas, el flujo pasa a vertical
  if (vert) {
    nodes.forEach((n) => ([n.c, n.r] = [n.r, n.c]))
    ;[cols, rows] = [rows, cols]
  }
  const pad = 14
  const nw = Math.min(178, (W - 2 * pad) / cols - (vert ? 10 : 22))
  const maxc = Math.max(8, Math.floor(nw / 7.6))
  nodes.forEach((n) => (n.lines = wrapTxt(n.l, maxc)))
  const nh = Math.max(...nodes.map((n) => n.lines.length)) * 17 + 22
  const H = Math.max(300, rows * (nh + (vert ? 44 : 52)) + 20)
  const sx = cols > 1 ? (W - 2 * pad - nw) / (cols - 1) : 0
  const sy = rows > 1 ? (H - 2 * pad - nh) / (rows - 1) : 0
  nodes.forEach((n) => {
    n.x = cols > 1 ? pad + nw / 2 + n.c * sx : W / 2
    n.y = rows > 1 ? pad + nh / 2 + n.r * sy : H / 2
  })
  const N = Object.fromEntries(nodes.map((n) => [n.id, n]))
  const clip = (n, dx, dy) => {
    const t = Math.min(nw / 2 / Math.abs(dx || 1e-9), nh / 2 / Math.abs(dy || 1e-9))
    return [n.x + dx * t, n.y + dy * t]
  }
  // ¿una línea recta A→B atraviesa otro nodo?
  const hits = (a, b) =>
    nodes.some(
      (n) =>
        n !== a &&
        n !== b &&
        [0.25, 0.4, 0.5, 0.6, 0.75].some((f) => {
          const x = a.x + (b.x - a.x) * f
          const y = a.y + (b.y - a.y) * f
          return Math.abs(x - n.x) < nw / 2 + 6 && Math.abs(y - n.y) < nh / 2 + 6
        })
    )
  const edges = []
  for (const [a, b, lab] of d.edges) {
    const A = N[a]
    const B = N[b]
    if (!A || !B) continue
    const rev = d.edges.some((e) => e[0] === b && e[1] === a)
    const mx = (A.x + B.x) / 2
    const my = (A.y + B.y) / 2
    const len = Math.hypot(B.x - A.x, B.y - A.y) || 1
    let px = -(B.y - A.y) / len
    let py = (B.x - A.x) / len
    if (!rev && py > 0) {
      px = -px
      py = -py
    }
    let off = rev ? 24 : 0
    if (hits(A, B)) off = 2 * (Math.abs(px) * nw / 2 + Math.abs(py) * nh / 2) + 28 // la curva se separa la mitad del punto de control
    const cx = mx + px * off
    const cy = my + py * off
    const [x1, y1] = clip(A, cx - A.x, cy - A.y)
    const [x2, y2] = clip(B, cx - B.x, cy - B.y)
    // etiqueta en el punto medio de la curva; en flechas de ida y vuelta, cada una hacia su lado
    let lx = (x1 + 2 * cx + x2) / 4
    let ly = (y1 + 2 * cy + y2) / 4 + 4
    let anchor = 'middle'
    if (rev) {
      if (Math.abs(px) > 0.5) {
        lx += px * 8
        anchor = px > 0 ? 'start' : 'end'
      } else ly += py * 12
    }
    edges.push({ a, b, lab, x1, y1, cx, cy, x2, y2, lx, ly, anchor })
  }
  return { nodes, edges, nw, nh, H }
}
