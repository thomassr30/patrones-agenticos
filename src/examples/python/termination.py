class CircuitBreaker:
    def __init__(self, max_iter=15, max_seg=120, max_usd=0.50, max_repet=3):
        self.lim = dict(iter=max_iter, seg=max_seg, usd=max_usd, rep=max_repet)
        self.t0, self.iter, self.usd, self.ultimas = time.time(), 0, 0.0, []

    def check(self, llamada, costo):
        self.iter += 1; self.usd += costo
        self.ultimas = (self.ultimas + [llamada.firma()])[-self.lim["rep"]:]
        if self.iter > self.lim["iter"]:  raise Corte("iteraciones")
        if time.time() - self.t0 > self.lim["seg"]: raise Corte("tiempo")
        if self.usd > self.lim["usd"]:    raise Corte("presupuesto")
        if len(self.ultimas) == self.lim["rep"] and len(set(self.ultimas)) == 1:
            raise Corte("repetición sin progreso")

try:
    resultado = react(tarea, on_step=breaker.check)
except Corte as c:
    resultado = fallback(tarea, motivo=str(c))   # ver Escalation / Fallback
