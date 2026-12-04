// Íconos de trazo, 24×24
const P = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.3-4.3',
  menu: 'M4 7h16M4 12h16M4 17h16',
  sun: 'M12 4V2m0 20v-2m8-8h2M2 12h2m13.7-5.7 1.4-1.4M4.9 19.1l1.4-1.4m11.4 0 1.4 1.4M4.9 4.9l1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  auto: 'M12 3a9 9 0 1 0 0 18zm0 0a9 9 0 0 1 0 18',
  chev: 'm6 9 6 6 6-6',
  check: 'm5 12 5 5 9-10',
  left: 'm15 18-6-6 6-6',
  right: 'm9 18 6-6-6-6',
  play: 'M7 5v14l12-7z',
  pause: 'M8 5v14M16 5v14',
  back: 'M19 5v14L8 12zM6 5v14',
  step: 'M5 5v14l11-7zM18 5v14',
  reset: 'M4 4v6h6M4.5 15a8 8 0 1 0 2-8.5L4 10',
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
}
export default function Icon({ n, ...rest }) {
  return (
    <svg viewBox="0 0 24 24" fill={n === 'play' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <path d={P[n]} />
    </svg>
  )
}
