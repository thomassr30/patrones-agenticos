package agentes

type CircuitBreaker struct {
	MaxIter, MaxRepet int
	MaxDur            time.Duration
	MaxUSD            float64
	t0                time.Time
	iter              int
	usd               float64
	ultimas           []string
}

func NewBreaker() *CircuitBreaker {
	return &CircuitBreaker{MaxIter: 15, MaxRepet: 3, MaxDur: 2 * time.Minute, MaxUSD: 0.5, t0: time.Now()}
}

func (b *CircuitBreaker) Check(paso Step, costo float64) error {
	b.iter++
	b.usd += costo
	b.ultimas = append(b.ultimas, firma(paso))
	if len(b.ultimas) > b.MaxRepet {
		b.ultimas = b.ultimas[1:]
	}
	switch {
	case b.iter > b.MaxIter:
		return Corte("iteraciones")
	case time.Since(b.t0) > b.MaxDur:
		return Corte("tiempo")
	case b.usd > b.MaxUSD:
		return Corte("presupuesto")
	case len(b.ultimas) == b.MaxRepet && todasIguales(b.ultimas):
		return Corte("repetición sin progreso")
	}
	return nil
}

func Resolver(ctx context.Context, tarea string) (string, error) {
	res, err := ReAct(ctx, tarea, ReActOpts{Tools: Tools, MaxPasos: 50, OnStep: NewBreaker().Check})
	var c Corte
	if errors.As(err, &c) {
		return fallback(ctx, tarea, string(c)) // ver Escalation / Fallback
	}
	return res, err
}
