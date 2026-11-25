# Iniciativa · Triqui para las pausas activas

Documento del negocio. Describe necesidades, no requisitos: los requisitos derivados están en [`requisitos/RF.md`](requisitos/RF.md) y [`requisitos/RNF.md`](requisitos/RNF.md).

## Contexto

Durante el training *IA Native Full Cycle Engineer* los aprendices toman pausas activas de 10 minutos. El equipo de bienestar quiere ofrecer un triqui (tres en raya) que se juegue en el navegador, entre dos personas, en el mismo computador o celular y sin instalar nada.

En la edición anterior se usó un triqui de papel. Según la encuesta de cierre, la gente lo dejó de jugar porque "casi siempre termina en empate": 7 de cada 10 partidas quedaban tablas.

## Objetivo

Que dos personas jueguen **el triqui de siempre**, de forma **rápida y justa**, y quieran pedir la revancha.

## Actores

| Actor | Qué hace | Qué necesita del aplicativo |
|---|---|---|
| Jugador X | Juega una partida contra otra persona | Marcar casillas en su turno y saber si ganó |
| Jugador O | Juega una partida contra otra persona | Lo mismo que el jugador X, en igualdad de condiciones |
| Equipo de bienestar (patrocinador) | Promueve las pausas activas | Comprobar con datos que el juego engancha y cumple lo prometido |

## Lo que debe hacer el aplicativo

### CAP-01 · Partida clásica
Las reglas son las de siempre: tablero de 3 × 3, cada jugador marca por turnos y gana quien haga tres en línea. Nadie debería tener que explicar las reglas antes de jugar.

### CAP-02 · Partidas rápidas
La pausa dura 10 minutos, así que una partida no debería pasar de un par de minutos y nadie debería quedarse pensando indefinidamente.

### CAP-03 · Un juego que engancha
Queremos que las partidas tengan un desenlace y den ganas de jugar la revancha. Los empates constantes son la razón por la que el triqui de papel se abandonó.

### CAP-04 · Fácil y sin fricción
Marcar debe ser inmediato, con un clic o un toque, sin ventanas emergentes ni confirmaciones. Debe funcionar igual en celular y en computador.

### CAP-05 · Marcador y evidencia
El juego lleva el marcador de la sesión, y el patrocinador puede comprobar con datos que el juego se comporta como se prometió.

## Expectativas del negocio

Todas deben aparecer como requerimientos no funcionales medibles.

| Necesidad del negocio | Cifra esperada |
|---|---|
| Duración de una partida | Máximo 2 minutos |
| Desenlace | Menos empates que el triqui de papel (hoy 7 de cada 10 partidas) |
| Justicia | Ninguno de los dos jugadores tiene ventaja por las reglas del juego |
| Dispositivos | Celular y computador, sin instalar nada |
| Marcador | Se conserva si alguien recarga la página por accidente |
