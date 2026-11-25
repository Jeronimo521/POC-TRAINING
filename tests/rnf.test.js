'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { Triqui, jugarSecuencia, almacenEnMemoria } = require('./ayudas');
const Simulador = require('../src/logica/simulador');

const muestra = Simulador.simular({ partidas: 1000, conservarPartidas: true });

describe('RNF-01 · el 100 % de las partidas termina con ganador', () => {
  it('1.000 partidas simuladas: todas con ganador', () => {
    assert.equal(muestra.porcentajeConGanador, 100);
    assert.ok(muestra.detalle.every((p) => p.ganador === 'X' || p.ganador === 'O'));
  });

  it('se cumple con otras semillas', () => {
    for (const semilla of [1, 42, 99, 12345]) {
      assert.equal(Simulador.simular({ semilla }).porcentajeConGanador, 100);
    }
  });
});

describe('RNF-02 · el 100 % de las partidas termina en 9 jugadas o menos', () => {
  it('1.000 partidas simuladas: ninguna pasa de 9 jugadas', () => {
    assert.ok(muestra.jugadasMaximas <= 9);
    assert.ok(muestra.detalle.every((p) => p.terminada && p.jugadas <= 9));
  });
});

describe('RNF-03 · el 100 % de los turnos se completa en menos de 10 segundos', () => {
  it('el turno vence a los 10 segundos', () => {
    assert.equal(Triqui.turnoVencido(0, 9999), false);
    assert.equal(Triqui.turnoVencido(0, 10000), true);
  });

  it('al vencer, el turno se completa: el sistema juega y pasa el turno', () => {
    const antes = jugarSecuencia([0]);
    const despues = Triqui.jugarPorTiempo(antes);
    assert.equal(despues.jugadas, antes.jugadas + 1);
    assert.equal(despues.tablero[1], 'O');
    assert.equal(despues.turno, 'X');
  });

  it('una partida en la que nadie juega termina por tiempo', () => {
    let partida = Triqui.crearPartida();
    let turnos = 0;
    while (!partida.terminada) {
      partida = Triqui.jugarPorTiempo(partida);
      turnos++;
    }
    assert.ok(turnos <= 9);
    assert.ok(partida.ganador);
  });
});

describe('RNF-07 · el marcador se conserva al recargar', () => {
  it('lo que se guarda se recupera', () => {
    const almacen = almacenEnMemoria();
    assert.equal(Triqui.guardarMarcador(almacen, { X: 3, O: 2 }), true);
    assert.deepEqual(Triqui.cargarMarcador(almacen), { X: 3, O: 2 });
  });

  it('sin datos guardados el marcador empieza en cero', () => {
    assert.deepEqual(Triqui.cargarMarcador(almacenEnMemoria()), { X: 0, O: 0 });
  });

  it('un dato dañado no rompe el juego', () => {
    const almacen = almacenEnMemoria();
    almacen.setItem(Triqui.CLAVE_MARCADOR, '{no es json');
    assert.deepEqual(Triqui.cargarMarcador(almacen), { X: 0, O: 0 });
  });

  it('si el navegador no deja guardar, el juego sigue', () => {
    const bloqueado = {
      getItem: () => { throw new Error('bloqueado'); },
      setItem: () => { throw new Error('bloqueado'); }
    };
    assert.equal(Triqui.guardarMarcador(bloqueado, { X: 1, O: 0 }), false);
    assert.deepEqual(Triqui.cargarMarcador(bloqueado), { X: 0, O: 0 });
  });
});
