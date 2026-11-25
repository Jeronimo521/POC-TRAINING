'use strict';

/**
 * Evidencia de la perversión: npm run evidencia
 *
 * Compara el triqui clásico con las reglas que salieron de los requisitos,
 * activando cada defecto por separado para ver qué efecto causa cada uno.
 *
 *   sobrescribir  RF-03  se puede marcar una casilla ocupada
 *   sinDiagonales RF-05  solo cuentan filas y columnas
 *   desempate     RF-07  en la jugada 9 nadie empata: gana quien tenga más
 *                        fichas y, si hay igualdad, quien inició (siempre X)
 */
const Triqui = require('../src/logica/triqui');
const Simulador = require('../src/logica/simulador');

const FILAS_COLUMNAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];
const DIAGONALES = [[0, 4, 8], [2, 4, 6]];

const VARIANTES = [
  { nombre: 'Triqui clásico', sobrescribir: false, sinDiagonales: false, desempate: false },
  { nombre: 'Solo RF-03 (sobrescribir)', sobrescribir: true, sinDiagonales: false, desempate: false },
  { nombre: 'Solo RF-05 (sin diagonales)', sobrescribir: false, sinDiagonales: true, desempate: false },
  { nombre: 'Solo RF-07 (desempate)', sobrescribir: false, sinDiagonales: false, desempate: true },
  { nombre: 'POC (los tres defectos)', sobrescribir: true, sinDiagonales: true, desempate: true }
];

// ---------- Motor de variantes ----------

function lineasDe(v) {
  return v.sinDiagonales ? FILAS_COLUMNAS : FILAS_COLUMNAS.concat(DIAGONALES);
}

function hayLinea(tablero, jugador, lineas) {
  return lineas.some((l) => l.every((i) => tablero[i] === jugador));
}

/** Devuelve 'X', 'O', 'E' (empate) o null si la partida sigue. */
function resultado(v, tablero, jugador, jugadas) {
  if (hayLinea(tablero, jugador, lineasDe(v))) return jugador;
  const lleno = tablero.every((c) => c !== null);
  if (jugadas >= 9 || lleno) {
    if (!v.desempate) return 'E';
    const x = tablero.filter((c) => c === 'X').length;
    const o = tablero.filter((c) => c === 'O').length;
    if (x !== o) return x > o ? 'X' : 'O';
    return 'X'; // RF-02: X siempre inicia
  }
  return null;
}

function casillasPermitidas(v, tablero) {
  const todas = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  return v.sobrescribir ? todas : todas.filter((i) => tablero[i] === null);
}

/** Valor con juego perfecto de ambos: +1 gana X, 0 empate, -1 gana O. */
function juegoPerfecto(v) {
  const memo = new Map();
  const valor = { X: 1, O: -1, E: 0 };
  function minimax(tablero, turno, jugadas) {
    const clave = tablero.map((c) => c || '-').join('') + turno + jugadas;
    if (memo.has(clave)) return memo.get(clave);
    let mejor = turno === 'X' ? -2 : 2;
    for (const c of casillasPermitidas(v, tablero)) {
      const t = tablero.slice();
      t[c] = turno;
      const r = resultado(v, t, turno, jugadas + 1);
      const val = r ? valor[r] : minimax(t, turno === 'X' ? 'O' : 'X', jugadas + 1);
      mejor = turno === 'X' ? Math.max(mejor, val) : Math.min(mejor, val);
    }
    memo.set(clave, mejor);
    return mejor;
  }
  return minimax(Array(9).fill(null), 'X', 0);
}

/**
 * Partidas aleatorias. Si respetarOcupadas es true, los jugadores solo
 * eligen casillas vacías aunque la variante les permita sobrescribir.
 */
