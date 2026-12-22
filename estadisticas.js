// Panel privado: visitas a la web. Se carga después de admin.js.
(function () {
  var URLE = window.ALFA.formulario + '/estadisticas?dias=';
  var PAG = { '/': 'Portada', '/curso-ia.html': 'Curso de IA', '/privacidad.html': 'Privacidad', otra: 'Otras' };
  var WEBS = { mercadosemu: 'Mercado Semu', egmusic: 'EG Music', gemprende: 'GEmprende', clases: 'Clases Particulares', turquia: 'Estudiar en Turquía', china: 'Estudiar en China', espana: 'Estudiar en España', compras: 'Compras Turquía', espaciodeeg: 'Espacio de EG', filofilm: 'Filofilm', reyfrio: 'Rey Frío' };
  var $ = function (id) { return document.getElementById(id); };
  var dias = 30, turno = 0;
  var el = function (tag, clase, texto) { var n = document.createElement(tag); if (clase) n.className = clase; if (texto != null) n.textContent = texto; return n; };
  var num = function (n) { return n.toLocaleString('es-ES'); };
  var fecha = function (d, largo) { return new Date(d + 'T12:00:00').toLocaleDateString('es-ES', largo ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'short' }); };
  var cuantos = function (n, uno, varios) { return num(n) + ' ' + (n === 1 ? uno : varios); };
  var paises; try { paises = new Intl.DisplayNames(['es'], { type: 'region' }); } catch (e) {}
  var pais = function (c) { try { return paises.of(c) || c; } catch (e) { return c; } };
  var origen = function (o) { return o === 'directo' ? 'Directo (enlace, WhatsApp o escribiendo la dirección)' : o.indexOf('web:') === 0 ? 'Firma en ' + (WEBS[o.slice(4)] || o.slice(4)) : o; };

  var dato = function (valor, texto) { var d = el('div', 'est__dato'); d.appendChild(el('b', '', valor)); d.appendChild(el('span', '', texto)); return d; };

  var grafica = function (serie) {
    var caja = el('figure', 'est__graf');
    caja.appendChild(el('figcaption', '', 'Visitantes por día'));
    var max = Math.max.apply(null, serie.map(function (s) { return s.visitantes; }));
    var tope = Math.max(4, max), paso = Math.pow(10, Math.floor(Math.log10(tope)));
    tope = [1, 2, 4, 5, 8, 10].map(function (k) { return k * paso; }).filter(function (k) { return k >= tope && k % 2 === 0; })[0] || 10 * paso;
    var lienzo = el('div', 'est__lienzo');
    [tope, tope / 2, 0].forEach(function (v, i) { var g = el('div', 'est__guia'); g.style.top = i * 50 + '%'; g.appendChild(el('span', '', num(v))); lienzo.appendChild(g); });
    var barras = el('div', 'est__barras' + (serie.length > 31 ? ' est__barras--juntas' : ''));
    var leyenda = el('p', 'est__detalle', 'Toca o pasa por una barra para ver ese día.');
    leyenda.setAttribute('aria-live', 'polite');
    serie.forEach(function (s) {
      var b = el('button', 'est__col'); b.type = 'button';
      var t = fecha(s.dia, true) + ': ' + cuantos(s.visitantes, 'visitante', 'visitantes') + ', ' + cuantos(s.vistas, 'página vista', 'páginas vistas');
      b.setAttribute('aria-label', t);
      var i = el('i'); i.style.height = s.visitantes / tope * 100 + '%'; b.appendChild(i);
      ['mouseenter', 'focus', 'click'].forEach(function (ev) { b.addEventListener(ev, function () { leyenda.textContent = t; }); });
      barras.appendChild(b);
    });
    lienzo.appendChild(barras); caja.appendChild(lienzo);
    var eje = el('div', 'est__eje');
    [0, Math.floor((serie.length - 1) / 2), serie.length - 1].forEach(function (i) { eje.appendChild(el('span', '', fecha(serie[i].dia))); });
    caja.appendChild(eje); caja.appendChild(leyenda);
    return caja;
  };

  var tabla = function (titulo, filas, nombre, vacio) {
    var c = el('section', 'est__tabla'); c.appendChild(el('h2', '', titulo));
    if (!filas.length) { c.appendChild(el('p', '', vacio || 'Sin datos todavía.')); return c; }
    var t = el('table'), cab = el('tr');
    ['', 'Visitantes', 'Vistas'].forEach(function (x) { var h = el('th', '', x); h.scope = 'col'; cab.appendChild(h); });
    t.appendChild(cab);
    filas.forEach(function (f) { var r = el('tr'), h = el('th', '', nombre(f.nombre)); h.scope = 'row'; r.appendChild(h); r.appendChild(el('td', '', num(f.visitantes))); r.appendChild(el('td', '', num(f.vistas))); t.appendChild(r); });
    c.appendChild(t); return c;
  };

  var pintar = function (j) {
    var suma = function (k) { return j.serie.reduce(function (a, s) { return a + s[k]; }, 0); };
    var v = suma('visitantes'), hoy = j.serie[j.serie.length - 1];
    var datos = el('div', 'est__datos');
    datos.appendChild(dato(num(hoy.visitantes), hoy.visitantes === 1 ? 'visitante hoy' : 'visitantes hoy'));
    datos.appendChild(dato(num(v), 'visitantes en ' + j.dias + ' días'));
    datos.appendChild(dato(num(suma('vistas')), 'páginas vistas'));
    datos.appendChild(dato(v ? Math.round(j.movil / v * 100) + ' %' : '–', 'desde el móvil'));
    datos.appendChild(dato(num(j.clientes), 'solicitudes de clientes'));
    datos.appendChild(dato(num(j.curso), 'inscripciones al curso'));
    $('est').replaceChildren(datos, grafica(j.serie),
      tabla('Páginas', j.paginas, function (p) { return PAG[p] || p; }),
      tabla('De dónde vienen', j.origenes, origen),
      tabla('Países', j.paises, pais),
      el('p', 'est__nota', 'Quien vuelve otro día cuenta otra vez, porque la web no usa cookies. No se cuentan los dispositivos con los que has entrado a este panel.'));
    $('est-aviso').textContent = j.primera ? 'Se cuentan visitas desde el ' + fecha(j.primera) + '.' : 'Todavía no hay visitas registradas.';
  };

  var cargar = function () {
    var mio = ++turno;
    $('est-aviso').textContent = 'Cargando…';
    fetch(URLE + dias, { headers: { Authorization: 'Bearer ' + (sessionStorage.getItem('alfa-clave') || '') } })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
      .then(function (j) { if (mio === turno) pintar(j); })
      .catch(function (e) { if (mio === turno) $('est-aviso').textContent = e && e.error || 'No se ha podido conectar. Inténtalo de nuevo.'; });
  };
  var marcar = function (attr, b) { document.querySelectorAll('[' + attr + ']').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); };
  document.querySelectorAll('[data-vista]').forEach(function (b) {
    b.addEventListener('click', function () {
      var est = b.getAttribute('data-vista') === 'visitas';
      marcar('data-vista', b); $('visitas').hidden = !est; $('solicitudes').hidden = est;
      if (est) cargar();
    });
  });
  document.querySelectorAll('[data-dias]').forEach(function (b) { b.addEventListener('click', function () { dias = +b.getAttribute('data-dias'); marcar('data-dias', b); cargar(); }); });
})();
