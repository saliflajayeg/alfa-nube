// Panel privado: lista de solicitudes del formulario. Los datos se pintan siempre como texto.
(function () {
  var URLB = window.ALFA.formulario + '/solicitudes';
  var SERV = { web: 'Web o aplicación', gestion: 'Sistema de gestión', marketing: 'Marketing y comunicación', contenido: 'Contenido con IA', curso: 'Curso de IA', soporte: 'Mantenimiento y soporte', otro: 'Otro' };
  var $ = function (id) { return document.getElementById(id); };
  var clave = sessionStorage.getItem('alfa-clave') || '';
  var todas = [], ver = 'todas';
  var el = function (tag, texto, clase) {
    var n = document.createElement(tag);
    if (texto) n.textContent = texto;
    if (clase) n.className = clase;
    return n;
  };
  var pedir = function (ruta, metodo, cuerpo) {
    return fetch(URLB + ruta, { method: metodo || 'GET', headers: { Authorization: 'Bearer ' + clave, 'Content-Type': 'application/json' }, body: cuerpo ? JSON.stringify(cuerpo) : undefined })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) { j.estado = r.status; throw j; } return j; }); });
  };
  var error = function (e) { $('aviso').textContent = e && e.error || 'No se ha podido conectar. Inténtalo de nuevo.'; };

  var ficha = function (s) {
    var c = el('article', '', 'adm__item');
    c.appendChild(el('p', new Date(s.ts).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' }) + ' · ' + (SERV[s.servicio] || s.servicio), 'adm__meta'));
    c.appendChild(el('h2', s.nombre + (s.empresa ? ' · ' + s.empresa : '')));
    var via = el('p', '', 'adm__via');
    if (s.telefono) { var t = el('a', s.telefono); t.href = 'tel:' + s.telefono.replace(/[^\d+]/g, ''); via.appendChild(t); }
    if (s.email) { var m = el('a', s.email); m.href = 'mailto:' + encodeURIComponent(s.email).replace('%40', '@'); via.appendChild(m); }
    c.appendChild(via);
    c.appendChild(el('p', s.mensaje, 'adm__msg'));
    var pie = el('div', '', 'adm__pie');
    var sel = el('select');
    sel.setAttribute('aria-label', 'Estado');
    [['nueva', 'Nueva'], ['contactada', 'Contactada'], ['cerrada', 'Cerrada']].forEach(function (o) { var x = el('option', o[1]); x.value = o[0]; sel.appendChild(x); });
    sel.value = s.estado;
    sel.addEventListener('change', function () { pedir('/' + s.id, 'PATCH', { estado: sel.value }).then(cargar).catch(function (e) { sel.value = s.estado; error(e); }); });
    var b = el('button', 'Borrar', 'btn btn--outline btn--sm');
    b.type = 'button';
    b.addEventListener('click', function () { if (confirm('¿Borrar para siempre la solicitud de ' + s.nombre + '?')) pedir('/' + s.id, 'DELETE').then(cargar).catch(error); });
    pie.appendChild(sel); pie.appendChild(b); c.appendChild(pie);
    return c;
  };

  var cargar = function () {
    $('aviso').textContent = 'Cargando…';
    return pedir('').then(function (j) {
      sessionStorage.setItem('alfa-clave', clave);
      $('entrar').hidden = true;
      todas = j.solicitudes;
      $('pestanas').hidden = $('vistas').hidden = false;
      try { localStorage.setItem('alfa-equipo', '1'); } catch (e) {} // tus visitas no cuentan en las estadísticas
      pintar();
    }).catch(function (e) {
      if (e && e.estado === 401) { sessionStorage.removeItem('alfa-clave'); $('entrar').hidden = false; }
      error(e);
    });
  };
  var pintar = function () {
    var lista = todas.filter(function (s) { return ver === 'todas' || (ver === 'curso') === (s.servicio === 'curso'); });
    var nuevas = lista.filter(function (s) { return s.estado === 'nueva'; }).length;
    var inscritos = todas.filter(function (s) { return s.servicio === 'curso'; }).length;
    $('aviso').textContent = (lista.length ? lista.length + ' aquí · ' + nuevas + ' sin contactar' : 'No hay nada en esta lista.') + ' · ' + inscritos + (inscritos === 1 ? ' inscrito' : ' inscritos') + ' al curso';
    $('lista').replaceChildren.apply($('lista'), lista.map(ficha));
  };
  document.querySelectorAll('[data-ver]').forEach(function (b) {
    b.addEventListener('click', function () {
      ver = b.getAttribute('data-ver');
      document.querySelectorAll('[data-ver]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      pintar();
    });
  });
  // Lista de inscritos al curso en CSV (se abre en Excel); cada respuesta en su columna
  $('csv').addEventListener('click', function () {
    var cols = ['Ordenador', 'Internet', 'Suscripción IA', 'Ciudad', 'Objetivo', 'Experiencia con IA', 'Modalidad', 'Le interesa', 'Comentarios'];
    var esc = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var filas = todas.filter(function (s) { return s.servicio === 'curso'; }).map(function (s) {
      var r = {};
      (s.mensaje || '').split('\n').forEach(function (l) { var i = l.indexOf(': '); if (i > 0) r[l.slice(0, i)] = l.slice(i + 2); });
      return [new Date(s.ts).toLocaleString('es-ES'), s.nombre, s.telefono, s.email, s.estado].concat(cols.map(function (c) { return r[c]; })).map(esc).join(';');
    });
    var csv = '\ufeff' + [['Fecha', 'Nombre', 'Teléfono', 'Email', 'Estado'].concat(cols).map(esc).join(';')].concat(filas).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'inscritos-curso-ia.csv';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  $('entrar').addEventListener('submit', function (e) { e.preventDefault(); clave = $('clave').value.trim(); cargar(); });
  if (clave) cargar();
})();
