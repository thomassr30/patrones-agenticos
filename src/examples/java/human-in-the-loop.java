class EmisionCertificados {
    String emitir(String runId) {
        Estado estado = checkpoints.load(runId).orElse(new Estado("generar"));
        if (estado.paso().equals("generar")) {
            estado.setBorradores(resultadosValidados().stream().map(this::generar).toList());
            estado.setPaso("revision");
            checkpoints.save(runId, estado);
            notificarRevisor(runId, estado.borradores());
            return "PAUSADO";                                  // el proceso termina aquí
        }
        if (estado.paso().equals("revision")) {
            Decision decision = revisiones.get(runId);         // llega por webhook/UI
            decision.correcciones().forEach((idx, nota) ->
                estado.borradores().set(idx, corregir(estado.borradores().get(idx), nota)));
            estado.setPaso("firmar");
            checkpoints.save(runId, estado);
        }
        if (estado.paso().equals("firmar")) {
            firmarYEnviar(runId, estado.borradores());         // idempotente por runId
            return "ENVIADO";
        }
        return estado.paso();
    }
}
