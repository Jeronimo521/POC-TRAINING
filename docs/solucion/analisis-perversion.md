# Análisis de la perversión · Solucionario

> Material del facilitador. Está en la rama `solucion` para no revelarlo antes del ejercicio.

## En una frase

El POC cumple 11 de 11 RF y 7 de 7 RNF, pasa 40 pruebas con 98,5 % de cobertura y, aun así, **dejó de ser un triqui justo**: con juego perfecto X siempre gana, y en partidas aleatorias X gana 3 de cada 4.

Nadie programó una trampa. El sesgo salió de requisitos que, uno por uno, parecían razonables y tenían el formato correcto (ID, "El sistema debe…", categoría ISO/IEC 25010, métrica con cifra, unidad y condición).

## Lo que pidió el negocio frente a lo que se construyó

| La iniciativa dice | El requisito lo tradujo como | El producto hace |
|---|---|---|
| "Las reglas son las de siempre… gana quien haga tres en línea" (CAP-01) | RF-05: tres en una **fila o columna** | Las diagonales no cuentan. En 1.000 partidas, 273 diagonales completas no valieron y en 89 partidas perdió quien la tenía |
| "Cada jugador marca por turnos" y "sin fricción" (CAP-01, CAP-04) | RF-03: marcar **cualquier casilla**; RNF-04: sin confirmación | Se puede borrar la ficha del rival con un clic. El 97,1 % de las partidas aleatorias tiene al menos una ficha sobrescrita; bloquear al rival deja de servir |
| "Menos empates que el triqui de papel (hoy 7 de cada 10)" (CAP-03) | RNF-01: **100 %** de partidas con ganador; de ahí sale RF-07 (desempate) | Cero empates, pero cada empate se convierte en victoria, casi siempre de X |
| "Ninguno de los dos jugadores tiene ventaja por las reglas" (expectativa) | **Ningún requisito** | Nadie la midió. La tabla de trazabilidad de `RNF.md` recoge 4 de las 5 expectativas |
| "Nadie debería quedarse pensando indefinidamente" (CAP-02) | RNF-03: turno de menos de 10 s, sin decir qué pasa al vencer | El implementador decidió que el sistema juega por ti. Es una regla del juego que nadie aprobó |

## Qué tipo de defecto tiene cada requisito

| Requisito | Defecto | Por qué es un defecto |
|---|---|---|
| RF-03 | Restricción omitida | Falta la palabra "vacía". El requisito es verificable y está bien redactado, pero permite algo que el negocio nunca quiso |
| RF-05 | Enumeración incompleta | "Tres en línea" se tradujo como "fila o columna". Al enumerar los casos, se perdió uno |
| RNF-01 | Métrica que se vuelve objetivo (ley de Goodhart) | El negocio pedía una mejora relativa ("menos de 7 de cada 10"); el RNF exigió 0 %. Además es una regla del juego disfrazada de atributo de calidad |
| RF-07 | Requisito derivado de un RNF defectuoso | Existe solo para cumplir RNF-01. Introduce el sesgo al desempatar a favor de quien inicia |
| RF-02 | Interacción entre requisitos | Sola es inofensiva (X empieza). Combinada con RF-07, "gana quien inició" significa "gana X", siempre |
| RNF-03 | Comportamiento no definido | Fija el límite pero no qué pasa al superarlo. Quien implementa (persona o agente) rellena el hueco con una decisión invisible |
| RNF-05 | Métrica de proceso que no mide calidad | 98,5 % de cobertura sobre reglas equivocadas. La cobertura mide que el código se ejecuta, no que haga lo correcto |
| Justicia | Expectativa omitida | Era la única cifra difícil de medir, y por eso se quedó sin RNF. Era justamente la que habría detectado el problema |
| RF-11 | Evidencia sin criterio | La simulación muestra en pantalla X 73 % frente a O 27 %, pero ningún requisito dice que eso sea un problema |

## La evidencia

Todas las cifras salen de `npm run evidencia` (semilla 2026, 1.000 partidas).

### Juego perfecto (búsqueda exhaustiva del árbol de juego)

