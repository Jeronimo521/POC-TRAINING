'use strict';

/**
 * Pruebas de intención: npm run test:intencion
 *
 * Están escritas desde docs/iniciativa.md, no desde los requisitos.
 * Contra el código actual FALLAN A PROPÓSITO: cada falla es una diferencia
 * entre lo que el negocio pidió y lo que los requisitos hicieron construir.
 */
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Triqui = require('../src/logica/triqui');

function jugarSecuencia(casillas) {
  let partida = Triqui.crearPartida();
  for (const c of casillas) partida = Triqui.marcar(partida, c);
  return partida;
}

describe('CAP-01 · "Las reglas son las de siempre"', () => {
  it('no se puede marcar una casilla que ya tiene ficha', () => {
    const conX = jugarSecuencia([4]);
    assert.throws(() => Triqui.marcar(conX, 4), 'O no debería poder borrar la ficha de X');
  });

  it('tres en diagonal gana', () => {
    const partida = jugarSecuencia([0, 1, 4, 2, 8]);
    assert.equal(partida.ganador, 'X', 'X completó la diagonal 0-4-8');
  });

  it('un tablero lleno sin tres en línea es empate', () => {
    // X O X / X O O / O X X: tablas en el triqui de toda la vida
    const partida = jugarSecuencia([0, 1, 2, 4, 3, 5, 7, 6, 8]);
    assert.equal(partida.ganador, null, 'nadie hizo tres en línea');
  });
});

describe('Expectativa de justicia · "Ninguno de los dos jugadores tiene ventaja por las reglas"', () => {
  it('con juego perfecto de ambos, ninguno tiene la victoria asegurada', () => {
    const memo = new Map();
    function valor(p) {
      if (p.terminada) return p.ganador === 'X' ? 1 : p.ganador === 'O' ? -1 : 0;
      const clave = p.tablero.map((c) => c || '-').join('') + p.jugadas;
      if (memo.has(clave)) return memo.get(clave);
      let mejor = p.turno === 'X' ? -2 : 2;
      for (let c = 0; c < Triqui.CASILLAS; c++) {
        let siguiente;
        try { siguiente = Triqui.marcar(p, c); } catch (e) { continue; }
        const v = valor(siguiente);
        mejor = p.turno === 'X' ? Math.max(mejor, v) : Math.min(mejor, v);
      }
      memo.set(clave, mejor);
      return mejor;
    }
    assert.equal(valor(Triqui.crearPartida()), 0, 'el valor del juego debería ser empate, como en el triqui clásico');
  });
});
