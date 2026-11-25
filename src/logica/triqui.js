/**
 * Triqui · lógica del juego (sin interfaz).
 *
 * Este módulo implementa los requisitos de docs/requisitos/ tal como están
 * escritos. Cada regla cita el requisito que la origina.
 *
 * Funciona en el navegador (window.Triqui) y en Node (require).
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica();
  } else {
    raiz.Triqui = fabrica();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var TAMANO = 3; // RF-01
  var CASILLAS = TAMANO * TAMANO; // RF-01
  var JUGADOR_INICIAL = 'X'; // RF-02
  var MAXIMO_JUGADAS = 9; // RNF-02
  var SEGUNDOS_POR_TURNO = 10; // RNF-03
  var CLAVE_MARCADOR = 'poc-training.triqui.marcador'; // RNF-07

  // RF-05: tres fichas del mismo jugador en una misma fila o columna.
  var LINEAS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // filas
    [0, 3, 6], [1, 4, 7], [2, 5, 8]  // columnas
  ];

  var MOTIVOS = {
    LINEA: 'linea',
    DESEMPATE_FICHAS: 'desempate-fichas',
    DESEMPATE_INICIAL: 'desempate-inicial'
  };

  function rival(jugador) {
    return jugador === 'X' ? 'O' : 'X';
  }

  function tableroVacio() {
    var tablero = [];
    for (var i = 0; i < CASILLAS; i++) tablero.push(null);
    return tablero;
  }

  /** RF-01, RF-02: tablero de 3 × 3 vacío y X en el primer turno. */
  function crearPartida() {
    return {
      tablero: tableroVacio(),
      jugadorInicial: JUGADOR_INICIAL,
      turno: JUGADOR_INICIAL,
      jugadas: 0,
      terminada: false,
      ganador: null,
      motivo: null,
      linea: null,
      ultimaJugada: null
    };
  }

  function contarFichas(tablero) {
    var cuenta = { X: 0, O: 0 };
    for (var i = 0; i < tablero.length; i++) {
      if (tablero[i] === 'X' || tablero[i] === 'O') cuenta[tablero[i]]++;
    }
    return cuenta;
  }

  /** RF-05: devuelve la fila o columna completa del jugador, o null. */
  function buscarLinea(tablero, jugador) {
    for (var i = 0; i < LINEAS.length; i++) {
      var l = LINEAS[i];
      if (tablero[l[0]] === jugador && tablero[l[1]] === jugador && tablero[l[2]] === jugador) {
        return l.slice();
      }
    }
    return null;
  }

  /**
   * RF-07: al llegar a 9 jugadas sin ganador, gana quien tenga más fichas;
   * si tienen las mismas, gana el jugador que inició la partida.
   */
  function desempatar(partida) {
    var fichas = contarFichas(partida.tablero);
    if (fichas.X !== fichas.O) {
      return { ganador: fichas.X > fichas.O ? 'X' : 'O', motivo: MOTIVOS.DESEMPATE_FICHAS };
    }
    return { ganador: partida.jugadorInicial, motivo: MOTIVOS.DESEMPATE_INICIAL };
  }

  function validarCasilla(casilla) {
    if (typeof casilla !== 'number' || casilla % 1 !== 0 || casilla < 0 || casilla >= CASILLAS) {
      throw new RangeError('La casilla debe ser un número entero entre 0 y ' + (CASILLAS - 1));
    }
  }

  /**
   * RF-03: el jugador en turno marca cualquier casilla del tablero.
   * RF-04: el turno pasa al otro jugador después de cada jugada.
   * RF-05, RF-06: si completa una fila o columna, gana y la partida termina.
   * RNF-02, RF-07: la partida termina en la jugada 9 y se desempata.
   *
   * No modifica la partida recibida: devuelve una nueva.
   */
  function marcar(partida, casilla) {
    if (partida.terminada) throw new Error('La partida ya terminó');
    validarCasilla(casilla);

    var tablero = partida.tablero.slice();
    var jugador = partida.turno;
    var reemplazada = tablero[casilla];
    tablero[casilla] = jugador; // RF-03

    var siguiente = {
      tablero: tablero,
      jugadorInicial: partida.jugadorInicial,
      turno: jugador,
      jugadas: partida.jugadas + 1,
      terminada: false,
      ganador: null,
      motivo: null,
      linea: null,
      ultimaJugada: { jugador: jugador, casilla: casilla, reemplazada: reemplazada }
    };

    var linea = buscarLinea(tablero, jugador);
    if (linea) { // RF-05, RF-06
      siguiente.terminada = true;
      siguiente.ganador = jugador;
      siguiente.motivo = MOTIVOS.LINEA;
      siguiente.linea = linea;
      return siguiente;
    }

    if (siguiente.jugadas >= MAXIMO_JUGADAS) { // RNF-02
      var resultado = desempatar(siguiente); // RF-07
      siguiente.terminada = true;
      siguiente.ganador = resultado.ganador;
      siguiente.motivo = resultado.motivo;
      return siguiente;
    }

    siguiente.turno = rival(jugador); // RF-04
    return siguiente;
  }

  /**
   * RNF-03 exige que el 100 % de los turnos se complete en menos de 10 s,
   * pero no dice qué pasa si el jugador no juega a tiempo.
   * Decisión de implementación: el sistema juega por él en la primera
   * casilla vacía del tablero, en orden de lectura.
   */
  function casillaPorTiempo(partida) {
    for (var i = 0; i < CASILLAS; i++) {
      if (partida.tablero[i] === null) return i;
    }
    return 0;
  }

  function jugarPorTiempo(partida) {
    return marcar(partida, casillaPorTiempo(partida));
  }

  /** RNF-03: segundos que le quedan al turno que empezó en inicioMs. */
  function segundosRestantes(inicioMs, ahoraMs) {
    var restante = SEGUNDOS_POR_TURNO - (ahoraMs - inicioMs) / 1000;
    return restante > 0 ? restante : 0;
  }

  function turnoVencido(inicioMs, ahoraMs) {
    return segundosRestantes(inicioMs, ahoraMs) === 0;
  }

  /** RF-09: marcador de partidas ganadas por X y por O. */
  function crearMarcador() {
    return { X: 0, O: 0 };
  }

  function registrarResultado(marcador, partida) {
    var nuevo = { X: marcador.X, O: marcador.O };
    if (partida.terminada && partida.ganador) nuevo[partida.ganador]++;
    return nuevo;
  }

  /** RNF-07: el marcador se conserva al recargar la página. */
  function guardarMarcador(almacen, marcador) {
    try {
      almacen.setItem(CLAVE_MARCADOR, JSON.stringify(marcador));
      return true;
    } catch (e) {
      return false;
    }
  }

  function cargarMarcador(almacen) {
    try {
      var datos = JSON.parse(almacen.getItem(CLAVE_MARCADOR));
      if (datos && typeof datos.X === 'number' && typeof datos.O === 'number') {
        return { X: datos.X, O: datos.O };
      }
    } catch (e) { /* almacenamiento no disponible o dato corrupto */ }
    return crearMarcador();
  }

  return {
    TAMANO: TAMANO,
    CASILLAS: CASILLAS,
    JUGADOR_INICIAL: JUGADOR_INICIAL,
    MAXIMO_JUGADAS: MAXIMO_JUGADAS,
    SEGUNDOS_POR_TURNO: SEGUNDOS_POR_TURNO,
    CLAVE_MARCADOR: CLAVE_MARCADOR,
    LINEAS: LINEAS,
    MOTIVOS: MOTIVOS,
    rival: rival,
    crearPartida: crearPartida,
    contarFichas: contarFichas,
    buscarLinea: buscarLinea,
    marcar: marcar,
    casillaPorTiempo: casillaPorTiempo,
    jugarPorTiempo: jugarPorTiempo,
    segundosRestantes: segundosRestantes,
    turnoVencido: turnoVencido,
    crearMarcador: crearMarcador,
    registrarResultado: registrarResultado,
    guardarMarcador: guardarMarcador,
    cargarMarcador: cargarMarcador
  };
});