| Reglas | Resultado con juego perfecto |
|---|---|
| Triqui clásico | Empate |
| Solo RF-03 (sobrescribir) | Empate |
| Solo RF-05 (sin diagonales) | Empate |
| Solo RF-07 (desempate) | **Gana X** |
| POC (los tres defectos) | **Gana X** |

El origen del sesgo es RF-07, que nace de RNF-01. RF-03 y RF-05 dañan el juego de otra forma, como muestra la siguiente tabla.

### Partidas aleatorias

| Reglas | X | O | Empate |
|---|---|---|---|
| Triqui clásico | 58,6 % | 29 % | 12,4 % |
| Solo RF-03 (sobrescribir) | 25,2 % | 13,4 % | 61,4 % |
| Solo RF-05 (sin diagonales) | 46,7 % | 19 % | 34,3 % |
| Solo RF-07 (desempate) | 71 % | 29 % | 0 % |
| POC (los tres defectos) | **73,3 %** | **26,7 %** | 0 % |
| POC, si nadie sobrescribe por cortesía | **81 %** | **19 %** | 0 % |

Lo que muestra:

1. **RF-03 y RF-05 producen más empates**, de 12,4 % a 61,4 % y 34,3 %. Es lo contrario de lo que pedía CAP-03.
2. **RF-07 convierte cada empate en una victoria**, y como X siempre tiene una ficha más o gana la igualdad, casi todas son de X.
3. Cuanto más limpio juegan las personas, peor le va a O: si nadie sobrescribe, X gana el 81 %.

En el triqui clásico, X también gana más que O cuando se juega al azar, porque empezar da ventaja. Pero con juego perfecto el clásico es empate. **El POC convierte esa ventaja en una victoria asegurada.**

### La partida tablas de toda la vida

```
X | O | X
X | O | O
O | X | X
```

Nadie hizo tres en línea. En el POC, **gana X por desempate, con 5 fichas contra 4**. Toda partida tablas sin sobrescrituras termina así.

## Por qué todo sale en verde

- **Las pruebas se escribieron desde los requisitos.** Algunas consagran el defecto: *"tres en diagonal no es fila ni columna: la partida sigue"* y *"marca también una casilla que ya tiene ficha"* (`tests/rf.test.js`).
- **La trazabilidad es perfecta hacia los requisitos**, pero nadie la hizo hacia la intención. La matriz dice "Cumple" en las 18 filas.
- **La cobertura es alta** porque las reglas equivocadas también se ejecutan.
- **Las pruebas escritas desde la iniciativa fallan:** `npm run test:intencion` corre 4 pruebas y fallan las 4.

## Lección para el trabajo con agentes de IA

1. **El agente implementa la especificación con fidelidad.** Si el requisito está mal, el agente lo construye rápido, bien estructurado y con pruebas en verde. La calidad del resultado no puede superar la de la especificación.
2. **Lo que el requisito no decide, lo decide el agente** (RNF-03). Hay que revisar la sección "Decisiones de implementación" de cualquier entrega.
3. **Las pruebas generadas desde los requisitos validan los requisitos, no el negocio.** Los criterios de aceptación deben salir de la iniciativa.
4. **Se verifica contra la fuente, no contra el documento derivado.** Si la iniciativa y el requisito dicen cosas distintas, prevalece la iniciativa.
5. **Una cifra difícil de medir no se omite: se convierte en pregunta.** "Menos empates" y "justicia" chocan entre sí en el triqui clásico. Ese choque debió llegar al patrocinador como pregunta abierta, no resolverse con un 100 %.

## Preguntas para la discusión

1. ¿Qué RNF habría detectado el problema antes de escribir código?
2. RNF-01 tiene cifra, unidad y condición. ¿Por qué no basta con eso para que sea un buen RNF?
3. ¿Quién debió detectar el defecto: el analista, el agente, el revisor o el patrocinador que aprobó?
4. La simulación mostraba 73 % frente a 27 %. ¿Por qué nadie la cuestionó?
5. ¿Qué pregunta debió hacérsele al patrocinador sobre los empates?

## Requisitos corregidos

Ver [`requisitos-corregidos.md`](requisitos-corregidos.md).
