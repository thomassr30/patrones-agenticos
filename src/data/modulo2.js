export const M2 = [
{
id:'router', mod:2, name:'Router & Specialist', origin:'Routing · Anthropic',
tag:'Un clasificador dirige cada consulta al especialista adecuado. Clasifica y despacha una sola vez; no retiene el control.',
idea:`Un primer paso (un LLM pequeño, un clasificador o incluso reglas) decide la categoría de la entrada y la envía a un especialista con su propio prompt, herramientas y quizá modelo. El router no vuelve a intervenir. Ventaja: cada especialista tiene un prompt corto y enfocado, y puedes mandar lo fácil a un modelo barato. El fallo típico no está en el modelo sino en las categorías: fronteras mal definidas entre especialistas.`,
como:['Define categorías mutuamente excluyentes, con ejemplos de cada una y una categoría "otro".','El router clasifica (salida estructurada: categoría + confianza).','Despacha al especialista; el router se retira.','Si la confianza es baja → categoría por defecto o humano.'],
diag:{nodes:[['u','Consulta',0,1,'u'],['r','Router\n(modelo pequeño)',1,1,'g'],['a','Soporte\ntécnico',2,0,'m'],['b','Facturación',2,1,'m'],['c','Normativa\n(RAG)',2,2,'m'],['o','Respuesta',3,1,'o']],
edges:[['u','r',''],['r','a',''],['r','b',''],['r','c',''],['a','o',''],['b','o',''],['c','o','']]},
demo:{input:'"Me cobraron dos veces el análisis de suelo"',steps:[
 {n:'u',k:'user',a:'Consulta',t:'Me cobraron dos veces el análisis de suelo de la orden 8812.'},
 {n:'r',k:'think',a:'Router',t:'{"categoria":"facturacion","confianza":0.93}'},
 {n:'b',k:'act',a:'Especialista',t:'Prompt de facturación + herramientas: buscar_orden, emitir_nota_credito.'},
 {n:'b',k:'act',a:'Especialista',t:'buscar_orden(8812) → 2 cargos de $45.000 el mismo día.'},
 {n:'o',k:'out',a:'Respuesta',t:'Confirmado el doble cargo; se generó solicitud de nota de crédito (pendiente de aprobación).'}
]},
code:`CATEGORIAS = {
  "soporte":     "Errores, caídas, accesos, problemas técnicos del sistema.",
  "facturacion": "Cobros, pagos, notas de crédito, órdenes de compra.",
  "normativa":   "Procedimientos, plazos legales, requisitos de muestras.",
  "otro":        "Cualquier otra cosa."}

def router(consulta):
    r = llm_pequeño(f"Clasifica en una de {list(CATEGORIAS)}.\\n"
                    f"Definiciones: {CATEGORIAS}\\nConsulta: {consulta}",
                    response_format=Clasificacion)   # {categoria, confianza}
    if r.confianza < 0.7:
        r.categoria = "otro"
    return ESPECIALISTAS[r.categoria](consulta)      # el router se retira`,
usar:[['Mesa de ayuda','soporte, facturación, normativa, RR.HH.'],['Ahorro de costos','preguntas simples a un modelo barato, complejas a uno grande.'],['Multilenguaje o multi-producto','un especialista por dominio.']],
noUsar:['Si las categorías se solapan mucho o una consulta requiere varios especialistas a la vez (usa Orchestrator-Workers).','Si un único prompt maneja bien todo: un router es una llamada y un punto de fallo más.'],
riesgos:['Fronteras difusas: "no puedo pagar porque el sistema da error" ¿es soporte o facturación? Define reglas de desempate.','Sin categoría "otro": todo se fuerza a una categoría equivocada.'],
rel:['handoff','orchestrator-workers','prompt-chaining'],
special:'router',
quiz:{q:'¿Dónde está casi siempre el error de un Router que falla?',o:['En el modelo clasificador','En las categorías mal definidas','En la latencia'],ok:1,e:'La cheatsheet lo resume: el error está en las categorías, no en el modelo.'}
},
{
id:'handoff', mod:2, name:'Handoff', origin:'OpenAI Agents SDK · MAF',
tag:'Transferencia dinámica de control: el agente activo decide a quién pasar la tarea. Quien recibe el control lo retiene.',
idea:`Cada agente tiene, entre sus herramientas, funciones como <code>transferir_a_facturacion()</code>. Cuando el agente activo detecta que la conversación ya no es de su dominio, la transfiere, junto con el historial, y el nuevo agente pasa a ser el que conversa con el usuario. A diferencia del Router, no hay un clasificador central que despache una vez: la decisión se toma en runtime, en cualquier punto, por el agente que tiene el control. Y a diferencia de Prompt Chaining, el orden no está fijado de antemano. Es la idea central del experimento <b>Swarm</b> de OpenAI.`,
como:['Cada agente declara a quién puede transferir (grafo de handoffs).','El handoff es una herramienta: el modelo la llama cuando corresponde.','El runtime cambia el agente activo y le pasa el historial (completo o filtrado).','El nuevo agente continúa la conversación con el usuario.'],
diag:{nodes:[['u','Usuario',0,1,'u'],['t','Agente\nTriage',1,1,'m'],['s','Agente\nSoporte',2,0,'m'],['f','Agente\nFacturación',2,2,'m'],['h','Humano',3,1,'h']],
edges:[['u','t',''],['t','s','handoff'],['s','f','handoff'],['f','h','handoff']]},
demo:{input:'Conversación que cambia de tema',steps:[
 {n:'t',k:'user',a:'Usuario → Triage',t:'No puedo entrar al portal de resultados.'},
 {n:'t',k:'act',a:'Triage',t:'transfer_to_soporte()'},
 {n:'s',k:'act',a:'Soporte (activo)',t:'Reseteo de contraseña enviado. ¿Algo más?'},
 {n:'s',k:'user',a:'Usuario',t:'Sí, y ya que estamos, la última factura vino con el RUT mal.'},
 {n:'s',k:'think',a:'Soporte',t:'No es mi dominio → transfer_to_facturacion() con el historial.'},
 {n:'f',k:'act',a:'Facturación (activo)',t:'Veo la factura 2231 con RUT 76.xxx-2; el correcto termina en -K. Inicio refacturación.'},
 {n:'f',k:'out',a:'Estado',t:'Facturación retiene el control hasta que termine o transfiera de nuevo.'}
]},
code:`soporte = Agent(name="Soporte", instructions="...", tools=[reset_password])
facturacion = Agent(name="Facturación", instructions="...", tools=[refacturar])

def transfer_to_facturacion():
    """Úsala si el usuario habla de cobros, facturas o pagos."""
    return facturacion                       # devolver un Agent = handoff

soporte.tools.append(transfer_to_facturacion)
triage = Agent(name="Triage", tools=[transfer_to_soporte, transfer_to_facturacion])

def run(agente, msgs):
    while True:
        r = llm(agente.instructions, msgs, tools=agente.tools)
        for call in r.tool_calls:
            out = ejecutar(call)
            if isinstance(out, Agent):
                agente = out                 # cambia el agente activo
        if r.es_final:
            return agente, r.text`,
usar:[['Atención al cliente conversacional','temas que cambian a mitad de la conversación.'],['Escalado a humano','como un handoff más del grafo.'],['Flujos con especialistas pares','sin jerarquía central.']],
noUsar:['Si siempre se sigue el mismo orden: Prompt Chaining.','Si necesitas una visión global que combine resultados de varios agentes: Orchestrator-Workers.'],
riesgos:['Ping-pong: A transfiere a B y B devuelve a A. Limita transferencias por conversación.','Pérdida de contexto si el historial se filtra mal al transferir.'],
rel:['router','orchestrator-workers','human-in-the-loop'],
quiz:{q:'Tras un handoff, ¿quién tiene el control?',o:['El agente que transfirió','El agente que recibe','Un orquestador central'],ok:1,e:'Quien recibe el control lo retiene hasta terminar o transferir de nuevo.'}
},
{
id:'orchestrator-workers', mod:2, name:'Orchestrator-Workers', origin:'Anthropic · MAF Magentic · Magentic-One (MSR 2024)',
tag:'Un agente central descompone la tarea dinámicamente, delega en workers y sintetiza. Mantiene el control todo el proceso.',
idea:`El orquestador recibe la tarea, decide en runtime en qué subtareas dividirla (no están fijadas en código), lanza workers para cada una, lee sus resultados, decide si hace falta más trabajo y al final sintetiza. Frente al Router, que clasifica y se retira, el orquestador coordina de forma continua. Es el multi-agente más flexible y también el más caro: el manager LLM se invoca entre cada ejecución. En MAF se llama <b>Magentic</b>.`,
como:['El orquestador analiza la tarea y crea subtareas (número y tipo variables).','Lanza workers (en paralelo cuando son independientes) con instrucciones acotadas.','Recibe resultados resumidos, actualiza su plan (ledger de progreso).','Repite hasta completar; sintetiza la respuesta final.'],
diag:{nodes:[['u','Tarea',0,1,'u'],['o','Orquestador',1,1,'m'],['w1','Worker\nbúsqueda',2,0,'t'],['w2','Worker\ncódigo',2,1,'t'],['w3','Worker\nanálisis',2,2,'t'],['s','Síntesis',3,1,'o']],
edges:[['u','o',''],['o','w1',''],['o','w2',''],['o','w3',''],['w1','o',''],['w2','o',''],['w3','o',''],['o','s','']]},
demo:{input:'Agregar exportación a Excel en 3 módulos del sistema',steps:[
 {n:'o',k:'think',a:'Orquestador',t:'Exploro primero: ¿qué módulos tienen exportación hoy y con qué librería?'},
 {n:'w1',k:'act',a:'Worker búsqueda',t:'Resumen: módulo A usa Apache POI, B y C no exportan.'},
 {n:'o',k:'think',a:'Orquestador',t:'Plan: crear util común con POI, luego adaptar B y C en paralelo.'},
 {n:'w2',k:'act',a:'Worker código',t:'ExcelExporter.java creado + tests.'},
 {n:'w2',k:'act',a:'Workers B y C',t:'Endpoints /exportar agregados en paralelo.'},
 {n:'w3',k:'act',a:'Worker análisis',t:'Revisión: C no escapa fórmulas (riesgo de CSV/Excel injection).'},
 {n:'o',k:'think',a:'Orquestador',t:'Nueva subtarea no prevista: sanitizar celdas que empiezan con =, +, -, @.'},
 {n:'s',k:'out',a:'Síntesis',t:'3 módulos exportan, 1 util compartido, 1 riesgo corregido. 11 llamadas al orquestador.'}
]},
code:`def orquestador(tarea, max_rondas=8):
    ledger = {"tarea": tarea, "hecho": [], "pendiente": []}
    for ronda in range(max_rondas):
        plan = llm_grande(f"Estado: {ledger}\\n¿Qué subtareas lanzar ahora? "
                          "JSON [{tipo, instruccion}] o [] si terminaste.")
        if not plan.subtareas:
            break
        with ThreadPoolExecutor() as ex:
            res = ex.map(lambda s: WORKERS[s.tipo](s.instruccion), plan.subtareas)
        ledger["hecho"] += [resumir(r, 500) for r in res]   # solo resúmenes
    return llm_grande(f"Sintetiza la respuesta final: {ledger}")`,
usar:[['Cambios de código en varios archivos','no sabes cuántos hasta explorar.'],['Investigación abierta','varias fuentes y ángulos.'],['Tareas complejas de análisis','donde aparecen subtareas imprevistas.']],
noUsar:['Si las subtareas son siempre las mismas: Parallelization (sectioning) o Prompt Chaining, mucho más baratos.','Tareas simples: el overhead de coordinación es enorme.'],
riesgos:['El más caro de los multi-agente.','El orquestador pierde el hilo si recibe resultados crudos enormes: exige resúmenes a los workers.','Workers duplicando trabajo por instrucciones ambiguas.'],
rel:['router','subagents','parallelization','planning'],
quiz:{q:'¿Qué diferencia al orquestador de un Router?',o:['Usa un modelo más grande','Coordina de forma continua y sintetiza; el router se retira tras despachar','Solo funciona en paralelo'],ok:1,e:'El router clasifica una vez y se retira. El orquestador mantiene el control y decide subtareas dinámicamente.'}
},
{
id:'parallelization', mod:2, name:'Parallelization', origin:'Anthropic · MAF Concurrent',
tag:'Sectioning: subtareas independientes en simultáneo. Voting: la misma tarea varias veces, agregando resultados.',
idea:`Dos variantes. <b>Sectioning</b>: partes la tarea en piezas independientes y las ejecutas a la vez (revisar seguridad, rendimiento y estilo de un PR en tres llamadas simultáneas). <b>Voting</b>: la misma tarea N veces y agregas (como Self-Consistency, o varios revisores buscando vulnerabilidades). Reduce latencia drásticamente. El coste oculto: las ramas no se conocen entre sí y pueden contradecirse, por lo que casi siempre exige una síntesis posterior o, mejor aún, un coordinador que evite colisiones. Nota: <i>Swarm</i> no es este patrón (ver Nomenclatura).`,
como:['Identifica subtareas sin dependencias entre sí.','Lánzalas en paralelo (asyncio, threads, MAF Concurrent).','Espera todas (o las primeras k, con timeout).','Agrega: síntesis LLM, votación o reglas.'],
diag:{nodes:[['u','Entrada',0,1,'u'],['a','Seguridad',1,0,'m'],['b','Rendimiento',1,1,'m'],['c','Estilo',1,2,'m'],['s','Síntesis /\nagregador',2,1,'g'],['o','Informe',3,1,'o']],
edges:[['u','a',''],['u','b',''],['u','c',''],['a','s',''],['b','s',''],['c','s',''],['s','o','']]},
demo:{input:'Revisar un Pull Request de 600 líneas',steps:[
 {n:'a',k:'act',a:'Rama seguridad (t=0s)',t:'SQL concatenado en ReporteDAO.java:88 → inyección.'},
 {n:'b',k:'act',a:'Rama rendimiento (t=0s)',t:'N+1 queries en listarMuestras().'},
 {n:'c',k:'act',a:'Rama estilo (t=0s)',t:'Sugiere extraer el SQL a un método "para legibilidad".'},
 {n:'s',k:'warn',a:'Conflicto',t:'Estilo propone mover el SQL tal cual; seguridad pide reescribirlo con PreparedStatement.'},
 {n:'s',k:'sys',a:'Síntesis',t:'Prioriza seguridad > rendimiento > estilo y fusiona las sugerencias.'},
 {n:'o',k:'out',a:'Informe',t:'Latencia ≈ la rama más lenta (9 s) en vez de la suma (24 s).'}
]},
code:`import asyncio

REVISORES = {"seguridad": P_SEG, "rendimiento": P_REND, "estilo": P_ESTILO}

async def revisar(diff):
    tareas = [allm(p + diff) for p in REVISORES.values()]          # sectioning
    res = await asyncio.wait_for(asyncio.gather(*tareas), timeout=60)
    hallazgos = dict(zip(REVISORES, res))
    # Las ramas no se conocen: la síntesis resuelve contradicciones
    return await allm("Fusiona estos hallazgos. Si se contradicen, prioriza "
                      "seguridad > rendimiento > estilo:\\n" + json.dumps(hallazgos))`,
usar:[['Revisión de código o documentos','varios ángulos a la vez.'],['Guardrails en paralelo','un modelo responde mientras otro revisa la entrada.'],['Procesar lotes','100 documentos independientes.'],['Evaluación con múltiples jueces','voting.']],
noUsar:['Si las subtareas dependen unas de otras.','Si varias ramas escriben sobre el mismo recurso (mismo archivo, misma fila) sin coordinación: colisiones.'],
riesgos:['Contradicciones entre ramas.','Rate limits del proveedor al lanzar 50 llamadas a la vez.','Costo: misma cantidad de tokens, solo menos latencia.'],
rel:['self-consistency','orchestrator-workers','blackboard'],
special:'parallel',
quiz:{q:'¿Qué coste oculto tiene Parallelization?',o:['Mayor latencia','Las ramas no se conocen y pueden contradecirse','No se puede usar con LLMs grandes'],ok:1,e:'Por eso casi siempre requiere síntesis posterior o un coordinador.'}
},
{
id:'group-chat', mod:2, name:'Group Chat / Debate', origin:'AutoGen · MAF Group Chat · Du et al. 2023 (multi-agent debate)',
tag:'Varios agentes conversan en un hilo compartido; un orquestador elige quién habla.',
idea:`Todos los agentes ven el mismo historial. Un <i>speaker selector</i> decide el turno: en ronda (round-robin), con un LLM que elige al más adecuado, o con lógica propia. Sirve para debate (un abogado del diablo contra un proponente), para revisión entre roles (arquitecto, seguridad, negocio) y para simular reuniones. El riesgo característico: bucles de cortesía infinita, en los que se validan mutuamente ("¡Excelente punto!") sin converger. Necesita condición de término y roles con incentivos distintos.`,
como:['Define agentes con roles y criterios distintos (no solo nombres distintos).','Elige la política de turno: round-robin, LLM selector o reglas.','Cada turno se agrega al hilo compartido.','Termina por: consenso explícito, palabra clave, máximo de turnos o decisión de un moderador.'],
diag:{nodes:[['m','Moderador\n(selector)',1,0,'g'],['a','Arquitecto',0,1,'m'],['s','Seguridad',1,1,'m'],['n','Negocio',2,1,'m'],['h','Hilo\ncompartido',1,2,'d']],
edges:[['m','a','turno'],['m','s','turno'],['m','n','turno'],['a','h',''],['s','h',''],['n','h','']]},
demo:{input:'¿Exponemos la API de resultados a laboratorios externos?',steps:[
 {n:'a',k:'act',a:'Arquitecto',t:'Propongo un API Gateway con OAuth2 client credentials y rate limiting.'},
 {n:'s',k:'act',a:'Seguridad',t:'Objeción: los resultados son datos sensibles. Exijo mTLS y auditoría por consulta.'},
 {n:'n',k:'act',a:'Negocio',t:'mTLS complica a laboratorios pequeños. ¿Podemos fasear?'},
 {n:'a',k:'act',a:'Arquitecto',t:'Fase 1: OAuth2 + IP allowlist; fase 2: mTLS obligatorio.'},
 {n:'s',k:'warn',a:'Seguridad',t:'"¡Gran propuesta, totalmente de acuerdo!" ← el moderador detecta acuerdo sin criterios nuevos.'},
 {n:'m',k:'sys',a:'Moderador',t:'Pide a Seguridad listar condiciones verificables para aprobar la fase 1.'},
 {n:'h',k:'out',a:'Cierre',t:'Decisión con 3 condiciones explícitas. 7 turnos (máximo 10).'}
]},
code:`agentes = {"arquitecto": P_ARQ, "seguridad": P_SEG, "negocio": P_NEG}

def group_chat(tema, max_turnos=10):
    hilo = [("moderador", tema)]
    for turno in range(max_turnos):
        quien = llm_pequeño(f"¿Quién debe hablar ahora? {list(agentes)}\\n"
                            f"Hilo: {hilo[-6:]}")            # selector LLM
        msg = llm(agentes[quien], hilo)
        hilo.append((quien, msg))
        if "DECISIÓN:" in msg:                            # término explícito
            return hilo
        if es_cortesia_vacia(hilo[-3:]):                  # antibucle
            hilo.append(("moderador", "Sin acuerdos vacíos: lista condiciones "
                                      "verificables o un desacuerdo concreto."))
    return resumir_desacuerdos(hilo)`,
usar:[['Revisión de diseño multi-rol','arquitectura, seguridad, negocio.'],['Debate para mejorar razonamiento','dos posturas, un juez.'],['Lluvia de ideas estructurada','con un crítico que filtra.']],
noUsar:['Si basta con una crítica: Evaluator-Optimizer es más barato.','Si los "roles" son el mismo modelo con el mismo prompt: es teatro, no diversidad.'],
riesgos:['Bucles de cortesía infinita.','El hilo compartido crece rápido: costo y contexto.','Convergencia prematura hacia la opinión del primer agente.'],
rel:['evaluator-optimizer','termination','human-in-the-loop'],
quiz:{q:'¿Cuál es el riesgo típico de Group Chat?',o:['Falta de paralelismo','Bucles de cortesía: se validan sin converger','Requiere sandbox'],ok:1,e:'Hay que forzar criterios de término y roles con incentivos distintos.'}
},
{
id:'evaluator-optimizer', mod:2, name:'Evaluator-Optimizer', origin:'Anthropic · Building Effective Agents',
tag:'Un agente genera, otro critica, se itera. Es Reflection con los roles en agentes distintos, lo que evita el autoengaño.',
idea:`El <b>optimizer</b> produce una solución; el <b>evaluator</b>, con otro prompt (y a veces otro modelo), la evalúa contra una rúbrica y devuelve feedback accionable. Se itera hasta aprobar o agotar intentos. Al separar roles, el evaluador no tiene el sesgo de "defender" lo que escribió. Pero sin rúbrica clara el evaluador es tan complaciente como el generador.`,
como:['Escribe una rúbrica con criterios verificables y un umbral.','Optimizer genera.','Evaluator puntúa por criterio y devuelve qué corregir.','Optimizer corrige solo lo señalado. Repite con máximo de iteraciones.'],
diag:{nodes:[['u','Tarea',0,1,'u'],['g','Optimizer\n(genera)',1,1,'m'],['e','Evaluator\n(rúbrica)',2,1,'g'],['o','Salida\naprobada',3,1,'o']],
edges:[['u','g',''],['g','e','propuesta'],['e','g','feedback'],['e','o','≥ umbral']]},
demo:{input:'Redactar la sección "Decisiones de arquitectura" de un documento formal',steps:[
 {n:'g',k:'act',a:'Optimizer v1',t:'Texto con 3 decisiones: base de datos, autenticación, despliegue.'},
 {n:'e',k:'obs',a:'Evaluator',t:'Contexto 2/2 · Alternativas descartadas 0/2 · Consecuencias 1/2 · Total 3/6 ✗'},
 {n:'g',k:'act',a:'Optimizer v2',t:'Agrega alternativas evaluadas y por qué se descartaron.'},
 {n:'e',k:'obs',a:'Evaluator',t:'Total 5/6 · falta consecuencia negativa en "despliegue".'},
 {n:'g',k:'act',a:'Optimizer v3',t:'Agrega: "dependencia del clúster on-premise para escalar".'},
 {n:'o',k:'out',a:'Aprobada',t:'6/6 en la iteración 3.'}
]},
code:`RUBRICA = [
  ("contexto",      "¿Explica el problema que motivó la decisión?"),
  ("alternativas",  "¿Nombra al menos una alternativa y por qué se descartó?"),
  ("consecuencias", "¿Incluye una consecuencia negativa o trade-off?")]

def evaluator_optimizer(tarea, max_iter=4, umbral=6):
    propuesta = llm(OPTIMIZER, tarea)
    for i in range(max_iter):
        ev = llm(EVALUATOR.format(rubrica=RUBRICA), propuesta,
                 response_format=Evaluacion)      # {puntos, por_criterio, corregir}
        if ev.puntos >= umbral:
            return propuesta
        propuesta = llm(OPTIMIZER, f"{tarea}\\nCorrige SOLO esto: {ev.corregir}"
                                    f"\\nVersión anterior:\\n{propuesta}")
    return propuesta, ev   # devuelve también la última evaluación`,
usar:[['Documentación formal','con criterios de calidad explícitos.'],['Traducción literaria o técnica','con evaluador de matices.'],['Generación de SQL o código','evaluador ejecuta y revisa.'],['Búsqueda iterativa','el evaluador decide si falta información.']],
noUsar:['Si no puedes escribir criterios claros de "bueno".','Si la primera versión ya cumple en la mayoría de casos: mide antes de agregar iteraciones.'],
riesgos:['Evaluador complaciente sin rúbrica.','Oscilación: corrige A, rompe B, corrige B, rompe A. Pide cambios mínimos.'],
rel:['reflection','llm-judge','termination'],
quiz:{q:'¿Qué ventaja tiene sobre Reflection?',o:['Es más barato','Separa roles y evita el autoengaño del generador','No necesita rúbrica'],ok:1,e:'Pero sigue necesitando rúbrica: sin ella el evaluador también es complaciente.'}
},
{
id:'llm-judge', mod:2, name:'LLM-as-a-Judge', origin:'Zheng et al. 2023 (MT-Bench)',
tag:'Modelo que evalúa salidas contra una rúbrica explícita. Hace viable Evaluator-Optimizer, y también sirve solo para testing y CI.',
idea:`Un LLM recibe una salida (y a veces una referencia) y devuelve una puntuación con justificación siguiendo una rúbrica. Es la pieza que permite evaluar sistemas de IA a escala: no puedes revisar 2.000 respuestas a mano en cada cambio de prompt. Usado solo, convierte la calidad de tu agente en un test automatizable que corre en CI. Tiene sesgos conocidos: posición (prefiere la primera opción), longitud (prefiere respuestas largas) y autopreferencia (prefiere textos de su propio modelo).`,
como:['Arma un dataset de casos (entrada + referencia o criterios).','Escribe una rúbrica con escala definida (1–5 con descripción de cada nivel) o binaria.','Pide razonamiento antes del veredicto y salida estructurada.','Calibra: compara con 50–100 juicios humanos y ajusta.','Integra en CI: falla el pipeline si la media baja de un umbral.'],
diag:{nodes:[['d','Dataset\nde casos',0,1,'d'],['s','Sistema\nbajo prueba',1,1,'m'],['j','Juez LLM\n+ rúbrica',2,1,'g'],['r','Reporte CI\n(pasa / falla)',3,1,'o']],
edges:[['d','s','entradas'],['s','j','salidas'],['d','j','referencias'],['j','r','puntajes']]},
demo:{input:'Pipeline de CI tras cambiar el prompt del asistente',steps:[
 {n:'d',k:'sys',a:'Dataset',t:'120 preguntas reales anonimizadas, con respuesta de referencia.'},
 {n:'s',k:'act',a:'Sistema',t:'Genera 120 respuestas con el prompt nuevo (v14).'},
 {n:'j',k:'act',a:'Juez',t:'Caso 37: "Fidelidad 2/5: inventa un plazo que no está en la referencia."'},
 {n:'j',k:'sys',a:'Mitigación de sesgo',t:'Comparaciones A/B evaluadas en ambos órdenes; si cambia el ganador → empate.'},
 {n:'r',k:'warn',a:'CI',t:'Fidelidad media 4,1 (v13: 4,5) < umbral 4,3 → PR bloqueado.'},
 {n:'r',k:'out',a:'Resultado',t:'Se detecta la regresión antes de producción.'}
]},
code:`JUEZ = """Evalúa la RESPUESTA frente a la REFERENCIA.
Fidelidad (1-5): 5 = todo lo afirmado está en la referencia;
                 3 = un detalle no respaldado; 1 = contradice la referencia.
Primero razona en 'analisis', luego da 'puntaje'. JSON."""

def test_calidad():
    casos = cargar("evals/casos.jsonl")
    puntajes = []
    for c in casos:
        salida = sistema(c["entrada"])
        v = llm(JUEZ, {"respuesta": salida, "referencia": c["referencia"]},
                model="modelo-juez", temperature=0, response_format=Veredicto)
        puntajes.append(v.puntaje)
    media = sum(puntajes) / len(puntajes)
    assert media >= 4.3, f"Regresión de fidelidad: {media:.2f}"`,
usar:[['Regresión de prompts en CI','cada cambio de prompt se mide.'],['Comparar modelos','antes de migrar a uno más barato.'],['Monitoreo en producción','muestrear 1 % del tráfico y puntuar.'],['Componente de Evaluator-Optimizer','el juez es el evaluador.']],
noUsar:['Como única verdad para decisiones críticas sin calibración humana.','Cuando existe una métrica exacta (el test pasa, el JSON valida): úsala, es gratis y no tiene sesgos.'],
riesgos:['Sesgos de posición, longitud y autopreferencia.','Rúbricas vagas ("¿es buena?") producen puntajes ruidosos.','Juez y sistema del mismo modelo: ciegos a los mismos errores.'],
rel:['evaluator-optimizer','reflection','guardrails'],
quiz:{q:'¿Cómo mitigas el sesgo de posición del juez?',o:['Subiendo la temperatura','Evaluando A/B en ambos órdenes','Usando respuestas más largas'],ok:1,e:'Si el ganador cambia al invertir el orden, el juicio no es confiable (empate).'}
},
{
id:'subagents', mod:2, name:'Subagentes', origin:'Aislamiento de contexto · práctica de la industria',
tag:'Delegar en instancias con ventana propia para que la exploración ruidosa no contamine el hilo principal.',
idea:`Un subagente es una instancia nueva del modelo con su propio contexto vacío, una instrucción concreta y quizá un set de herramientas reducido. Explora (lee 40 archivos, hace 15 búsquedas) y devuelve solo un resumen de 300 palabras. El agente principal nunca ve el ruido. En la práctica, es la razón principal para usar multi-agente: no la "especialización de roles", sino proteger la ventana de contexto del hilo principal, que es el recurso más escaso.`,
como:['El agente principal detecta una subtarea de exploración costosa.','Lanza un subagente con: objetivo, herramientas permitidas, formato y tamaño de la respuesta.','El subagente trabaja en su propio contexto (que se descarta al terminar).','Devuelve un resumen compacto; el principal continúa.'],
diag:{nodes:[['p','Agente principal\n(contexto limpio)',0,1,'m'],['s1','Subagente 1\n(40 archivos)',1,0,'t'],['s2','Subagente 2\n(15 búsquedas)',1,2,'t'],['r','Resúmenes\n(~300 palabras)',2,1,'d'],['o','Continúa\nel trabajo',3,1,'o']],
edges:[['p','s1','delegar'],['p','s2','delegar'],['s1','r',''],['s2','r',''],['r','p',''],['p','o','']]},
demo:{input:'"¿Dónde se valida el formato de las muestras en este repo?"',steps:[
 {n:'p',k:'think',a:'Principal',t:'Explorar el repo llenaría mi contexto. Delego.'},
 {n:'s1',k:'act',a:'Subagente',t:'grep "validar" → 63 coincidencias, lee 22 archivos, ~85.000 tokens en SU contexto.'},
 {n:'r',k:'obs',a:'Resumen devuelto',t:'MuestraValidator.java (reglas), usado en 3 controllers; la validación de fecha está duplicada en ImportService.'},
 {n:'p',k:'sys',a:'Contexto del principal',t:'+450 tokens en lugar de +85.000.'},
 {n:'o',k:'out',a:'Principal',t:'Propone unificar la validación de fecha en MuestraValidator.'}
]},
code:`def lanzar_subagente(objetivo, tools, max_palabras=300):
    sub_ctx = [{"role": "user", "content":
        f"{objetivo}\\nResponde en ≤{max_palabras} palabras con rutas y "
        "líneas concretas. No incluyas contenido completo de archivos."}]
    resultado = react_loop(sub_ctx, tools=tools, max_pasos=25)  # su propia ventana
    return resultado.final_text        # el sub_ctx se descarta

# Expuesto al agente principal como una herramienta más:
TOOLS_PRINCIPAL = [editar_archivo, correr_tests,
    tool(lanzar_subagente, desc="Úsala para exploraciones que leerían muchos archivos")]`,
usar:[['Exploración de codebases','buscar dónde está algo.'],['Investigación web','leer 20 páginas, devolver hallazgos.'],['Revisión independiente','un subagente sin el sesgo del contexto principal revisa el trabajo.'],['Tareas paralelas aisladas','cada una en su ventana.']],
noUsar:['Si la subtarea necesita todo el contexto que el principal ya tiene: tendrías que copiarlo y no ganas nada.','Tareas cortas: crear el subagente cuesta más que hacerlas.'],
riesgos:['Resúmenes que omiten justo el detalle importante: pide rutas, líneas y evidencias.','Subagentes que vuelven a delegar sin límite: fija la profundidad.'],
rel:['orchestrator-workers','compaction','context-offloading'],
quiz:{q:'Según la cheatsheet, ¿cuál es la razón principal para usar multi-agente en la práctica?',o:['Especializar roles','Aislar contexto para no contaminar el hilo principal','Usar modelos distintos'],ok:1,e:'El contexto es el recurso más escaso; los subagentes lo protegen.'}
},
{
id:'blackboard', mod:2, name:'Blackboard', origin:'IA simbólica, años 70-80 (Hearsay-II)',
tag:'Agentes que colaboran escribiendo y leyendo un espacio compartido, sin hablarse entre ellos.',
idea:`Hay una pizarra común (hoy suele ser el sistema de archivos, una base de datos o una cola) y agentes especialistas que la observan. Cuando un agente ve algo que sabe procesar, actúa y escribe su resultado en la pizarra. Nadie le habla a nadie: se coordinan a través del estado compartido. Un controlador opcional decide qué agente se activa. Es muy desacoplado: puedes agregar un especialista nuevo sin tocar los demás.`,
como:['Define la estructura de la pizarra (tablas, carpetas, estados).','Cada agente declara qué condición lo activa ("hay una muestra en estado RECIBIDA").','Los agentes leen, procesan y escriben con estado nuevo.','Controla concurrencia: bloqueos o estados de "tomado" para evitar doble trabajo.'],
diag:{nodes:[['a','Agente\nextracción',0,0,'m'],['b','Agente\nvalidación',2,0,'m'],['bb','Pizarra\n(BD / archivos)',1,1,'d'],['c','Agente\ninforme',0,2,'m'],['d','Agente\nalertas',2,2,'m']],
edges:[['a','bb','escribe'],['bb','b','lee'],['b','bb','escribe'],['bb','c','lee'],['bb','d','lee']]},
demo:{input:'Procesamiento de resultados de laboratorio',steps:[
 {n:'a',k:'act',a:'Extracción',t:'Lee PDF del equipo → escribe resultado #551 estado=EXTRAIDO.'},
 {n:'bb',k:'sys',a:'Pizarra',t:'#551 EXTRAIDO · #552 EXTRAIDO · #540 VALIDADO'},
 {n:'b',k:'act',a:'Validación',t:'Toma #551 (lock) → rangos OK → estado=VALIDADO.'},
 {n:'d',k:'warn',a:'Alertas',t:'Ve #552 con valor fuera de rango → escribe alerta y estado=REVISION_HUMANA.'},
 {n:'c',k:'act',a:'Informe',t:'Ve #540 y #551 VALIDADO → genera informes PDF.'},
 {n:'bb',k:'out',a:'Resultado',t:'4 agentes coordinados sin mensajes directos. Agregar un agente "facturación" no toca a los demás.'}
]},
code:`AGENTES = [
  ("EXTRAIDO",  agente_validacion),
  ("VALIDADO",  agente_informe),
  ("ALERTA",    agente_alertas)]

def ciclo():
    while True:
        for estado, agente in AGENTES:
            # tomar una tarea de forma atómica para evitar doble trabajo
            item = db.execute("""UPDATE pizarra SET tomado_por=%s
                WHERE id = (SELECT id FROM pizarra WHERE estado=%s
                            AND tomado_por IS NULL LIMIT 1 FOR UPDATE SKIP LOCKED)
                RETURNING *""", (agente.__name__, estado))
            if item:
                nuevo = agente(item)               # puede llamar a un LLM
                db.update(item.id, estado=nuevo.estado, datos=nuevo.datos,
                          tomado_por=None)
        time.sleep(1)`,
usar:[['Pipelines de documentos','etapas que se activan por estado.'],['Sistemas que crecen','agregar especialistas sin rediseñar.'],['Agentes de larga duración','el estado sobrevive reinicios.'],['Agentes de código','que se coordinan vía archivos (TODO.md, PROGRESS.md).']],
noUsar:['Flujos estrictamente secuenciales y cortos: Prompt Chaining es más simple.','Cuando necesitas respuesta conversacional inmediata.'],
riesgos:['Condiciones de carrera: dos agentes toman la misma tarea.','Estados huérfanos: un agente cae con la tarea tomada (usa timeouts de lock).','Difícil de razonar sin buena observabilidad.'],
rel:['context-offloading','parallelization','memory'],
quiz:{q:'¿Cómo se comunican los agentes en Blackboard?',o:['Mensajes directos','Leyendo y escribiendo un espacio compartido','A través de un orquestador LLM'],ok:1,e:'No se hablan entre sí; se coordinan por el estado de la pizarra.'}
}
];
