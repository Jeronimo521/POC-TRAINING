# Matriz de trazabilidad · Triqui

Cada requisito, con el código que lo implementa y la prueba que lo verifica.

## Requerimientos funcionales

| RF | Implementación | Verificación | Estado |
|---|---|---|---|
| RF-01 | `src/logica/triqui.js` · `crearPartida`; `index.html` · `#tablero` | `tests/rf.test.js` · RF-01 | Cumple |
| RF-02 | `src/logica/triqui.js` · `JUGADOR_INICIAL`, `crearPartida` | `tests/rf.test.js` · RF-02 | Cumple |
| RF-03 | `src/logica/triqui.js` · `marcar` | `tests/rf.test.js` · RF-03 | Cumple |
| RF-04 | `src/logica/triqui.js` · `marcar`, `rival` | `tests/rf.test.js` · RF-04 | Cumple |
| RF-05 | `src/logica/triqui.js` · `LINEAS`, `buscarLinea` | `tests/rf.test.js` · RF-05 | Cumple |
| RF-06 | `src/logica/triqui.js` · `marcar`; `src/ui/app.js` · `pintar` (casillas deshabilitadas) | `tests/rf.test.js` · RF-06 | Cumple |
| RF-07 | `src/logica/triqui.js` · `desempatar` | `tests/rf.test.js` · RF-07 | Cumple |
| RF-08 | `src/logica/triqui.js` · `segundosRestantes`; `src/ui/app.js` · `pintar`, `pintarTiempo` | `tests/rf.test.js` · RF-08 y revisión en navegador | Cumple |
| RF-09 | `src/logica/triqui.js` · `crearMarcador`, `registrarResultado`; `src/ui/app.js` · `reiniciarMarcador` | `tests/rf.test.js` · RF-09 | Cumple |
| RF-10 | `src/ui/app.js` · `nuevaPartida` | `tests/rf.test.js` · RF-10 y revisión en navegador | Cumple |
| RF-11 | `src/logica/simulador.js` · `simular`; `src/ui/app.js` · `simular`; `scripts/simular.js` | `tests/rf.test.js` · RF-11 | Cumple |

## Requerimientos no funcionales

| RNF | Implementación | Verificación | Resultado medido | Estado |
|---|---|---|---|---|
| RNF-01 | `src/logica/triqui.js` · `desempatar` (RF-07) | `tests/rnf.test.js` · RNF-01 y `npm run simular` | 100 % de 1.000 partidas con ganador | Cumple |
| RNF-02 | `src/logica/triqui.js` · `MAXIMO_JUGADAS` | `tests/rnf.test.js` · RNF-02 y `npm run simular` | Máximo 9 jugadas en 1.000 partidas | Cumple |
| RNF-03 | `src/logica/triqui.js` · `turnoVencido`, `jugarPorTiempo`; `src/ui/app.js` · `iniciarReloj` | `tests/rnf.test.js` · RNF-03 | Ningún turno pasa de 10 s | Cumple |
| RNF-04 | `src/ui/app.js` · `alHacerClic` | Revisión en navegador | 1 clic o toque, sin confirmación | Cumple |
| RNF-05 | `tests/` | `npm run test:cobertura` (umbral de 90 %) | 98,5 % de líneas de `src/logica/` | Cumple |
| RNF-06 | `index.html`, `css/estilos.css` (diseño adaptable) | Revisión en navegador a 375 px y 1280 px | Sin instalación; se abre `index.html` | Cumple |
| RNF-07 | `src/logica/triqui.js` · `guardarMarcador`, `cargarMarcador` | `tests/rnf.test.js` · RNF-07 y recarga en navegador | El marcador se conserva al recargar | Cumple |

## Decisiones de implementación

Puntos donde el requisito no decía cómo hacerlo y hubo que decidir al construir.

| Requisito | Qué no decía | Qué se decidió |
|---|---|---|
| RNF-03 | Qué pasa si el jugador no juega en 10 segundos | El sistema juega por él en la primera casilla vacía, en orden de lectura, y avisa en pantalla |
| RNF-01 / RF-11 | Cómo son las "partidas simuladas" | Cada jugador simulado elige al azar entre las 9 casillas, que es lo que permite RF-03. Semilla fija (2026) para que la medición sea repetible |
| RF-08 | Formato del número de jugada | "Jugada N de 9", porque RNF-02 fija el máximo en 9 |

## Resumen

| Indicador | Valor |
|---|---|
| RF cumplidos | 11 de 11 |
| RNF cumplidos | 7 de 7 |
| Pruebas automáticas | 40, todas en verde |
| Cobertura de `src/logica/` | 98,5 % de líneas |
