// CalidadTest.java — se ejecuta con: mvn test (JUnit 5)
class CalidadTest {
    static final String JUEZ = """
        Evalúa la RESPUESTA frente a la REFERENCIA.
        Fidelidad (1-5): 5 = todo lo afirmado está en la referencia;
                         3 = un detalle no respaldado; 1 = contradice la referencia.
        Primero razona en 'analisis', luego da 'puntaje'. JSON.""";

    record Veredicto(String analisis, double puntaje) {}

    @Test
    void fidelidadNoRetrocede() {
        List<Caso> casos = cargar("evals/casos.jsonl");
        double media = casos.stream().mapToDouble(c -> {
            String salida = sistema.responder(c.entrada());
            return llm.call(Req.of(JUEZ + "\nRESPUESTA:\n" + salida + "\nREFERENCIA:\n" + c.referencia())
                    .model("modelo-juez").temperature(0), Veredicto.class).puntaje();
        }).average().orElse(0);
        assertTrue(media >= 4.3, () -> "Regresión de fidelidad: %.2f".formatted(media));
    }
}
