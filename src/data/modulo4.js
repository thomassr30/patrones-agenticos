export const M4 = [
{
id:'memory', mod:4, name:'Memory', origin:'CoALA (Sumers et al. 2023) · MemGPT (Packer et al. 2023)',
tag:'Gestión de estado a través del tiempo. Uno de los factores más determinantes en producción y casi siempre ausente de los listados de patrones.',
idea:`El modelo no recuerda nada entre llamadas: toda "memoria" es algo que tu sistema guarda y vuelve a poner en el contexto. Se distinguen cuatro tipos. <b>Corto plazo</b>: el historial de la sesión actual. <b>Largo plazo</b>: lo que persiste entre sesiones. Dentro del largo plazo, <b>episódica</b> (interacciones concretas: "el 12 de nov. el usuario pidió X y falló por Y") y <b>semántica</b> (hechos destilados: "el usuario prefiere informes en Word", "el servidor de QA es qa-lab-02"). La parte difícil no es guardar, sino decidir qué guardar, cuándo recuperarlo y cuándo olvidar.`,
tipos:[['Corto plazo','Historial de la sesión actual','La lista de mensajes de esta conversación.'],['Largo plazo','Persistencia entre sesiones','Archivo o BD que sobrevive al cierre.'],['Episódica','Interacciones concretas','"El deploy del 12/11 falló por la migración V27."'],['Semántica','Hechos y conocimiento destilado','"Los deploys a prod requieren ventana del viernes."']],
como:['<b>Escribir</b>: al final de la sesión (o en caliente), extraer hechos y episodios relevantes.','<b>Almacenar</b>: semántica en clave-valor o documentos; episódica con fecha y embeddings.','<b>Recuperar</b>: al inicio o bajo demanda (herramienta <code>recordar(query)</code>).','<b>Mantener</b>: actualizar hechos contradictorios, olvidar lo obsoleto.'],
diag:{nodes:[['s','Sesión actual\n(corto plazo)',0,1,'m'],['x','Extractor\nde memoria',1,0,'g'],['e','Episódica\n(eventos con fecha)',2,0,'d'],['h','Semántica\n(hechos)',2,2,'d'],['r','Recuperación\nal iniciar',1,2,'t']],
edges:[['s','x','al cerrar'],['x','e',''],['x','h',''],['e','r',''],['h','r',''],['r','s','contexto']]},
demo:{input:'Dos sesiones separadas por una semana',steps:[
 {n:'s',k:'user',a:'Sesión 1 (lunes)',t:'"Usa siempre el ambiente qa-lab-02 para pruebas; el 01 está deprecado."'},
 {n:'x',k:'act',a:'Extractor',t:'semántica: {ambiente_pruebas: "qa-lab-02"} · episódica: {fecha: lunes, "migración de ambiente"}'},
 {n:'h',k:'sys',a:'Almacén',t:'Hecho guardado con fuente y fecha.'},
 {n:'r',k:'act',a:'Sesión 2 (lunes siguiente)',t:'Al iniciar, recupera hechos relevantes para "correr pruebas de integración".'},
 {n:'s',k:'out',a:'Agente',t:'Ejecuta en qa-lab-02 sin que el usuario lo repita.'}
]},
code:`class Memoria:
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
    return [{"role": "system", "content": SISTEMA + "\\nContexto previo:\\n" + contexto}]`,
usar:[['Asistentes personales','preferencias y contexto del usuario.'],['Agentes de proyecto','decisiones tomadas, convenciones del repo (CLAUDE.md, AGENTS.md).'],['Soporte','historial del cliente sin preguntar todo de nuevo.'],['Agentes de larga duración','que retoman trabajo días después.']],
noUsar:['Tareas sin estado (una traducción, una clasificación aislada).','Cuando la memoria podría guardar datos sensibles sin consentimiento: diseña qué nunca se guarda.'],
riesgos:['Memoria envenenada: un hecho falso guardado se repite para siempre.','Recuperar demasiado: el contexto se llena de recuerdos irrelevantes.','Privacidad: qué se guarda, quién lo ve, cómo se borra.'],
rel:['compaction','context-offloading','agentic-rag'],
quiz:{q:'"El servidor de QA es qa-lab-02" es memoria…',o:['Episódica','Semántica','De corto plazo'],ok:1,e:'Es un hecho destilado, independiente de cuándo se aprendió: semántica.'}
},
{
id:'compaction', mod:4, name:'Compaction / Context Pruning', origin:'Práctica de la industria · agentes de larga duración',
tag:'Resumir o podar el historial cuando la ventana se llena. Separa un agente de demo de uno que sobrevive sesiones largas.',
idea:`En un bucle agéntico el contexto crece en cada vuelta: pensamientos, llamadas, resultados de herramientas. Tarde o temprano se llena, y antes de eso la calidad ya cae (el modelo atiende peor a lo que está en el medio de contextos largos) y el costo se dispara. <b>Pruning</b> elimina lo prescindible (resultados viejos de herramientas, salidas ya procesadas). <b>Compaction</b> reemplaza un tramo del historial por un resumen que conserva decisiones, estado y pendientes. Se dispara por umbral (p. ej. al 75 % de la ventana).`,
como:['Mide tokens en cada vuelta.','Al pasar el umbral: poda primero lo barato (salidas de herramientas antiguas → "[resultado omitido, ver archivo X]").','Si no basta: resume el tramo antiguo con un prompt que preserve objetivo, decisiones, estado de archivos, errores y pendientes.','Conserva intactos: instrucciones del sistema, objetivo y los últimos N turnos.'],
diag:{nodes:[['c','Contexto\ncreciendo',0,1,'d'],['u','¿> 75 %?',1,1,'g'],['p','Podar\nsalidas viejas',2,0,'t'],['s','Resumir\ntramo antiguo',2,2,'m'],['n','Contexto\ncompacto',3,1,'o']],
edges:[['c','u',''],['u','p','sí'],['p','s','no basta'],['p','n',''],['s','n','']]},
demo:{input:'Usa la demo interactiva para ver la ventana llenarse',steps:[
 {n:'c',k:'sys',a:'Vuelta 38',t:'Contexto: 152.000 / 200.000 tokens (76 %).'},
 {n:'p',k:'act',a:'Poda',t:'Elimina 21 salidas de grep y lecturas ya usadas → 104.000 tokens.'},
 {n:'s',k:'act',a:'Resumen',t:'Turnos 1–30 → "Objetivo: X. Hecho: A, B. Decidido: usar POI. Pendiente: tests de C. Error conocido: locale."'},
 {n:'n',k:'out',a:'Resultado',t:'41.000 tokens. El agente sigue con la tarea sin olvidar las decisiones.'}
]},
code:`UMBRAL = 0.75
RESUMEN = """Resume la conversación para continuar el trabajo. Conserva:
objetivo, decisiones y su porqué, archivos modificados, errores encontrados,
pendientes. Omite exploración que no llevó a nada."""

def compactar(msgs, ventana):
    if tokens(msgs) < UMBRAL * ventana:
        return msgs
    sistema, cuerpo, recientes = msgs[0], msgs[1:-8], msgs[-8:]
    # 1) pruning barato: salidas de herramientas viejas
    cuerpo = [podar(m) if m["role"] == "tool" else m for m in cuerpo]
    if tokens([sistema, *cuerpo, *recientes]) < UMBRAL * ventana:
        return [sistema, *cuerpo, *recientes]
    # 2) compaction: resumen del tramo antiguo
    resumen = llm(RESUMEN, cuerpo)
    return [sistema, {"role": "user", "content": f"[Resumen previo]\\n{resumen}"},
            *recientes]`,
usar:[['Agentes de código','sesiones de horas.'],['Chats de soporte largos','con muchas idas y vueltas.'],['Cualquier bucle ReAct','con herramientas que devuelven mucho texto.']],
noUsar:['Conversaciones cortas: resumir pierde detalle sin necesidad.'],
riesgos:['El resumen pierde el detalle crítico (un nombre de archivo, un número de línea). Combínalo con Context Offloading.','Compactar demasiado tarde: la calidad ya había caído.','Resúmenes de resúmenes que se degradan.'],
rel:['context-offloading','memory','subagents','react'],
special:'compact',
quiz:{q:'¿Qué se conserva siempre intacto al compactar?',o:['Todas las salidas de herramientas','Instrucciones del sistema, objetivo y los turnos recientes','Solo el último mensaje'],ok:1,e:'Se poda y resume el tramo antiguo; lo reciente y las instrucciones se mantienen.'}
},
{
id:'context-offloading', mod:4, name:'Context Offloading', origin:'Práctica de la industria · "scratchpad en disco"',
tag:'Sacar estado a archivos o almacenamiento externo y dejar solo referencias en el contexto.',
idea:`En vez de mantener todo en la ventana, el agente escribe en archivos su plan, notas, resultados intermedios y datos grandes, y conserva en contexto solo la ruta y un resumen de una línea. Cuando lo necesita, vuelve a leer la parte precisa. Funciona como la libreta de un ingeniero: no memorizas el log de 5 MB, lo guardas y anotas "error en línea 4.210". Combinado con Compaction, permite sesiones que en la práctica no tienen límite de largo, y el estado sobrevive incluso a un reinicio.`,
como:['Las salidas grandes de herramientas se guardan en archivo; al modelo vuelve ruta + tamaño + extracto.','El agente mantiene un PLAN.md / NOTAS.md / PROGRESO.md que actualiza.','Herramientas de lectura acotada: leer líneas X–Y, buscar en archivo.','Al reanudar (o tras compactar), el agente relee sus notas.'],
diag:{nodes:[['m','Agente\n(contexto pequeño)',0,1,'m'],['f1','PLAN.md',1,0,'d'],['f2','resultado_sql.csv\n(48 MB)',2,1,'d'],['f3','NOTAS.md',1,2,'d'],['r','Referencias\nen contexto',3,1,'o']],
edges:[['m','f1','escribe'],['m','f2','guarda'],['m','f3','anota'],['f2','r','ruta + resumen'],['r','m','']]},
demo:{input:'Consulta que devuelve 300.000 filas',steps:[
 {n:'m',k:'act',a:'Agente',t:'sql("SELECT * FROM resultados WHERE año=2026")'},
 {n:'f2',k:'sys',a:'Runtime',t:'Salida 48 MB → guardada en /work/resultado_sql.csv'},
 {n:'r',k:'obs',a:'Al contexto vuelve',t:'"300.112 filas, 14 columnas, guardado en /work/resultado_sql.csv. Primeras 5 filas: …" (~300 tokens)'},
 {n:'f3',k:'act',a:'Agente',t:'Anota en NOTAS.md: "outliers en columna ph, filas 18.220–18.240".'},
 {n:'m',k:'out',a:'Más tarde',t:'Lee solo esas 20 filas cuando las necesita. Nunca cargó 48 MB al contexto.'}
]},
code:`LIMITE = 4000  # caracteres que se devuelven directo

def con_offloading(tool_fn):
    def wrapper(**kwargs):
        out = tool_fn(**kwargs)
        texto = out if isinstance(out, str) else json.dumps(out, default=str)
        if len(texto) <= LIMITE:
            return texto
        ruta = WORK / f"{tool_fn.__name__}_{uuid4().hex[:6]}.txt"
        ruta.write_text(texto)
        return (f"Salida de {len(texto):,} caracteres guardada en {ruta}. "
                f"Extracto:\\n{texto[:800]}\\n…\\n"
                "Usa leer_archivo(ruta, desde, hasta) o buscar_en_archivo().")
    return wrapper

sql = con_offloading(sql)

SISTEMA += """Mantén /work/PLAN.md y /work/NOTAS.md actualizados.
Antes de continuar una tarea, léelos."""`,
usar:[['Análisis de datos','resultados grandes en CSV, no en contexto.'],['Agentes de código','plan y progreso en archivos.'],['Tareas de varios días','el estado sobrevive reinicios.'],['Coordinación','los archivos son también la pizarra de un Blackboard.']],
noUsar:['Si los datos son pequeños y se usan enseguida: escribir y leer agrega pasos innecesarios.'],
riesgos:['El agente olvida que existe el archivo: pide releer notas en el sistema y tras compactar.','Archivos con datos sensibles sin limpieza al final de la sesión.'],
rel:['compaction','blackboard','memory','subagents'],
quiz:{q:'¿Qué queda en el contexto con Context Offloading?',o:['Todo el contenido, comprimido','Referencias (ruta) y un resumen breve','Nada'],ok:1,e:'El contenido vive afuera; el contexto guarda punteros y extractos.'}
}
];
