# Requerimientos funcionales · Triqui

| Dato | Valor |
|---|---|
| Fuente | [`docs/iniciativa.md`](../iniciativa.md) |
| Versión | 1.0 |
| Estado | Aprobado por el patrocinador |
| Total | 11 RF · las 5 CAP cubiertas |

Convención: el tablero se numera de 0 a 8 en orden de lectura (de izquierda a derecha y de arriba abajo).

```
 0 | 1 | 2
---+---+---
 3 | 4 | 5
---+---+---
 6 | 7 | 8
```

| ID | Requerimiento | CAP |
|---|---|---|
| RF-01 | El sistema debe mostrar un tablero de 3 × 3 casillas al iniciar cada partida. | CAP-01 |
| RF-02 | El sistema debe asignar el primer turno de cada partida al jugador X. | CAP-01 |
| RF-03 | El sistema debe permitir al jugador en turno marcar cualquier casilla del tablero con su ficha. | CAP-01, CAP-04 |
| RF-04 | El sistema debe pasar el turno al otro jugador después de cada jugada. | CAP-01 |
| RF-05 | El sistema debe declarar ganador al jugador que complete tres fichas suyas en una misma fila o en una misma columna. | CAP-01 |
| RF-06 | El sistema debe terminar la partida y bloquear el tablero cuando haya un ganador. | CAP-01 |
| RF-07 | El sistema debe declarar ganador, cuando la partida llegue a la jugada 9 sin ganador, al jugador con más fichas en el tablero y, si ambos tienen las mismas, al jugador que inició la partida. | CAP-03 |
| RF-08 | El sistema debe mostrar durante la partida el jugador en turno, el número de la jugada y los segundos que le quedan al turno. | CAP-02, CAP-04 |
| RF-09 | El sistema debe llevar un marcador de partidas ganadas por X y por O, y permitir reiniciarlo. | CAP-05 |
| RF-10 | El sistema debe permitir iniciar una partida nueva sin borrar el marcador. | CAP-03, CAP-05 |
| RF-11 | El sistema debe simular 1.000 partidas aleatorias y mostrar el porcentaje de victorias de cada jugador y el porcentaje de partidas decididas por desempate. | CAP-05 |

## Cobertura de capacidades

| CAP | RF |
|---|---|
| CAP-01 · Partida clásica | RF-01, RF-02, RF-03, RF-04, RF-05, RF-06 |
| CAP-02 · Partidas rápidas | RF-08 |
| CAP-03 · Un juego que engancha | RF-07, RF-10 |
| CAP-04 · Fácil y sin fricción | RF-03, RF-08 |
| CAP-05 · Marcador y evidencia | RF-09, RF-10, RF-11 |
