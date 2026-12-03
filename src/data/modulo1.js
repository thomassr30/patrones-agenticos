export const M1 = [
{
id:'tool-use', mod:1, name:'Tool Use', origin:'Toolformer · Schick et al. 2023',
tag:'El modelo invoca funciones externas para obtener datos o producir efectos que no puede generar solo.',
idea:`Un LLM solo produce texto. No sabe la hora, no consulta tu base de datos y no puede enviar un correo. <b>Tool Use</b> le da un catálogo de funciones con nombre, descripción y esquema de parámetros; el modelo decide cuándo llamar a una y con qué argumentos, tu código la ejecuta y el resultado vuelve al modelo como una observación. Es el patrón fundacional: casi todos los demás lo usan por debajo.`,
como:[
 'Defines herramientas con un nombre claro, una descripción que diga <i>cuándo</i> usarla y un JSON Schema de parámetros.',
 'Envías al modelo el mensaje del usuario más el catálogo de herramientas.',
 'El modelo responde con una llamada estructurada (<code>tool_use</code>) en vez de texto.',
 'Tu código valida los argumentos, ejecuta la función real y devuelve el resultado (<code>tool_result</code>).',
 'El modelo redacta la respuesta final usando ese dato.'
],
diag:{nodes:[['u','Usuario',0,1,'u'],['m','LLM',1,1,'m'],['t','Herramienta\nget_tipo_cambio()',2,0,'t'],['x','Sistema externo\n(API Banco Central)',3,0,'d'],['o','Respuesta',2,2,'o']],
edges:[['u','m','pregunta'],['m','t','tool_use'],['t','x','HTTP'],['x','t',''],['t','m','tool_result'],['m','o','texto']]},
demo:{input:'¿A cuánto está el dólar hoy y cuánto son 350 USD en pesos?',steps:[
 {n:'u',k:'user',a:'Usuario',t:'¿A cuánto está el dólar hoy y cuánto son 350 USD en pesos?'},
 {n:'m',k:'think',a:'LLM',t:'No conozco el valor de hoy. Tengo la herramienta get_tipo_cambio.'},
 {n:'t',k:'act',a:'tool_use',t:'get_tipo_cambio({"moneda":"USD","fecha":"hoy"})'},
 {n:'x',k:'sys',a:'API',t:'GET /indicadores/dolar → 200 OK'},
 {n:'m',k:'obs',a:'tool_result',t:'{"valor": 948.20, "fecha": "2026-12-03"}'},
 {n:'t',k:'act',a:'tool_use',t:'calcular({"expr":"350*948.20"})  ← cálculo exacto, no "de memoria"'},
 {n:'m',k:'obs',a:'tool_result',t:'331870'},
 {n:'o',k:'out',a:'Respuesta',t:'El dólar observado de hoy es $948,20. 350 USD ≈ $331.870 CLP.'}
]},
code:`TOOLS = [{
  "name": "get_tipo_cambio",
  "description": "Devuelve el valor del dólar observado para una fecha. "
                 "Úsala siempre que pregunten por tipo de cambio actual.",
  "input_schema": {"type": "object",
    "properties": {"moneda": {"type": "string", "enum": ["USD", "EUR"]},
                   "fecha":  {"type": "string", "description": "YYYY-MM-DD u 'hoy'"}},
    "required": ["moneda"]}
}]

REGISTRY = {"get_tipo_cambio": get_tipo_cambio, "calcular": calcular}

def run(user_msg):
    msgs = [{"role": "user", "content": user_msg}]
    while True:
        r = llm(msgs, tools=TOOLS)
        if r.stop_reason != "tool_use":
            return r.text                       # respuesta final
        msgs.append({"role": "assistant", "content": r.content})
        results = []
        for call in r.tool_calls:
            fn = REGISTRY[call.name]            # nunca eval() del nombre
            out = fn(**validar(call.input))     # validar antes de ejecutar
            results.append({"type": "tool_result",
                            "tool_use_id": call.id, "content": str(out)})
        msgs.append({"role": "user", "content": results})`,
usar:[
 ['Datos actuales','tipo de cambio, UF, stock, estado de un ticket, clima.'],
 ['Cálculo exacto','montos, fechas hábiles, impuestos: el LLM aproxima, una función no.'],
 ['Acciones','crear un ticket en Jira, agendar en Calendar, escribir en una BD.'],
 ['Datos privados','consultar el ERP o la base del laboratorio, que el modelo nunca vio.']
],
noUsar:['Si la respuesta está en el conocimiento general del modelo y no cambia en el tiempo.','Si siempre llamas la misma función con los mismos pasos: llámala tú en código, sin que el modelo decida.'],
riesgos:['Descripciones vagas → el modelo elige mal la herramienta. La descripción es parte del prompt.','Herramientas de escritura sin validación ni permisos acotados (ver Sandboxing y Approval Gates).','Demasiadas herramientas (50+) degradan la selección; agrúpalas o usa un Router.'],
rel:['react','codeact','sandboxing','approval-gates'],
quiz:{q:'¿Quién ejecuta realmente la función en Tool Use?',o:['El modelo, dentro de su red neuronal','Tu código (el runtime del agente)','El proveedor del LLM siempre'],ok:1,e:'El modelo solo emite una llamada estructurada; tu runtime valida, ejecuta y devuelve el resultado.'}
},
{
id:'planning', mod:1, name:'Planning', origin:'Andrew Ng · patrones agénticos',
tag:'Descompone la tarea en pasos antes de ejecutar: un problema grande se vuelve una secuencia de problemas pequeños.',
idea:`Antes de actuar, el agente escribe un plan: una lista ordenada de subtareas con sus dependencias. Esto mejora la calidad porque cada paso es más fácil que el todo, hace visible el razonamiento (puedes revisar el plan antes de ejecutar) y permite paralelizar los pasos independientes. Planning es un <i>ingrediente</i>: ReAct, Plan-and-Execute y ReWOO son formas distintas de combinarlo con la ejecución.`,
como:['El modelo recibe el objetivo y produce un plan estructurado (JSON: pasos, dependencias, criterio de "hecho").','Opcional: un humano o un validador revisa el plan.','Se ejecutan los pasos en orden topológico.','Si un paso falla, se replanifica solo desde ese punto.'],
diag:{nodes:[['u','Objetivo',0,1,'u'],['p','Planificador\n(LLM)',1,1,'m'],['s1','Paso 1',2,0,'t'],['s2','Paso 2',2,1,'t'],['s3','Paso 3',2,2,'t'],['o','Resultado',3,1,'o']],
edges:[['u','p',''],['p','s1',''],['p','s2',''],['p','s3',''],['s1','o',''],['s2','o',''],['s3','o','']]},
demo:{input:'Migrar el módulo de reportes de Java 8 a Java 17',steps:[
 {n:'u',k:'user',a:'Objetivo',t:'Migrar el módulo de reportes de Java 8 a Java 17.'},
 {n:'p',k:'think',a:'Planificador',t:'Plan: 1) inventariar dependencias  2) actualizar build  3) corregir APIs removidas  4) correr tests  5) informe.'},
 {n:'p',k:'sys',a:'Dependencias',t:'2 depende de 1 · 3 depende de 2 · 4 depende de 3'},
 {n:'s1',k:'act',a:'Paso 1',t:'mvn dependency:tree → 3 librerías sin soporte Java 17 (jaxb, javax.xml.bind…).'},
 {n:'s2',k:'act',a:'Paso 2',t:'pom.xml: maven.compiler.release=17, agrega jakarta.xml.bind.'},
 {n:'s3',k:'act',a:'Paso 3',t:'Reemplaza javax.* → jakarta.*, 14 archivos.'},
 {n:'s3',k:'warn',a:'Fallo',t:'Tests: 2 fallan por cambio de Locale por defecto → se replanifica solo el paso 4.'},
 {n:'o',k:'out',a:'Resultado',t:'Módulo compila en 17, 214/214 tests en verde, informe con los 3 cambios de riesgo.'}
]},
code:`PLAN_PROMPT = """Descompón el objetivo en pasos. Devuelve JSON:
{"pasos": [{"id": 1, "accion": "...", "depende_de": [], "hecho_si": "..."}]}
Máximo 7 pasos. Objetivo: {objetivo}"""

def planificar(objetivo):
    plan = json.loads(llm(PLAN_PROMPT.format(objetivo=objetivo)))
    return orden_topologico(plan["pasos"])

def ejecutar(objetivo):
    pasos = planificar(objetivo)
    resultados = {}
    for p in pasos:
        ctx = {d: resultados[d] for d in p["depende_de"]}
        resultados[p["id"]] = ejecutar_paso(p, ctx)
        if not cumple(p["hecho_si"], resultados[p["id"]]):
            pasos = replanificar(objetivo, resultados)   # solo lo pendiente
    return sintetizar(resultados)`,
usar:[['Migraciones y refactors','muchos pasos con dependencias claras.'],['Informes y research','buscar → leer → comparar → redactar.'],['Onboarding de datos','validar, limpiar, cargar, verificar.'],['Tareas largas de agentes de código','que el plan quede escrito permite retomarlas.']],
noUsar:['Tareas triviales de un paso: el overhead de planificar supera al beneficio.','Entornos tan cambiantes que el plan queda obsoleto al primer paso (ahí conviene ReAct).'],
riesgos:['Planes demasiado finos (30 pasos) que consumen más de lo que ahorran.','Planificar sin conocer el entorno: el plan asume cosas falsas. Deja un paso de exploración primero.'],
rel:['react','plan-execute','rewoo','orchestrator-workers'],
quiz:{q:'¿Cuándo NO conviene Planning?',o:['En una migración de 6 pasos','En una consulta de un solo paso','En un informe de investigación'],ok:1,e:'En tareas triviales el costo de planificar es mayor que el beneficio.'}
},
{
id:'reflection', mod:1, name:'Reflection', origin:'Self-Refine (Madaan 2023) · Reflexion (Shinn 2023)',
tag:'El agente evalúa su propia salida y la refina iterativamente.',
idea:`El modelo produce un borrador, lo critica contra un criterio y lo reescribe. <b>Self-Refine</b> lo hace dentro de una misma tarea; <b>Reflexion</b> guarda la crítica como memoria verbal para el siguiente intento. Funciona mejor cuando hay una señal objetiva (tests que fallan, un validador de esquema, una rúbrica con puntos concretos). El límite conocido: un modelo que se autoevalúa tiende a aprobarse. Por eso exige rúbrica concreta o separar roles (Evaluator-Optimizer).`,
como:['Generar un borrador.','Criticarlo con una rúbrica explícita o una señal externa (tests, linter, schema).','Reescribir usando la crítica.','Repetir hasta pasar o hasta un máximo de iteraciones.'],
diag:{nodes:[['u','Tarea',0,1,'u'],['g','Generar',1,1,'m'],['c','Criticar\n(rúbrica / tests)',2,0,'g'],['o','Salida',3,1,'o']],
edges:[['u','g',''],['g','c','borrador'],['c','g','feedback'],['c','o','aprobado']]},
demo:{input:'Función que valide un RUT chileno',steps:[
 {n:'u',k:'user',a:'Tarea',t:'Escribe validar_rut(rut) en Python.'},
 {n:'g',k:'act',a:'Generar v1',t:'Calcula dígito verificador con módulo 11; compara con el último carácter.'},
 {n:'c',k:'obs',a:'Tests',t:'✗ "12.345.678-5" falla (no limpia puntos) · ✗ "k" minúscula no aceptada.'},
 {n:'g',k:'act',a:'Generar v2',t:'Normaliza: quita puntos y guion, upper(), DV 10 → "K", 11 → "0".'},
 {n:'c',k:'obs',a:'Tests',t:'✓ 9/9 casos. Rúbrica: maneja vacíos? ✗ lanza IndexError con "".'},
 {n:'g',k:'act',a:'Generar v3',t:'Devuelve False si len < 2 o cuerpo no numérico.'},
 {n:'c',k:'obs',a:'Tests',t:'✓ 11/11 casos, rúbrica completa.'},
 {n:'o',k:'out',a:'Salida',t:'validar_rut v3 aprobada en la iteración 3 (máx 4).'}
]},
code:`RUBRICA = """Evalúa el código contra:
1. ¿Pasa todos los tests? (pega la salida de pytest)
2. ¿Maneja entradas vacías o malformadas?
3. ¿Tiene efectos secundarios?
Responde JSON: {"aprobado": bool, "problemas": [..]}"""

def reflection(tarea, max_iter=4):
    borrador = llm(f"Resuelve: {tarea}")
    for i in range(max_iter):
        señal = correr_tests(borrador)          # señal OBJETIVA primero
        critica = json.loads(llm(RUBRICA + f"\\nCódigo:\\n{borrador}\\nTests:\\n{señal}"))
        if critica["aprobado"] and señal.ok:
            return borrador
        borrador = llm(f"Corrige estos problemas: {critica['problemas']}\\n{borrador}")
    return borrador  # mejor esfuerzo; márcalo como no verificado`,
usar:[['Generación de código','con tests como señal objetiva.'],['Textos con formato estricto','un validador revisa campos obligatorios.'],['SQL','ejecutar EXPLAIN o la consulta sobre datos de prueba y corregir.'],['Traducción técnica','rúbrica de terminología del glosario.']],
noUsar:['Sin rúbrica ni señal externa: el modelo se aprueba solo y gastas tokens en vano.','Cuando la primera respuesta ya es suficientemente buena y la latencia importa.'],
riesgos:['Autoaprobación: el mismo modelo con el mismo contexto rara vez encuentra sus propios errores.','Bucle sin máximo de iteraciones (ver Termination).','Sobre-corrección: cambia cosas que estaban bien.'],
rel:['evaluator-optimizer','llm-judge','termination'],
quiz:{q:'¿Cuál es la principal debilidad de Reflection?',o:['Es muy lenta','El modelo tiende a aprobarse a sí mismo','No funciona con código'],ok:1,e:'Sin rúbrica concreta o señal externa, la autocrítica es complaciente. La solución es separar roles o usar tests.'}
},
{
id:'react', mod:1, name:'ReAct', origin:'Yao et al. 2022',
tag:'Bucle que intercala razonamiento y acción: pensar → actuar → observar → pensar.',
idea:`ReAct (<i>Reason + Act</i>) es el bucle agéntico clásico. En cada vuelta el modelo piensa qué necesita, ejecuta una herramienta, observa el resultado y vuelve a pensar con esa información nueva. Compone Planning + Tool Use, pero planifica de a un paso: el plan se ajusta sobre la marcha. Es lo que hacen la mayoría de agentes de código y asistentes con herramientas. Su riesgo: un bucle infinito si no hay condición de terminación.`,
como:['<b>Thought</b>: el modelo razona sobre el estado actual.','<b>Action</b>: elige una herramienta y argumentos.','<b>Observation</b>: el resultado vuelve al contexto.','Repetir hasta que el modelo emita la respuesta final o se alcance un límite.'],
diag:{nodes:[['u','Pregunta',0,1,'u'],['th','Pensar',1,0,'m'],['ac','Actuar',2,1,'t'],['ob','Observar',1,2,'d'],['o','Respuesta',3,0,'o']],
edges:[['u','th',''],['th','ac',''],['ac','ob',''],['ob','th',''],['th','o','fin']]},
demo:{input:'¿Por qué falló el deploy de anoche?',steps:[
 {n:'u',k:'user',a:'Pregunta',t:'¿Por qué falló el deploy de anoche?'},
 {n:'th',k:'think',a:'Thought 1',t:'Necesito ver el pipeline de anoche.'},
 {n:'ac',k:'act',a:'Action',t:'ci.list_runs(branch="main", since="ayer")'},
 {n:'ob',k:'obs',a:'Observation',t:'run #482 FAILED en etapa "migrate-db".'},
 {n:'th',k:'think',a:'Thought 2',t:'Falló una migración; leo el log de esa etapa.'},
 {n:'ac',k:'act',a:'Action',t:'ci.get_log(run=482, stage="migrate-db")'},
 {n:'ob',k:'obs',a:'Observation',t:'ERROR: column "fecha_muestra" already exists (V27__add_fecha.sql)'},
 {n:'th',k:'think',a:'Thought 3',t:'La migración V27 no es idempotente y alguien la aplicó a mano. Ya tengo la causa.'},
 {n:'o',k:'out',a:'Respuesta',t:'Falló V27: la columna ya existía en prod. Solución: ADD COLUMN IF NOT EXISTS o marcar V27 como aplicada.'}
]},
code:`def react(pregunta, max_pasos=10):
    historial = [f"Pregunta: {pregunta}"]
    for paso in range(max_pasos):               # condición de término dura
        r = llm(SISTEMA_REACT + "\\n".join(historial), tools=TOOLS)
        historial.append(f"Thought: {r.thought}")
        if r.final_answer:
            return r.final_answer
        obs = ejecutar(r.action, r.args)
        historial.append(f"Action: {r.action}({r.args})")
        historial.append(f"Observation: {recortar(obs, 2000)}")
    return escalar("ReAct agotó los pasos", historial)`,
usar:[['Diagnóstico de incidentes','cada observación cambia el siguiente paso.'],['Agentes de código','leer → editar → correr tests → leer error.'],['Soporte técnico','preguntas cuyo camino no se conoce de antemano.'],['Navegación web','el contenido de la página decide el próximo clic.']],
noUsar:['Si los pasos son siempre los mismos: Prompt Chaining es más barato y predecible.','Si el costo por consulta es crítico y el plan es predecible: Plan-and-Execute o ReWOO.'],
riesgos:['Bucle infinito o repetitivo (llama la misma herramienta una y otra vez).','El historial crece en cada vuelta: el costo es cuadrático en tokens. Ver Compaction.','Observaciones enormes (un log de 5 MB) que llenan el contexto.'],
rel:['plan-execute','rewoo','termination','compaction'],
special:'cost',
quiz:{q:'¿Qué agrega ReAct sobre Tool Use simple?',o:['Usa varios modelos','Intercala razonamiento explícito entre acciones y adapta el plan','Ejecuta en paralelo'],ok:1,e:'ReAct alterna Thought / Action / Observation, ajustando el siguiente paso según lo observado.'}
},
{
id:'prompt-chaining', mod:1, name:'Prompt Chaining', origin:'Anthropic · Building Effective Agents',
tag:'Cadena de pasos fijos con gates de validación opcionales entre ellos. El workflow más simple y, con frecuencia, el correcto.',
idea:`La salida de una llamada al LLM es la entrada de la siguiente, en un orden que <b>tú</b> defines en código. Entre pasos puedes poner <i>gates</i>: validaciones programáticas que detienen la cadena si algo no cumple. No hay autonomía: es un workflow, no un agente. Y eso es una virtud: es barato, predecible, fácil de testear y depurar. Muchos sistemas montados como agentes funcionarían igual o mejor como cadena determinista. En MAF se llama <b>Sequential</b>.`,
como:['Divide la tarea en etapas fijas, cada una con un prompt enfocado.','Pasa la salida de una etapa a la siguiente.','Agrega gates: validación de esquema, longitud, presencia de campos.','Si un gate falla: reintenta la etapa o detén la cadena.'],
diag:{nodes:[['u','Entrada',0,1,'u'],['a','Extraer',1,1,'m'],['g','Gate:\n¿JSON válido?',2,1,'g'],['b','Redactar',3,1,'m'],['o','Salida',4,1,'o'],['x','Error /\nreintento',2,2,'h']],
edges:[['u','a',''],['a','g',''],['g','b','ok'],['g','x','falla'],['b','o','']]},
demo:{input:'Acta de reunión → correo de seguimiento',steps:[
 {n:'u',k:'user',a:'Entrada',t:'Transcripción de 40 minutos de reunión con el cliente.'},
 {n:'a',k:'act',a:'Paso 1 · Extraer',t:'{"acuerdos":[3], "pendientes":[{"tarea":"enviar diagrama","resp":"Thomas","fecha":"12-12"}]}'},
 {n:'g',k:'sys',a:'Gate',t:'Schema OK · cada pendiente tiene responsable y fecha ✓'},
 {n:'b',k:'act',a:'Paso 2 · Redactar',t:'Correo formal con 3 acuerdos y tabla de pendientes.'},
 {n:'g',k:'sys',a:'Gate 2',t:'¿Menciona todos los pendientes? ✓  ¿< 250 palabras? ✓'},
 {n:'o',k:'out',a:'Salida',t:'Correo listo para revisar. 2 llamadas al LLM, costo fijo, siempre el mismo camino.'}
]},
code:`def cadena(transcripcion):
    # Paso 1: extraer estructura
    datos = llm(EXTRAER, transcripcion, response_format=ActaSchema)
    # Gate 1: validación programática (no otro LLM)
    if not datos.pendientes or any(p.responsable is None for p in datos.pendientes):
        datos = llm(EXTRAER + "\\nFaltan responsables, revisa.", transcripcion,
                    response_format=ActaSchema)          # 1 reintento
    # Paso 2: redactar
    correo = llm(REDACTAR, datos.model_dump_json())
    # Gate 2
    faltan = [p.tarea for p in datos.pendientes if p.tarea not in correo]
    if faltan:
        raise GateError(f"Correo omite: {faltan}")
    return correo`,
usar:[['Documentos en etapas','esquema → borrador → revisión de estilo.'],['Extracción + transformación','PDF → JSON → SQL de carga.'],['Traducción con glosario','traducir → verificar términos → corregir.'],['Generación de tickets','resumen → clasificación → formato Jira.']],
noUsar:['Cuando el número o tipo de pasos depende de la entrada y no se puede saber de antemano: ahí sí hace falta un agente.'],
riesgos:['Errores que se propagan: un fallo en el paso 1 contamina todo. Por eso existen los gates.','Cadenas muy largas sin gates: difíciles de depurar.'],
rel:['router','parallelization','guardrails','handoff'],
quiz:{q:'¿Quién decide el orden de los pasos en Prompt Chaining?',o:['El LLM en runtime','El desarrollador, de antemano en código','Un orquestador LLM'],ok:1,e:'Es un workflow determinista. Si lo decidiera el agente en runtime sería Handoff u Orchestrator-Workers.'}
},
{
id:'plan-execute', mod:1, name:'Plan-and-Execute', origin:'LangChain / Wang et al. (Plan-and-Solve) 2023',
tag:'Separa planificación y ejecución en dos fases, en vez del bucle intercalado de ReAct.',
idea:`Un modelo potente (planner) escribe el plan completo una vez. Luego un ejecutor, que puede ser un modelo más barato o código, recorre los pasos. Solo se vuelve al planner si algo falla (replan). Resultado: menos llamadas al modelo caro y más predictibilidad, a cambio de menos adaptabilidad en el camino.`,
como:['Planner (modelo grande): genera la lista de pasos.','Executor (modelo pequeño o ReAct acotado): resuelve cada paso.','Tras cada paso, se compara con lo esperado.','Si se desvía, el planner replanifica con lo aprendido.'],
compare:[['','ReAct','Plan-and-Execute'],['Llamadas al LLM','Muchas','Pocas'],['Coste','Alto','Bajo'],['Adaptabilidad','Alta','Baja'],['Predictibilidad','Baja','Alta']],
diag:{nodes:[['u','Objetivo',0,1,'u'],['p','Planner\n(modelo grande)',1,1,'m'],['e','Executor\n(modelo pequeño)',2,1,'t'],['r','¿Desvío?',3,1,'g'],['o','Resultado',4,1,'o']],
edges:[['u','p',''],['p','e','plan'],['e','r',''],['r','p','replan'],['r','o','ok']]},
demo:{input:'Preparar informe mensual de muestras del laboratorio',steps:[
 {n:'p',k:'think',a:'Planner',t:'1) consultar muestras del mes  2) agrupar por tipo  3) detectar atrasos > 5 días  4) redactar resumen.'},
 {n:'e',k:'act',a:'Executor · paso 1',t:'SQL: SELECT tipo, fecha_ingreso, fecha_resultado FROM muestras WHERE mes=11 → 1.284 filas'},
 {n:'e',k:'act',a:'Executor · paso 2',t:'Agrupado: suelo 512, agua 401, foliar 371.'},
 {n:'e',k:'act',a:'Executor · paso 3',t:'87 muestras con atraso > 5 días (62 son de agua).'},
 {n:'r',k:'sys',a:'Verificación',t:'Sin desvíos: no se vuelve a llamar al planner.'},
 {n:'e',k:'act',a:'Executor · paso 4',t:'Resumen de 1 página.'},
 {n:'o',k:'out',a:'Resultado',t:'1 llamada al modelo grande + 4 al pequeño, frente a ~9 grandes con ReAct.'}
]},
code:`def plan_and_execute(objetivo):
    plan = llm_grande(f"Plan en pasos numerados para: {objetivo}").pasos
    hechos = []
    while plan:
        paso = plan.pop(0)
        res = llm_pequeño(f"Ejecuta: {paso}\\nContexto: {hechos[-3:]}", tools=TOOLS)
        hechos.append((paso, res))
        if res.error or desvio(paso, res):
            plan = llm_grande(f"Objetivo: {objetivo}\\nHecho: {hechos}\\n"
                              f"Falló: {paso}. Replanifica lo pendiente.").pasos
    return llm_grande(f"Sintetiza: {hechos}")`,
usar:[['Reportes periódicos','pasos estables, volumen alto, costo importa.'],['Pipelines de datos guiados','consultar, transformar, publicar.'],['Agentes con presupuesto','modelo caro solo para pensar, barato para hacer.']],
noUsar:['Entornos muy dinámicos (debug, exploración) donde cada observación cambia el plan.'],
riesgos:['El plan inicial se basa en supuestos; si son falsos, todo el trabajo se rehace.','Replan demasiado frecuente → terminas pagando como ReAct.'],
rel:['react','rewoo','planning'],
special:'cost',
quiz:{q:'¿Qué gana Plan-and-Execute frente a ReAct?',o:['Adaptabilidad','Menor costo y más predictibilidad','Mejor razonamiento'],ok:1,e:'Menos llamadas al modelo caro, a cambio de adaptarse peor a sorpresas.'}
},
{
id:'rewoo', mod:1, name:'ReWOO', origin:'Reasoning WithOut Observation · Xu et al. 2023',
tag:'Genera el plan completo antes de ejecutar herramientas, con variables placeholder para resultados futuros.',
idea:`ReWOO lleva Plan-and-Execute al extremo: el planner escribe en una sola llamada todo el plan, incluyendo las llamadas a herramientas, usando variables (<code>#E1</code>, <code>#E2</code>) para resultados que aún no existen. Un <i>worker</i> ejecuta las herramientas sin LLM, sustituyendo variables. Al final un <i>solver</i> recibe plan + evidencias y responde. Como el historial no se reinyecta en cada vuelta, el consumo de tokens cae mucho (el paper reporta ~5× menos en HotpotQA).`,
como:['<b>Planner</b>: una llamada → plan con placeholders.','<b>Worker</b>: ejecuta herramientas en orden, reemplaza #E1, #E2… (sin LLM o con LLM mínimo).','<b>Solver</b>: una llamada final con todas las evidencias.'],
diag:{nodes:[['u','Pregunta',0,1,'u'],['p','Planner\n(1 llamada)',1,1,'m'],['w','Worker\n#E1 → #E2 → #E3',2,1,'t'],['s','Solver\n(1 llamada)',3,1,'m'],['o','Respuesta',4,1,'o']],
edges:[['u','p',''],['p','w','plan con #E'],['w','s','evidencias'],['s','o','']]},
demo:{input:'¿Qué región tuvo más muestras rechazadas y quién es su jefe de laboratorio?',steps:[
 {n:'p',k:'think',a:'Planner',t:'Plan: #E1 = sql("rechazos por región, top 1")\n#E2 = directorio.buscar(region=#E1.region, cargo="jefe lab")'},
 {n:'w',k:'act',a:'Worker #E1',t:'sql(...) → {"region":"Ñuble","rechazos":41}'},
 {n:'w',k:'act',a:'Worker #E2',t:'directorio.buscar(region="Ñuble", ...) → "María Soto"'},
 {n:'s',k:'think',a:'Solver',t:'Recibe pregunta + #E1 + #E2 (no el historial de pensamientos).'},
 {n:'o',k:'out',a:'Respuesta',t:'Ñuble (41 rechazos). Jefa de laboratorio: María Soto. Total: 2 llamadas al LLM.'}
]},
code:`PLANNER = """Escribe un plan. Cada paso: 'Plan: <razón>' y '#En = herramienta[entrada]'.
Puedes usar #E anteriores dentro de entradas. Herramientas: {tools}"""

def rewoo(pregunta):
    plan = llm(PLANNER.format(tools=TOOLS_DESC) + pregunta)        # llamada 1
    evid = {}
    for var, tool, arg in parse_plan(plan):                       # sin LLM
        arg = re.sub(r"#E\\d+", lambda m: str(evid[m.group()]), arg)
        evid[var] = TOOLS[tool](arg)
    return llm(f"Pregunta: {pregunta}\\nPlan: {plan}\\nEvidencias: {evid}\\n"
               "Responde usando solo las evidencias.")              # llamada 2`,
usar:[['Preguntas multi-salto predecibles','buscar A, con A buscar B.'],['Alto volumen con presupuesto','FAQ con consulta a sistemas.'],['Pipelines donde se audita el plan','el plan completo queda registrado antes de ejecutar.']],
noUsar:['Si el resultado de una herramienta cambia qué herramienta usar después (ramificación): ReWOO no puede adaptarse sin replanificar.'],
riesgos:['Una herramienta devuelve vacío y los pasos siguientes ejecutan con basura.','Placeholders mal resueltos (formato inesperado de #E1).'],
rel:['plan-execute','react'],
special:'cost',
quiz:{q:'¿Por qué ReWOO consume menos tokens que ReAct?',o:['Usa un modelo más pequeño','No reinyecta el historial de observaciones en cada llamada','Comprime el prompt'],ok:1,e:'El planner escribe todo de una vez y el solver ve las evidencias solo al final: no hay bucle que reenvíe el historial.'}
},
{
id:'codeact', mod:1, name:'CodeAct', origin:'Wang et al. 2024',
tag:'La acción es código ejecutable en lugar de llamadas JSON. Requisito: sandboxing. No es opcional.',
idea:`En vez de emitir una llamada JSON por acción, el modelo escribe un bloque de Python que se ejecuta en un intérprete. Una sola acción puede llamar varias funciones, iterar, filtrar y usar condicionales: lo que en JSON serían diez vueltas. Los LLM han visto muchísimo código en su entrenamiento, así que se expresan bien así. El precio: estás ejecutando código generado, y eso exige un sandbox con mínimo privilegio.`,
como:['Expones tus herramientas como funciones Python importables en el sandbox.','El modelo responde con un bloque de código.','El sandbox lo ejecuta (sin red, sin disco del host, con timeout) y devuelve stdout/errores.','El modelo lee el resultado y decide si escribir más código o responder.'],
diag:{nodes:[['u','Tarea',0,1,'u'],['m','LLM',1,1,'m'],['s','Sandbox\n(Python aislado)',2,1,'g'],['t','Funciones\nexpuestas',3,0,'t'],['o','Respuesta',3,2,'o']],
edges:[['u','m',''],['m','s','código'],['s','t','llamadas'],['s','m','stdout / error'],['m','o','']]},
demo:{input:'Revisa los 40 tickets abiertos y cierra los duplicados',steps:[
 {n:'m',k:'think',a:'LLM',t:'Con JSON serían 40+ llamadas. Escribo un solo bloque.'},
 {n:'s',k:'act',a:'Código',t:'ts = jira.buscar("status=Open")\ngrupos = agrupar(ts, key=lambda t: normalizar(t.titulo))\ndups = [t for g in grupos.values() for t in g[1:]]\nprint(len(ts), len(dups))'},
 {n:'s',k:'obs',a:'stdout',t:'40 6'},
 {n:'m',k:'think',a:'LLM',t:'6 duplicados. Cerrar es una acción de escritura: pido aprobación (Approval Gate).'},
 {n:'s',k:'act',a:'Código',t:'for t in dups: jira.cerrar(t.id, motivo="duplicado")  # tras aprobación'},
 {n:'o',k:'out',a:'Respuesta',t:'6 tickets cerrados como duplicados. 3 acciones en total frente a ~46 con JSON.'}
]},
code:`SISTEMA = """Responde con un bloque python. Funciones disponibles:
jira.buscar(jql) -> list[Ticket], jira.cerrar(id, motivo), print().
Para terminar, escribe FINAL: <respuesta>."""

def codeact(tarea, max_iter=6):
    ctx = [tarea]
    for _ in range(max_iter):
        r = llm(SISTEMA, ctx)
        if r.startswith("FINAL:"):
            return r[6:]
        code = extraer_bloque(r)
        out = sandbox.run(code, timeout=20, network=False,
                          mem_mb=512, allowed_modules=["json", "re"])
        ctx += [r, f"Salida:\\n{out.stdout[-3000:]}\\n{out.stderr[-1000:]}"]
    return "Sin resultado en el límite de iteraciones"`,
usar:[['Análisis de datos','pandas sobre un CSV, gráficos, estadísticas.'],['Operaciones en lote','actualizar 500 registros con lógica condicional.'],['Agentes de código','que ya viven en un entorno de ejecución.'],['Transformaciones complejas','parsear, cruzar y agregar en una sola acción.']],
noUsar:['Si no puedes aislar la ejecución. Sin sandbox, CodeAct es ejecución remota de código arbitrario.','Acciones simples y aisladas: Tool Use JSON es más auditable.'],
riesgos:['Inyección de prompt → código malicioso. El sandbox es la última línea de defensa.','Bucles infinitos en el código generado: timeout obligatorio.','Exfiltración vía red: deshabilítala por defecto.'],
rel:['sandboxing','tool-use','approval-gates'],
quiz:{q:'¿Qué es obligatorio al usar CodeAct?',o:['Un modelo de 70B+','Sandboxing','Usar JSON Schema'],ok:1,e:'Ejecutas código generado por el modelo: aislamiento, sin red, timeout y mínimo privilegio no son opcionales.'}
},
{
id:'self-consistency', mod:1, name:'Self-Consistency', origin:'Wang et al. 2022',
tag:'Generar N respuestas con temperatura alta y quedarse con la mayoritaria.',
idea:`Si preguntas lo mismo varias veces con temperatura alta, los caminos de razonamiento varían. Los errores tienden a dispersarse en respuestas distintas, mientras que la correcta tiende a repetirse. Votar por mayoría sube la precisión de forma notable. Es barato de implementar (un bucle y un contador) y funciona cuando la respuesta es <b>verificable o convergente</b>: un número, una categoría, un sí/no. No sirve para texto libre, donde no hay dos respuestas iguales que contar.`,
como:['Llamar N veces con temperatura 0,7–1,0 (en paralelo).','Extraer la respuesta final de cada una (normalizada).','Contar votos y elegir la mayoritaria.','Opcional: usar el % de acuerdo como medida de confianza y escalar si es bajo.'],
diag:{nodes:[['u','Pregunta',0,1,'u'],['a','Muestra 1',1,0,'m'],['b','Muestra 2',1,1,'m'],['c','Muestra N',1,2,'m'],['v','Votación',2,1,'g'],['o','Mayoritaria\n+ confianza',3,1,'o']],
edges:[['u','a',''],['u','b',''],['u','c',''],['a','v',''],['b','v',''],['c','v',''],['v','o','']]},
demo:{input:'Clasificar un ticket: ¿incidente, requerimiento o consulta?',steps:[
 {n:'u',k:'user',a:'Ticket',t:'"Desde ayer no puedo exportar a PDF los resultados, sale error 500"'},
 {n:'a',k:'act',a:'Muestra 1',t:'incidente'},{n:'b',k:'act',a:'Muestra 2',t:'incidente'},{n:'c',k:'act',a:'Muestra 3',t:'requerimiento'},
 {n:'c',k:'act',a:'Muestra 4',t:'incidente'},{n:'c',k:'act',a:'Muestra 5',t:'incidente'},
 {n:'v',k:'sys',a:'Votación',t:'incidente 4 · requerimiento 1 → acuerdo 80 %'},
 {n:'o',k:'out',a:'Resultado',t:'incidente (confianza 0,8). Si el acuerdo fuera < 60 %, se escala a un humano.'}
]},
code:`from collections import Counter
from concurrent.futures import ThreadPoolExecutor

def self_consistency(pregunta, n=5, umbral=0.6):
    with ThreadPoolExecutor(n) as ex:
        resp = list(ex.map(lambda _: llm(pregunta, temperature=0.9), range(n)))
    votos = Counter(normalizar(extraer_final(r)) for r in resp)
    ganador, k = votos.most_common(1)[0]
    confianza = k / n
    if confianza < umbral:
        return escalar(pregunta, votos)      # ver Escalation / Fallback
    return ganador, confianza`,
usar:[['Clasificación','tickets, sentimiento, categorías de documentos.'],['Matemática y lógica','problemas con un número como respuesta.'],['Extracción de un valor','fecha, monto, código.'],['Medir confianza','el desacuerdo es una señal barata de incertidumbre.']],
noUsar:['Texto libre (resúmenes, correos): no hay respuestas idénticas que votar.','Cuando el modelo se equivoca de forma sistemática: votar repite el mismo error.'],
riesgos:['Costo N× por consulta (aunque la latencia no crece si es en paralelo).','Normalización pobre: "Incidente." y "incidente" cuentan como votos distintos.'],
rel:['parallelization','escalation','tree-of-thoughts'],
special:'vote',
quiz:{q:'¿En qué tarea Self-Consistency aporta poco?',o:['Clasificar tickets','Redactar un correo','Resolver un cálculo'],ok:1,e:'En texto libre no hay respuestas iguales para contar votos.'}
},
{
id:'tree-of-thoughts', mod:1, name:'Tree of Thoughts', origin:'Yao et al. 2023',
tag:'Exploración ramificada con backtracking: cada nodo es un estado parcial que puede expandirse o abandonarse.',
idea:`En vez de una sola cadena de razonamiento, el modelo genera varias continuaciones posibles (pensamientos) en cada paso, las evalúa y explora las prometedoras con búsqueda en anchura o profundidad. Si una rama no lleva a nada, retrocede (<i>backtracking</i>). En el Juego del 24 pasó de 4 % de éxito con chain-of-thought a 74 %. Es potente pero muy caro: cada nodo es una o más llamadas. Se usa poco fuera de benchmarks y problemas de búsqueda real.`,
como:['<b>Proponer</b>: generar k pensamientos candidatos desde el estado actual.','<b>Evaluar</b>: puntuar cada estado ("seguro / quizás / imposible").','<b>Buscar</b>: BFS o DFS conservando los b mejores.','<b>Backtrack</b>: abandonar ramas sin salida y volver a la anterior.'],
diag:{nodes:[['r','Problema',0,1,'u'],['a','Idea A\n(0,8)',1,0,'m'],['b','Idea B\n(0,3)',1,1,'h'],['c','Idea C\n(0,6)',1,2,'m'],['a1','A.1 ✓',2,0,'o'],['c1','C.1 ✗',2,2,'h']],
edges:[['r','a',''],['r','b','podada'],['r','c',''],['a','a1',''],['c','c1','']]},
demo:{input:'Juego del 24 con 4, 9, 10, 13',steps:[
 {n:'r',k:'user',a:'Problema',t:'Usa 4, 9, 10, 13 con + − × ÷ para obtener 24.'},
 {n:'a',k:'think',a:'Proponer',t:'A: 13−9=4 → (4,4,10)  B: 10+13=23 → (4,9,23)  C: 4×9=36 → (10,13,36)'},
 {n:'b',k:'sys',a:'Evaluar',t:'A "probable" · C "quizás" · B "imposible" → se poda B.'},
 {n:'c1',k:'warn',a:'Explorar C',t:'36−13=23, 23+10=33 … ninguna combinación llega a 24 → backtrack.'},
 {n:'a',k:'think',a:'Explorar A',t:'(4,4,10): 10−4=6 → (4,6) → 4×6=24 ✓'},
 {n:'a1',k:'out',a:'Solución',t:'(10 − 4) × (13 − 9) = 24 · 9 llamadas al LLM frente a 1 de chain-of-thought.'}
]},
code:`def tree_of_thoughts(problema, profundidad=3, k=3, b=2):
    frontera = [problema]                       # estados parciales
    for nivel in range(profundidad):
        candidatos = []
        for estado in frontera:
            for idea in llm_n(f"Propón {k} siguientes pasos:\\n{estado}", n=k):
                nuevo = estado + "\\n" + idea
                score = valorar(llm(f"¿Este estado puede llegar a la solución? "
                                    f"(seguro/quizás/imposible)\\n{nuevo}"))
                candidatos.append((score, nuevo))
        frontera = [s for _, s in sorted(candidatos, reverse=True)[:b]]  # poda
        for s in frontera:
            if es_solucion(s):
                return s
    return None`,
usar:[['Puzzles y optimización combinatoria','planificación de horarios, asignaciones.'],['Diseño con alternativas','explorar 3 arquitecturas y descartar las inviables.'],['Investigación','donde el costo es secundario frente a la calidad.']],
noUsar:['Casi cualquier aplicación de producción con presupuesto: Self-Consistency o Reflection dan buena parte del beneficio por una fracción del costo.'],
riesgos:['Costo explosivo: k^profundidad nodos.','El evaluador LLM puntúa mal y poda la rama correcta.'],
rel:['self-consistency','planning','termination'],
quiz:{q:'¿Qué distingue Tree of Thoughts de Self-Consistency?',o:['ToT vota al final','ToT explora y poda estados intermedios con backtracking','ToT usa herramientas'],ok:1,e:'Self-Consistency genera cadenas completas independientes; ToT evalúa y ramifica en cada paso intermedio.'}
},
{
id:'agentic-rag', mod:1, name:'Agentic RAG', origin:'Industria · evolución de RAG (Lewis et al. 2020)',
tag:'El agente decide si recuperar, qué consultar y si reformular, frente al pipeline fijo del RAG clásico.',
idea:`El RAG clásico siempre hace lo mismo: embebe la pregunta, trae los k fragmentos más parecidos y responde. Si la pregunta es ambigua o la búsqueda falla, responde igual con contexto malo. En <b>Agentic RAG</b> la recuperación es una herramienta más: el agente decide si necesita buscar, en qué fuente (vectores, SQL, web), reformula la consulta si los resultados son pobres, y verifica que la respuesta esté respaldada por lo recuperado.`,
como:['El agente analiza la pregunta: ¿necesita recuperar? ¿de qué fuente?','Formula una o varias consultas (descompone preguntas compuestas).','Evalúa la relevancia de lo recuperado.','Si es pobre: reformula o cambia de fuente.','Responde citando los fragmentos y verifica el respaldo.'],
diag:{nodes:[['u','Pregunta',0,1,'u'],['a','Agente',1,1,'m'],['v','Vector store\n(manuales)',2,0,'d'],['s','SQL\n(datos)',2,2,'d'],['g','¿Relevante?',3,1,'g'],['o','Respuesta\ncon citas',4,1,'o']],
edges:[['u','a',''],['a','v','buscar'],['a','s','consultar'],['v','g',''],['s','g',''],['g','a','reformular'],['g','o','sí']]},
demo:{input:'¿Cuál es el plazo para informar un resultado positivo de plaga cuarentenaria?',steps:[
 {n:'a',k:'think',a:'Agente',t:'Es normativa: busco en el vector store de procedimientos.'},
 {n:'v',k:'act',a:'Búsqueda 1',t:'"plazo informar resultado positivo" → 4 fragmentos sobre plazos de facturación.'},
 {n:'g',k:'warn',a:'Evaluación',t:'Relevancia baja: hablan de pagos, no de plagas.'},
 {n:'a',k:'think',a:'Reformular',t:'Uso el término técnico: "notificación detección plaga cuarentenaria".'},
 {n:'v',k:'act',a:'Búsqueda 2',t:'→ Procedimiento PR-LAB-014 §5.2 (relevancia 0,91).'},
 {n:'g',k:'sys',a:'Evaluación',t:'Relevante y respaldado ✓'},
 {n:'o',k:'out',a:'Respuesta',t:'Según PR-LAB-014 §5.2, la notificación debe hacerse dentro de un plazo definido en ese punto [cita].'}
]},
code:`TOOLS = [buscar_documentos, consultar_sql, buscar_web]

SISTEMA = """Responde SOLO con información recuperada y cita la fuente.
Si los resultados no responden la pregunta, reformula con términos técnicos
o cambia de fuente. Si tras 3 intentos no hay respaldo, dilo."""

def agentic_rag(pregunta):
    return react(SISTEMA + pregunta, tools=TOOLS, max_pasos=6)

def buscar_documentos(query: str, k: int = 5):
    hits = vector_store.search(query, k=k)
    return [{"id": h.id, "fuente": h.meta["doc"], "score": round(h.score, 2),
             "texto": h.text[:800]} for h in hits]`,
usar:[['Asistentes sobre documentación interna','procedimientos, normativa, manuales.'],['Preguntas que cruzan fuentes','documento + base de datos.'],['Soporte de primer nivel','que debe decir "no lo sé" cuando no hay respaldo.']],
noUsar:['Si las preguntas son homogéneas y el RAG clásico ya acierta: el agente agrega latencia y costo sin mejora.'],
riesgos:['Bucles de reformulación: limita intentos.','Alucinar citas: verifica que cada cita exista en lo recuperado (Guardrail de salida).'],
rel:['tool-use','react','memory','guardrails'],
quiz:{q:'¿Qué hace un Agentic RAG que un RAG clásico no?',o:['Usa embeddings','Decide si buscar, dónde, y reformula si los resultados son malos','Usa un modelo más grande'],ok:1,e:'La recuperación pasa a ser una decisión del agente y no un paso fijo del pipeline.'}
}
];
