'use strict';

/**
 * RF-11 desde la terminal: npm run simular [-- <partidas> <semilla>]
 * Es el instrumento de medición de RNF-01 y RNF-02.
 */
const Simulador = require('../src/logica/simulador');

const partidas = Number(process.argv[2]) || Simulador.PARTIDAS_POR_DEFECTO;
const semilla = process.argv[3] === undefined ? Simulador.SEMILLA_POR_DEFECTO : Number(process.argv[3]);
const r = Simulador.simular({ partidas, semilla });
const f = (n) => n.toLocaleString('es-CO', { maximumFractionDigits: 1 });

console.log(`Simulación de ${f(r.partidas)} partidas (semilla ${semilla})`);
console.log('');
console.log(`  Victorias de X ............ ${f(r.porcentajeVictorias.X)} %`);
console.log(`  Victorias de O ............ ${f(r.porcentajeVictorias.O)} %`);
console.log(`  Decididas por desempate ... ${f(r.porcentajeDesempate)} %`);
console.log('');
console.log(`  RNF-01 · partidas con ganador: ${f(r.porcentajeConGanador)} %  ${r.porcentajeConGanador === 100 ? 'CUMPLE' : 'NO CUMPLE'}`);
console.log(`  RNF-02 · jugadas máximas: ${r.jugadasMaximas}  ${r.jugadasMaximas <= 9 ? 'CUMPLE' : 'NO CUMPLE'}`);
