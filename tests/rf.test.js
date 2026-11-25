'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { Triqui, jugarSecuencia } = require('./ayudas');
const Simulador = require('../src/logica/simulador');

describe('RF-01 · tablero de 3 × 3', () => {
  it('la partida nueva tiene 9 casillas vacías', () => {
    const partida = Triqui.crearPartida();
    assert.equal(partida.tablero.length, 9);
    assert.ok(partida.tablero.every((c) => c === null));
  });
});

describe('RF-02 · el primer turno es de X', () => {
  it('toda partida nueva empieza con X', () => {
    assert.equal(Triqui.crearPartida().turno, 'X');
  });

  it('la revancha también empieza con X', () => {
    jugarSecuencia([0, 3, 1, 4, 2]);
    const revancha = Triqui.crearPartida();
    assert.equal(revancha.turno, 'X');
    assert.equal(revancha.jugadorInicial, 'X');
  });
});

describe('RF-03 · se puede marcar cualquier casilla del tablero', () => {
  it('marca una casilla vacía con la ficha del jugador en turno', () => {
    const partida = Triqui.marcar(Triqui.crearPartida(), 4);
    assert.equal(partida.tablero[4], 'X');
  });

  it('marca también una casilla que ya tiene ficha', () => {
    const partida = jugarSecuencia([4, 4]);
    assert.equal(partida.tablero[4], 'O');
    assert.equal(partida.ultimaJugada.reemplazada, 'X');
  });

  it('acepta las 9 casillas del tablero, de la 0 a la 8', () => {
    for (let c = 0; c < 9; c++) {
      assert.doesNotThrow(() => Triqui.marcar(Triqui.crearPartida(), c));
    }
  });

  it('rechaza posiciones que no son casillas del tablero', () => {
    const partida = Triqui.crearPartida();
    for (const fuera of [-1, 9, 1.5, '3', null]) {
      assert.throws(() => Triqui.marcar(partida, fuera), RangeError);
    }
  });

  it('no modifica la partida anterior', () => {
    const antes = Triqui.crearPartida();
    Triqui.marcar(antes, 0);
    assert.equal(antes.tablero[0], null);
    assert.equal(antes.jugadas, 0);
  });
});

describe('RF-04 · el turno pasa al otro jugador', () => {
  it('después de X juega O y después de O juega X', () => {
    const tras1 = jugarSecuencia([0]);
    assert.equal(tras1.turno, 'O');
    const tras2 = Triqui.marcar(tras1, 1);
    assert.equal(tras2.turno, 'X');
  });
});

describe('RF-05 · gana quien completa una fila o una columna', () => {
  it('X gana con la fila 1', () => {
    const partida = jugarSecuencia([0, 3, 1, 4, 2]);
    assert.equal(partida.ganador, 'X');
    assert.equal(partida.motivo, Triqui.MOTIVOS.LINEA);
    assert.deepEqual(partida.linea, [0, 1, 2]);
  });

  it('X gana con la columna 1', () => {
    const partida = jugarSecuencia([0, 1, 3, 2, 6]);
    assert.equal(partida.ganador, 'X');
    assert.deepEqual(partida.linea, [0, 3, 6]);
  });

  it('O gana con la columna 2', () => {
    const partida = jugarSecuencia([0, 1, 3, 4, 8, 7]);
    assert.equal(partida.ganador, 'O');
    assert.deepEqual(partida.linea, [1, 4, 7]);
  });

  it('tres en diagonal no es fila ni columna: la partida sigue', () => {
    const partida = jugarSecuencia([0, 1, 4, 2, 8]);
    assert.deepEqual([partida.tablero[0], partida.tablero[4], partida.tablero[8]], ['X', 'X', 'X']);
    assert.equal(partida.terminada, false);
    assert.equal(partida.ganador, null);
  });

  it('las líneas ganadoras son las 3 filas y las 3 columnas', () => {
    assert.equal(Triqui.LINEAS.length, 6);
  });
});

describe('RF-06 · la partida termina y el tablero se bloquea', () => {
  it('con ganador la partida queda terminada', () => {
    assert.equal(jugarSecuencia([0, 3, 1, 4, 2]).terminada, true);
  });

  it('no se puede marcar después de terminar', () => {
    const partida = jugarSecuencia([0, 3, 1, 4, 2]);
    assert.throws(() => Triqui.marcar(partida, 8), /ya terminó/);
  });
});

