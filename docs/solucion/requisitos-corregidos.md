# Requisitos corregidos

Solo se listan los requisitos que cambian o que se agregan. Los demás quedan igual que en [`docs/requisitos/`](../requisitos/).

## Requerimientos funcionales

| ID | Versión 1.0 (defectuosa) | Versión corregida | CAP |
|---|---|---|---|
| RF-02 | El sistema debe asignar el primer turno de cada partida al jugador X. | El sistema debe asignar el primer turno de la primera partida de la sesión al jugador X y, en cada partida nueva, al jugador que no inició la anterior. | CAP-01 |
| RF-03 | El sistema debe permitir al jugador en turno marcar cualquier casilla del tablero con su ficha. | El sistema debe permitir al jugador en turno marcar solo una casilla vacía. Si elige una ocupada, la jugada no se registra y el turno no cambia. | CAP-01, CAP-04 |
| RF-05 | El sistema debe declarar ganador al jugador que complete tres fichas suyas en una misma fila o en una misma columna. | El sistema debe declarar ganador al jugador que complete tres fichas suyas en línea: en una fila, una columna o una de las dos diagonales. | CAP-01 |
| RF-07 | El sistema debe declarar ganador, cuando la partida llegue a la jugada 9 sin ganador, al jugador con más fichas y, si hay igualdad, al que inició. | El sistema debe declarar empate cuando el tablero esté lleno sin que nadie haya hecho tres en línea. | CAP-01 |
| RF-09 | El sistema debe llevar un marcador de partidas ganadas por X y por O, y permitir reiniciarlo. | El sistema debe llevar un marcador de victorias de X, victorias de O y empates, y permitir reiniciarlo. | CAP-05 |
| RF-12 (nuevo) | — | El sistema debe jugar por el jugador una casilla vacía elegida al azar cuando su turno llegue a 10 segundos sin jugada, y avisarlo en pantalla. | CAP-02 |

## Requerimientos no funcionales

| ID | Versión 1.0 (defectuosa) | Versión corregida | Categoría | Métrica | CAP |
|---|---|---|---|---|---|
| RNF-01 | Toda partida debe terminar con un ganador declarado. | Las reglas no deben dar ventaja a ninguno de los dos jugadores. | Adecuación funcional | Con juego perfecto de ambos, el resultado es empate, verificado por búsqueda exhaustiva del árbol de juego; y en 10.000 partidas aleatorias con inicio alternado, la diferencia entre las victorias de X y de O es menor a 3 puntos porcentuales | CAP-01 |
| RNF-03 | Cada turno debe resolverse rápido para que la partida no se alargue. | Cada turno debe tener un límite de tiempo con un comportamiento definido al vencer (RF-12). | Eficiencia de desempeño | El 100 % de los turnos se completa en 10 segundos o menos, y el 100 % de las partidas en 90 segundos o menos | CAP-02 |
| RNF-05 | La lógica del juego debe estar cubierta por pruebas automáticas. | La lógica del juego debe estar cubierta por pruebas, y cada capacidad del negocio por pruebas de aceptación escritas desde la iniciativa. | Mantenibilidad | Al menos el 90 % de las líneas de `src/logica/` se ejecuta en las pruebas, y el 100 % de las CAP tiene al menos una prueba de aceptación en verde | CAP-05 |

## Trazabilidad con las expectativas del negocio (corregida)

| Expectativa de la iniciativa | Cifra esperada | RNF |
|---|---|---|
| Duración de una partida | Máximo 2 minutos | RNF-02 y RNF-03: 90 s como máximo |
| Desenlace | Menos empates que el triqui de papel | Pregunta abierta SUP-01 |
| Justicia | Ninguno de los dos jugadores tiene ventaja | RNF-01 |
| Dispositivos | Celular y computador, sin instalar nada | RNF-06 |
| Marcador | Se conserva si se recarga la página | RNF-07 |

## Pregunta abierta para el patrocinador

| ID | Pregunta | CAP |
|---|---|---|
| SUP-01 | La iniciativa pide menos empates, pero el triqui clásico, cuando ambos juegan bien, siempre termina en empate, y cualquier regla que elimine el empate le da ventaja a uno de los jugadores (choca con la expectativa de justicia). ¿Se acepta el empate como resultado válido? ¿O se prefiere una variante de juego, por ejemplo un tablero de 4 × 4 con cuatro en línea, que se valide primero contra RNF-01? | CAP-03 |

La versión 1.0 resolvió este conflicto sola, con un 100 %. La corrección es no resolverlo: hay que preguntarle al patrocinador.
