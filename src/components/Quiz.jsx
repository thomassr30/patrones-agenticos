import { useState } from 'react'

export default function Quiz({ quiz, onAnswer, title = 'Comprueba', header }) {
  const [pick, setPick] = useState(null)
  const answer = (k) => {
    if (pick !== null) return
    setPick(k)
    onAnswer && onAnswer(k === quiz.ok)
  }
  return (
    <div className="quiz">
      {header}
      {title && <h2>{title}</h2>}
      <p style={{ fontWeight: 700, fontSize: 17 }}>{quiz.q}</p>
      {quiz.o.map((o, i) => (
        <button key={i} onClick={() => answer(i)} aria-pressed={pick === i}
          className={'opt' + (pick !== null && i === quiz.ok ? ' ok' : '') + (pick === i && i !== quiz.ok ? ' bad' : '')}>
          <span className="l">{'ABCD'[i]}</span><span>{o}</span>
        </button>
      ))}
      {pick !== null && (
        <div className="fb" role="status"><b>{pick === quiz.ok ? 'Correcto.' : 'No exactamente.'}</b> {quiz.e}</div>
      )}
    </div>
  )
}
