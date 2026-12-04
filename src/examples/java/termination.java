class CircuitBreaker {
    private final int maxIter = 15, maxRepet = 3;
    private final Duration maxDur = Duration.ofMinutes(2);
    private final double maxUsd = 0.50;
    private final Instant t0 = Instant.now();
    private final Deque<String> ultimas = new ArrayDeque<>();
    private int iter;
    private double usd;

    void check(ReAct.Step paso, double costo) {
        iter++;
        usd += costo;
        ultimas.addLast(firma(paso));
        if (ultimas.size() > maxRepet) ultimas.removeFirst();
        if (iter > maxIter) throw new Corte("iteraciones");
        if (Duration.between(t0, Instant.now()).compareTo(maxDur) > 0) throw new Corte("tiempo");
        if (usd > maxUsd) throw new Corte("presupuesto");
        if (ultimas.size() == maxRepet && new HashSet<>(ultimas).size() == 1)
            throw new Corte("repetición sin progreso");
    }
}

// Uso:
// try {
//     resultado = new ReAct().react(llm, tarea, TOOLS, 50, breaker::check);
// } catch (Corte c) {
//     resultado = fallback(tarea, c.getMessage());   // ver Escalation / Fallback
// }
