import Icon from './Icon.jsx'
import { ALL } from '../data/index.js'

const THEME = { system: ['auto', 'Tema: sistema'], light: ['sun', 'Tema: claro'], dark: ['moon', 'Tema: oscuro'] }

// Logo: tres nodos unidos por un flujo, el último en magenta
export const Logo = () => (
  <svg className="logo" viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="rgba(255,255,255,.1)" />
    <path d="M9 22 16 10l7 12" fill="none" stroke="#b7c3e6" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="9" cy="22" r="3.4" fill="#fff" />
    <circle cx="16" cy="10" r="3.4" fill="#fff" />
    <circle cx="23" cy="22" r="3.4" fill="#ff4d8d" />
  </svg>
)

export default function TopBar({ done, theme, onTheme, onSearch, onMenu, menuOpen }) {
  const pct = done.size / ALL.length
  const C = 2 * Math.PI * 13
  const [ic, label] = THEME[theme]
  return (
    <header className="top">
      <button className="ibtn burger" aria-label="Abrir índice" aria-expanded={menuOpen} aria-controls="rail" onClick={onMenu}>
        <Icon n="menu" />
      </button>
      <a className="brand" href="#inicio"><Logo /><span className="txt">Patrones de IA agéntica</span></a>
      <div className="grow" />
      <button className="search" onClick={onSearch} aria-label="Buscar patrón">
        <Icon n="search" width="18" height="18" /><span>Buscar patrón…</span><kbd>Ctrl K</kbd>
      </button>
      <div className="ring" title={`${done.size} de ${ALL.length} estudiados`}>
        <svg viewBox="0 0 34 34" aria-hidden="true">
          <circle cx="17" cy="17" r="13" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="4" />
          <circle cx="17" cy="17" r="13" fill="none" stroke="#ff4d8d" strokeWidth="4" strokeLinecap="round"
            strokeDasharray={`${C * pct} ${C}`} transform="rotate(-90 17 17)" />
        </svg>
        <span>{done.size}/{ALL.length}</span>
      </div>
      <button className="ibtn" onClick={onTheme} aria-label={label} title={label}><Icon n={ic} /></button>
    </header>
  )
}