function simularVariante(v, { partidas = 1000, semilla = 2026, respetarOcupadas = false } = {}) {
  const aleatorio = Simulador.crearAleatorio(semilla);
  const cuenta = { X: 0, O: 0, E: 0 };
  let diagonalesIgnoradas = 0;
  let diagonalPerdida = 0;
  let conSobrescritura = 0;
  for (let n = 0; n < partidas; n++) {
    const tablero = Array(9).fill(null);
    let turno = 'X';
    let jugadas = 0;
    let r = null;
    let sobrescribio = false;
    while (!r) {
      let c;
      if (v.sobrescribir && !respetarOcupadas) {
        c = Math.floor(aleatorio() * 9);
      } else {
        const vacias = tablero.map((x, i) => (x === null ? i : -1)).filter((i) => i >= 0);
        c = vacias[Math.floor(aleatorio() * vacias.length)];
      }
      if (tablero[c] !== null) sobrescribio = true;
      tablero[c] = turno;
      jugadas++;
      r = resultado(v, tablero, turno, jugadas);
      turno = turno === 'X' ? 'O' : 'X';
    }
    cuenta[r]++;
    if (sobrescribio) conSobrescritura++;
    if (v.sinDiagonales) {
      for (const j of ['X', 'O']) {
        if (DIAGONALES.some((d) => d.every((i) => tablero[i] === j))) {
          diagonalesIgnoradas++;
          if (r !== j) diagonalPerdida++;
        }
      }
    }
  }
  const pct = (k) => Math.round((k / partidas) * 1000) / 10;
  return {
    X: pct(cuenta.X), O: pct(cuenta.O), E: pct(cuenta.E),
    diagonalesIgnoradas, diagonalPerdida, conSobrescritura: pct(conSobrescritura)
  };
}

// ---------- Reporte ----------

const f = (n) => n.toLocaleString('es-CO', { maximumFractionDigits: 1 });
const nombreValor = { 1: 'gana X', 0: 'empate', '-1': 'gana O' };

console.log('1. Juego perfecto (los dos juegan sin errores)\n');
for (const v of VARIANTES) {
  console.log(`   ${v.nombre.padEnd(30)} ${nombreValor[juegoPerfecto(v)]}`);
}

function fila(nombre, r) {
  return `   ${nombre.padEnd(30)} ${(f(r.X) + ' %').padStart(8)} ${(f(r.O) + ' %').padStart(8)} ${(f(r.E) + ' %').padStart(8)}`;
}

console.log('\n2. 1.000 partidas aleatorias (semilla 2026): cada jugador elige al azar entre las casillas que su regla permite\n');
console.log('   Variante                              X        O   Empate');
for (const v of VARIANTES) console.log(fila(v.nombre, simularVariante(v)));

const poc = VARIANTES[VARIANTES.length - 1];
const pocLibre = simularVariante(poc);
const oficial = Simulador.simular();
if (pocLibre.X !== oficial.porcentajeVictorias.X || pocLibre.O !== oficial.porcentajeVictorias.O) {
  throw new Error('El motor de variantes no coincide con src/logica: revisar evidencia.js');
}
console.log('   (la fila del POC coincide con npm run simular)');

const pocHonesto = simularVariante(poc, { respetarOcupadas: true });
console.log('\n3. Reglas del POC con jugadores que, por cortesía, no sobrescriben\n');
console.log(fila('POC sin sobrescribir', pocHonesto));
console.log(`   Diagonales completas que no contaron: ${pocHonesto.diagonalesIgnoradas} en 1.000 partidas`);
console.log(`   Partidas que perdió quien tenía la diagonal: ${pocHonesto.diagonalPerdida}`);

console.log('\n4. Sobrescritura con las reglas del POC\n');
console.log(`   Partidas con al menos una ficha sobrescrita: ${f(pocLibre.conSobrescritura)} %`);

// 5. La partida tablas de toda la vida
let tablas = Triqui.crearPartida();
for (const c of [0, 1, 2, 4, 3, 5, 7, 6, 8]) tablas = Triqui.marcar(tablas, c);
const fichas = Triqui.contarFichas(tablas.tablero);
console.log('\n5. Una partida tablas del triqui clásico, jugada en el POC\n');
for (let fila = 0; fila < 3; fila++) {
  console.log('   ' + tablas.tablero.slice(fila * 3, fila * 3 + 3).join(' | '));
}
console.log(`   Resultado: gana ${tablas.ganador} por ${tablas.motivo} (${fichas.X} fichas contra ${fichas.O})`);
