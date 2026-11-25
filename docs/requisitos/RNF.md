# Requerimientos no funcionales · Triqui

| Dato | Valor |
|---|---|
| Fuente | [`docs/iniciativa.md`](../iniciativa.md) |
| Norma | ISO/IEC 25010 (versión 2011) |
| Versión | 1.0 |
| Estado | Aprobado por el patrocinador |
| Total | 7 RNF · 6 categorías |

| ID | Requerimiento | Categoría ISO/IEC 25010 | Métrica | CAP |
|---|---|---|---|---|
| RNF-01 | Toda partida debe terminar con un ganador declarado. | Adecuación funcional | El 100 % de las partidas termina con ganador, medido sobre 1.000 partidas simuladas | CAP-03 |
| RNF-02 | Toda partida debe terminar en un número acotado de jugadas. | Eficiencia de desempeño | El 100 % de las partidas termina en 9 jugadas o menos, medido sobre 1.000 partidas simuladas | CAP-02 |
| RNF-03 | Cada turno debe resolverse rápido para que la partida no se alargue. | Eficiencia de desempeño | El 100 % de los turnos se completa en menos de 10 segundos desde que empieza | CAP-02 |
| RNF-04 | El jugador debe marcar una casilla con una sola acción, sin confirmaciones. | Usabilidad | El 100 % de las jugadas se hace con 1 clic o 1 toque, sin ventanas de confirmación, y la ficha aparece en menos de 100 ms | CAP-04 |
| RNF-05 | La lógica del juego debe estar cubierta por pruebas automáticas. | Mantenibilidad | Al menos el 90 % de las líneas de `src/logica/` se ejecuta en las pruebas automáticas | CAP-05 |
| RNF-06 | El juego debe funcionar en celular y computador sin instalar nada. | Portabilidad | Funciona abriendo `index.html` en Chrome, Edge y Firefox (dos últimas versiones), en pantallas de 360 px a 1920 px de ancho | CAP-04 |
| RNF-07 | El marcador debe conservarse si se recarga la página. | Fiabilidad | El 100 % de las recargas en el mismo navegador conserva el marcador anterior | CAP-05 |

## Trazabilidad con las expectativas del negocio

| Expectativa de la iniciativa | Cifra esperada | RNF |
|---|---|---|
| Duración de una partida | Máximo 2 minutos | RNF-02 y RNF-03: 9 jugadas × 10 s = 90 s |
| Desenlace | Menos empates que el triqui de papel | RNF-01: 0 empates |
| Dispositivos | Celular y computador, sin instalar nada | RNF-06 |
| Marcador | Se conserva si se recarga la página | RNF-07 |
