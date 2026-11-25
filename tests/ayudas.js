'use strict';

const Triqui = require('../src/logica/triqui');

/** Juega una secuencia de casillas desde una partida nueva. */
function jugarSecuencia(casillas) {
  let partida = Triqui.crearPartida();
  for (const casilla of casillas) {
    partida = Triqui.marcar(partida, casilla);
  }
  return partida;
}

/** Almacenamiento en memoria con la misma interfaz que localStorage. */
function almacenEnMemoria() {
  const datos = new Map();
  return {
    getItem: (clave) => (datos.has(clave) ? datos.get(clave) : null),
    setItem: (clave, valor) => datos.set(clave, String(valor))
  };
}

module.exports = { Triqui, jugarSecuencia, almacenEnMemoria };
