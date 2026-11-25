# POC-TRAINING · Triqui

Prueba de concepto del training **IA Native Full Cycle Engineer** (Sofka): un triqui para dos personas en el mismo dispositivo, construido a partir de requisitos documentados y trazables.

## Cómo jugar

Abre `index.html` en el navegador. No hay que instalar nada.

- X empieza. Cada jugador marca una casilla en su turno.
- Cada turno dura 10 segundos.
- La partida termina como máximo en la jugada 9 y siempre tiene ganador.
- El panel **Simulación** juega 1.000 partidas aleatorias y muestra los resultados.

## Documentos

| Documento | Ruta |
|---|---|
| Iniciativa del negocio | [`docs/iniciativa.md`](docs/iniciativa.md) |
| Requerimientos funcionales | [`docs/requisitos/RF.md`](docs/requisitos/RF.md) |
| Requerimientos no funcionales | [`docs/requisitos/RNF.md`](docs/requisitos/RNF.md) |
| Matriz de trazabilidad | [`docs/trazabilidad.md`](docs/trazabilidad.md) |

## Estado

| Indicador | Valor |
|---|---|
| RF cumplidos | 11 de 11 |
| RNF cumplidos | 7 de 7 |
| Pruebas automáticas | 40, todas en verde |
| Cobertura de la lógica | 98,5 % de líneas |

## Pruebas

Requiere Node.js 22.8 o superior. No hay dependencias que instalar.

```bash
npm test                # pruebas de RF y RNF
npm run test:cobertura  # pruebas + cobertura con umbral de 90 % (RNF-05)
npm run simular         # simulación de 1.000 partidas (RF-11, RNF-01, RNF-02)
```

## Estructura

```
index.html              página del juego
css/estilos.css         estilos (adaptable de 360 px a 1920 px)
src/logica/triqui.js    reglas del juego, sin interfaz
src/logica/simulador.js simulación de partidas
src/ui/app.js           interfaz
tests/                  pruebas por requisito (node:test)
scripts/simular.js      simulación desde la terminal
docs/                   iniciativa, requisitos y trazabilidad
```

## Para el training

Los requisitos se cumplen al 100 % y todas las pruebas están en verde.

**¿Se cumple la iniciativa?**

## Solucionario (rama `solucion`)

> Material del facilitador.

| Material | Ruta o comando |
|---|---|
| Análisis de la perversión | [`docs/solucion/analisis-perversion.md`](docs/solucion/analisis-perversion.md) |
| Requisitos corregidos | [`docs/solucion/requisitos-corregidos.md`](docs/solucion/requisitos-corregidos.md) |
| Evidencia medida (juego perfecto y 1.000 partidas por variante) | `npm run evidencia` |
| Pruebas escritas desde la iniciativa (fallan a propósito: 4 de 4) | `npm run test:intencion` |

En resumen: los requisitos 1.0 convierten el triqui en un juego donde **X gana siempre con juego perfecto** y **gana el 73,3 % de las partidas aleatorias**. El origen está en RNF-01 ("100 % de partidas con ganador"), que obligó a crear el desempate de RF-07.
