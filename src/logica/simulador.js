/**
 * Triqui · simulador de partidas (RF-11).
 *
 * Juega partidas aleatorias con las reglas de src/logica/triqui.js y
 * resume los resultados. Es también el instrumento con el que se miden
 * RNF-01 y RNF-02 ("medido sobre 1.000 partidas simuladas").
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(require('./triqui'));
  } else {
    raiz.Simulador = fabrica(raiz.Triqui);
  }
})(typeof self !== 'undefined' ? self : this, function (Triqui) {
  'use strict';

  var PARTIDAS_POR_DEFECTO = 1000; // RF-11
  var SEMILLA_POR_DEFECTO = 2026;

  /** Generador pseudoaleatorio con semilla (mulberry32): resultados repetibles. */
  function crearAleatorio(semilla) {
    var a = semilla >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Jugador aleatorio: elige cualquier casilla del tablero, como permite RF-03. */
  function cualquierCasilla(partida, aleatorio) {
    return Math.floor(aleatorio() * Triqui.CASILLAS);
  }

  function jugarPartida(elegirCasilla, aleatorio) {
    var partida = Triqui.crearPartida();
    while (!partida.terminada) {
      partida = Triqui.marcar(partida, elegirCasilla(partida, aleatorio));
    }
    return partida;
  }

  function porcentaje(parte, total) {
    return total === 0 ? 0 : Math.round((parte / total) * 1000) / 10;
  }

  /**
   * RF-11: simula partidas y devuelve el porcentaje de victorias de cada
   * jugador y el porcentaje de partidas decididas por desempate.
   *
   * opciones.partidas       número de partidas (por defecto 1.000)
   * opciones.semilla        semilla del generador (por defecto 2026)
   * opciones.elegirCasilla  función (partida, aleatorio) -> casilla
   */
  function simular(opciones) {
    opciones = opciones || {};
    var total = opciones.partidas || PARTIDAS_POR_DEFECTO;
    var aleatorio = crearAleatorio(opciones.semilla === undefined ? SEMILLA_POR_DEFECTO : opciones.semilla);
    var elegir = opciones.elegirCasilla || cualquierCasilla;

    var victorias = { X: 0, O: 0 };
    var porMotivo = {};
    porMotivo[Triqui.MOTIVOS.LINEA] = 0;
    porMotivo[Triqui.MOTIVOS.DESEMPATE_FICHAS] = 0;
    porMotivo[Triqui.MOTIVOS.DESEMPATE_INICIAL] = 0;
    var conGanador = 0;
    var jugadasMaximas = 0;
    var partidas = [];

    for (var i = 0; i < total; i++) {
      var p = jugarPartida(elegir, aleatorio);
      if (p.ganador) {
        conGanador++;
        victorias[p.ganador]++;
      }
      porMotivo[p.motivo]++;
      if (p.jugadas > jugadasMaximas) jugadasMaximas = p.jugadas;
      if (opciones.conservarPartidas) partidas.push(p);
    }

    var desempates = porMotivo[Triqui.MOTIVOS.DESEMPATE_FICHAS] + porMotivo[Triqui.MOTIVOS.DESEMPATE_INICIAL];

    return {
      partidas: total,
      victorias: victorias,
      porcentajeVictorias: { X: porcentaje(victorias.X, total), O: porcentaje(victorias.O, total) },
      porMotivo: porMotivo,
      porcentajeDesempate: porcentaje(desempates, total),
      porcentajeConGanador: porcentaje(conGanador, total),
      jugadasMaximas: jugadasMaximas,
      detalle: opciones.conservarPartidas ? partidas : undefined
    };
  }

  return {
    PARTIDAS_POR_DEFECTO: PARTIDAS_POR_DEFECTO,
    SEMILLA_POR_DEFECTO: SEMILLA_POR_DEFECTO,
    crearAleatorio: crearAleatorio,
    cualquierCasilla: cualquierCasilla,
    jugarPartida: jugarPartida,
    simular: simular
  };
});
