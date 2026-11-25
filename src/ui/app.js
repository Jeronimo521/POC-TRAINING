/**
 * Triqui · interfaz.
 * Conecta la lógica (window.Triqui, window.Simulador) con la página.
 */
(function () {
  'use strict';

  var Triqui = window.Triqui;
  var Simulador = window.Simulador;
  var NOMBRES_LINEA = ['la fila 1', 'la fila 2', 'la fila 3', 'la columna 1', 'la columna 2', 'la columna 3'];
  var formato = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });

  var el = {
    tablero: document.getElementById('tablero'),
    turno: document.getElementById('turno'),
    jugada: document.getElementById('jugada'),
    tiempo: document.getElementById('tiempo'),
    barraTiempo: document.getElementById('barra-tiempo'),
    resultado: document.getElementById('resultado'),
    aviso: document.getElementById('aviso'),
    nuevaPartida: document.getElementById('nueva-partida'),
    marcadorX: document.getElementById('marcador-x'),
    marcadorO: document.getElementById('marcador-o'),
    reiniciarMarcador: document.getElementById('reiniciar-marcador'),
    simular: document.getElementById('simular'),
    resultadoSimulacion: document.getElementById('resultado-simulacion'),
    simX: document.getElementById('sim-x'),
    simO: document.getElementById('sim-o'),
    simBarraX: document.getElementById('sim-barra-x'),
    simBarraO: document.getElementById('sim-barra-o'),
    simDesempate: document.getElementById('sim-desempate'),
    simGanador: document.getElementById('sim-ganador'),
    simJugadas: document.getElementById('sim-jugadas'),
    simSemilla: document.getElementById('sim-semilla')
  };

  var almacen = obtenerAlmacen();
  var partida = Triqui.crearPartida();
  var marcador = Triqui.cargarMarcador(almacen); // RNF-07
  var inicioTurno = Date.now();
  var reloj = null;
  var casillas = [];

  function obtenerAlmacen() {
    try {
      var prueba = '__triqui__';
      window.localStorage.setItem(prueba, prueba);
      window.localStorage.removeItem(prueba);
      return window.localStorage;
    } catch (e) {
      var memoria = {};
      return {
        getItem: function (k) { return Object.prototype.hasOwnProperty.call(memoria, k) ? memoria[k] : null; },
        setItem: function (k, v) { memoria[k] = String(v); }
      };
    }
  }

  function crearTablero() {
    for (var i = 0; i < Triqui.CASILLAS; i++) {
      var boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'casilla';
      boton.dataset.casilla = String(i);
      boton.addEventListener('click', alHacerClic); // RNF-04: un clic, sin confirmación
      el.tablero.appendChild(boton);
      casillas.push(boton);
    }
  }

  function alHacerClic(evento) {
    if (partida.terminada) return;
    jugar(Number(evento.currentTarget.dataset.casilla), false);
  }

  function jugar(casilla, porTiempo) {
    var jugador = partida.turno;
    partida = porTiempo ? Triqui.jugarPorTiempo(partida) : Triqui.marcar(partida, casilla);
    el.aviso.textContent = porTiempo
      ? 'Se acabó el tiempo: el sistema jugó por ' + jugador + ' en la casilla ' + partida.ultimaJugada.casilla + '.'
      : '';
    if (partida.terminada) {
      detenerReloj();
      marcador = Triqui.registrarResultado(marcador, partida); // RF-09
      Triqui.guardarMarcador(almacen, marcador); // RNF-07
    } else {
      inicioTurno = Date.now();
    }
    pintar();
  }

  function textoResultado(p) {
    if (!p.terminada) return '';
    var fichas = Triqui.contarFichas(p.tablero);
    if (p.motivo === Triqui.MOTIVOS.LINEA) {
      var indice = -1;
      for (var i = 0; i < Triqui.LINEAS.length; i++) {
        if (Triqui.LINEAS[i].join() === p.linea.join()) indice = i;
      }
      return 'Ganó ' + p.ganador + ' con tres en ' + NOMBRES_LINEA[indice] + '.';
    }
    if (p.motivo === Triqui.MOTIVOS.DESEMPATE_FICHAS) {
      var perdedor = Triqui.rival(p.ganador);
      return 'Ganó ' + p.ganador + ' por desempate: ' + fichas[p.ganador] + ' fichas contra ' + fichas[perdedor] + '.';
    }
    return 'Ganó ' + p.ganador + ' por desempate: ' + fichas.X + ' fichas cada uno; gana quien inició.';
  }

  function pintar() {
    for (var i = 0; i < casillas.length; i++) {
      var valor = partida.tablero[i];
      var boton = casillas[i];
      boton.textContent = valor || '';
      boton.className = 'casilla' + (valor ? ' ficha-' + valor.toLowerCase() : '');
      if (partida.ultimaJugada && partida.ultimaJugada.casilla === i) boton.className += ' reciente';
      if (partida.linea && partida.linea.indexOf(i) !== -1) boton.className += ' ganadora';
      boton.disabled = partida.terminada; // RF-06
      boton.setAttribute('aria-label',
        'Fila ' + (Math.floor(i / 3) + 1) + ', columna ' + (i % 3 + 1) + ': ' + (valor || 'vacía'));
    }

    // RF-08
    el.turno.textContent = partida.terminada ? '—' : partida.turno;
    el.turno.className = 'valor' + (partida.terminada ? '' : ' ficha-' + partida.turno.toLowerCase());
    var numero = partida.terminada ? partida.jugadas : partida.jugadas + 1;
    el.jugada.textContent = numero + ' de ' + Triqui.MAXIMO_JUGADAS;
    pintarTiempo();

    el.resultado.textContent = textoResultado(partida);
    el.marcadorX.textContent = marcador.X;
    el.marcadorO.textContent = marcador.O;
  }

  function pintarTiempo() {
    var restante = partida.terminada ? 0 : Triqui.segundosRestantes(inicioTurno, Date.now());
    el.tiempo.textContent = Math.ceil(restante) + ' s';
    el.barraTiempo.style.width = (restante / Triqui.SEGUNDOS_POR_TURNO) * 100 + '%';
    el.barraTiempo.className = 'barra-relleno' + (restante <= 3 && !partida.terminada ? ' urgente' : '');
  }

  // RNF-03
  function iniciarReloj() {
    detenerReloj();
    inicioTurno = Date.now();
    reloj = window.setInterval(function () {
      if (partida.terminada) return detenerReloj();
      if (Triqui.turnoVencido(inicioTurno, Date.now())) {
        jugar(null, true);
      } else {
        pintarTiempo();
      }
    }, 100);
  }

  function detenerReloj() {
    if (reloj !== null) {
      window.clearInterval(reloj);
      reloj = null;
    }
  }

  // RF-10
  function nuevaPartida() {
    partida = Triqui.crearPartida();
    el.aviso.textContent = '';
    iniciarReloj();
    pintar();
  }

  // RF-09
  function reiniciarMarcador() {
    marcador = Triqui.crearMarcador();
    Triqui.guardarMarcador(almacen, marcador);
    pintar();
  }

  // RF-11
  function simular() {
    var semilla = Math.floor(Math.random() * 1000000);
    var r = Simulador.simular({ partidas: Simulador.PARTIDAS_POR_DEFECTO, semilla: semilla });
    el.resultadoSimulacion.hidden = false;
    el.simX.textContent = formato.format(r.porcentajeVictorias.X) + ' %';
    el.simO.textContent = formato.format(r.porcentajeVictorias.O) + ' %';
    el.simDesempate.textContent = formato.format(r.porcentajeDesempate) + ' %';
    el.simGanador.textContent = formato.format(r.porcentajeConGanador) + ' %';
    el.simJugadas.textContent = r.jugadasMaximas;
    el.simSemilla.textContent = semilla;
    // Se pinta en el siguiente cuadro para que la transición de las barras se vea.
    window.requestAnimationFrame(function () {
      el.simBarraX.style.width = r.porcentajeVictorias.X + '%';
      el.simBarraO.style.width = r.porcentajeVictorias.O + '%';
    });
  }

  el.nuevaPartida.addEventListener('click', nuevaPartida);
  el.reiniciarMarcador.addEventListener('click', reiniciarMarcador);
  el.simular.addEventListener('click', simular);

  crearTablero();
  nuevaPartida();
})();