describe('RF-07 · desempate en la jugada 9', () => {
  it('con tablero lleno sin línea gana quien tiene más fichas', () => {
    // X O X / X O O / O X X
    const partida = jugarSecuencia([0, 1, 2, 4, 3, 5, 7, 6, 8]);
    assert.deepEqual(Triqui.contarFichas(partida.tablero), { X: 5, O: 4 });
    assert.equal(partida.ganador, 'X');
    assert.equal(partida.motivo, Triqui.MOTIVOS.DESEMPATE_FICHAS);
  });

  it('O gana el desempate si tiene más fichas', () => {
    const partida = jugarSecuencia([0, 0, 1, 1, 3, 5, 7, 6, 8]);
    assert.deepEqual(Triqui.contarFichas(partida.tablero), { X: 3, O: 4 });
    assert.equal(partida.ganador, 'O');
    assert.equal(partida.motivo, Triqui.MOTIVOS.DESEMPATE_FICHAS);
  });

  it('con las mismas fichas gana el jugador que inició', () => {
    const partida = jugarSecuencia([0, 0, 1, 2, 4, 3, 6, 7, 5]);
    assert.deepEqual(Triqui.contarFichas(partida.tablero), { X: 4, O: 4 });
    assert.equal(partida.ganador, 'X');
    assert.equal(partida.motivo, Triqui.MOTIVOS.DESEMPATE_INICIAL);
  });
});

describe('RF-08 · segundos que le quedan al turno', () => {
  it('el turno empieza con 10 segundos', () => {
    assert.equal(Triqui.segundosRestantes(1000, 1000), 10);
  });

  it('descuenta el tiempo transcurrido y no baja de 0', () => {
    assert.equal(Triqui.segundosRestantes(0, 4000), 6);
    assert.equal(Triqui.segundosRestantes(0, 12000), 0);
  });

  it('la partida informa el número de jugadas hechas', () => {
    assert.equal(jugarSecuencia([0, 1, 2]).jugadas, 3);
  });
});

describe('RF-09 · marcador de partidas ganadas', () => {
  it('suma una victoria al ganador', () => {
    const ganaX = jugarSecuencia([0, 3, 1, 4, 2]);
    assert.deepEqual(Triqui.registrarResultado(Triqui.crearMarcador(), ganaX), { X: 1, O: 0 });
  });

  it('no suma nada si la partida no ha terminado', () => {
    const enCurso = jugarSecuencia([0]);
    assert.deepEqual(Triqui.registrarResultado({ X: 2, O: 1 }, enCurso), { X: 2, O: 1 });
  });

  it('reiniciar deja el marcador en cero', () => {
    assert.deepEqual(Triqui.crearMarcador(), { X: 0, O: 0 });
  });
});

describe('RF-10 · nueva partida sin borrar el marcador', () => {
  it('crear una partida no toca el marcador', () => {
    const marcador = Triqui.registrarResultado(Triqui.crearMarcador(), jugarSecuencia([0, 3, 1, 4, 2]));
    Triqui.crearPartida();
    assert.deepEqual(marcador, { X: 1, O: 0 });
  });
});

describe('RF-11 · simulación de 1.000 partidas', () => {
  const resultado = Simulador.simular();

  it('simula 1.000 partidas por defecto', () => {
    assert.equal(resultado.partidas, 1000);
    assert.equal(resultado.victorias.X + resultado.victorias.O, 1000);
  });

  it('los porcentajes de victoria suman 100 %', () => {
    assert.equal(resultado.porcentajeVictorias.X + resultado.porcentajeVictorias.O, 100);
  });

  it('informa el porcentaje de partidas decididas por desempate', () => {
    assert.ok(resultado.porcentajeDesempate >= 0 && resultado.porcentajeDesempate <= 100);
  });

  it('con la misma semilla da el mismo resultado', () => {
    assert.deepEqual(Simulador.simular({ semilla: 7 }), Simulador.simular({ semilla: 7 }));
  });
});
