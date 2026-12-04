class Memoria:
    def __init__(self, db):
        self.db = db
    def recordar(self, consulta, k=5):
        hechos = self.db.hechos.buscar(consulta, k=k)          # semántica
        episodios = self.db.episodios.buscar(consulta, k=3)    # episódica
        return formatear(hechos, episodios)
    def consolidar(self, transcripcion):
        nuevos = llm(EXTRAER_HECHOS, transcripcion, response_format=Hechos)
        for h in nuevos.hechos:
            previo = self.db.hechos.get(h.clave)
            if previo and previo.valor != h.valor:
                h.nota = f"antes: {previo.valor}"              # conserva historia
            self.db.hechos.upsert(h)
        self.db.episodios.add(resumir(transcripcion), fecha=hoy())

def iniciar_sesion(usuario, primer_msg):
    contexto = mem.recordar(primer_msg)
    return [{"role": "system", "content": SISTEMA + "\nContexto previo:\n" + contexto}]
