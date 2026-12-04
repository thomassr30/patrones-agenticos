class Escalation {
    record Clasif(String categoria, String via) {}

    Clasif clasificar(Llm llm, String texto) {
        for (String modelo : List.of("modelo-principal", "modelo-alternativo")) {
            try {
                Resultado r = conReintentos(2, Duration.ofSeconds(2),
                    () -> llm.call(Req.of(texto).model(modelo), Resultado.class));
                if (r.confianza() >= 0.75) return new Clasif(r.categoria(), "llm:" + modelo);
                log.info("confianza baja modelo={} conf={}", modelo, r.confianza());
            } catch (TimeoutException | OverloadedException | RateLimitException e) {
                log.warn("fallo técnico modelo={} error={}", modelo, e.getMessage());
            }
        }
        Optional<String> regla = reglasExactas(texto);             // determinista
        if (regla.isPresent()) return new Clasif(regla.get(), "regla");
        colaHumana.put(texto);
        return new Clasif("pendiente", "humano");
    }
}
