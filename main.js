(function () {
  var A = window.ALFA || {};
  var fmt = function (n) { return n.toLocaleString('es-ES').replace(/,/g, '.') + ' FCFA'; };

  // Contar la visita: sin cookies. No cuenta los dispositivos que han entrado al panel.
  var yo = null;
  try { yo = localStorage.getItem('alfa-equipo'); } catch (e) {}
  if (A.formulario && !yo) {
    fetch(A.formulario + '/visita', { method: 'POST', keepalive: true, body: JSON.stringify({ pagina: location.pathname, ref: new URLSearchParams(location.search).get('ref') || '', desde: document.referrer }) }).catch(function () {});
  }

  // WhatsApp: cada [data-wa] abre el chat con su mensaje; sin número, se queda en #contacto
  if (A.whatsapp) {
    document.querySelectorAll('[data-wa]').forEach(function (a) {
      a.href = 'https://wa.me/' + A.whatsapp + '?text=' + encodeURIComponent(a.getAttribute('data-wa'));
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  // Precios
  document.querySelectorAll('[data-price]').forEach(function (el) {
    var v = (A.precios || {})[el.getAttribute('data-price')];
    var per = el.getAttribute('data-per') || '';
    var inline = el.hasAttribute('data-inline');
    if (v) el.innerHTML = inline ? 'desde ' + fmt(v) + per : '<small>desde</small> ' + fmt(v) + '<small>' + per + '</small>';
    else el.textContent = inline ? 'con cuota mensual' : 'Precio según proyecto';
  });

  // Contacto
  var list = document.getElementById('contact-list');
  var items = [];
  if (A.whatsapp) items.push('WhatsApp: +' + A.whatsapp.replace(/^(\d{3})(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3 $4'));
  if (A.email) items.push('<a href="mailto:' + A.email + '">' + A.email + '</a>');
  if (A.oficina) items.push(A.oficina);
  if (A.horario) items.push(A.horario);
  if (list) list.innerHTML = items.map(function (t) { return '<li>' + t + '</li>'; }).join('');

  // Redes
  var social = document.getElementById('social');
  var names = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', linkedin: 'LinkedIn' };
  if (social) social.innerHTML = Object.keys(names).filter(function (k) { return (A.redes || {})[k]; })
    .map(function (k) { return '<a href="' + A.redes[k] + '" target="_blank" rel="noopener">' + names[k] + '</a>'; }).join(' · ');

  document.getElementById('year').textContent = new Date().getFullYear();

  // Menú móvil
  var toggle = document.querySelector('.nav__toggle');
  var menu = document.getElementById('menu');
  toggle.addEventListener('click', function () {
    var open = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { menu.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
  });

  // Formulario de contacto
  var form = document.getElementById('form');
  var error = document.getElementById('form-error');
  var boton = form.querySelector('button');
  var ref = null; // mismo id al reintentar: el servidor no duplica la solicitud
  var curso = form.getAttribute('data-tipo') === 'curso';

  document.querySelectorAll('[data-servicio]').forEach(function (a) {
    a.addEventListener('click', function () { form.elements.servicio.value = a.getAttribute('data-servicio'); });
  });

  var fallo = function (texto, campo) {
    error.textContent = texto;
    if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
  };
  form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); });
  form.addEventListener('change', function (e) { var g = e.target.closest('fieldset'); if (g) g.removeAttribute('aria-invalid'); });
  var falloGrupo = function (texto, id) {
    var g = document.getElementById(id);
    error.textContent = texto;
    g.setAttribute('aria-invalid', 'true');
    g.querySelector('input').focus();
  };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (boton.disabled) return;
    error.textContent = '';
    var f = form.elements, d = {};
    (curso ? ['nombre', 'telefono', 'email', 'ciudad', 'objetivo', 'mensaje', 'web'] : ['nombre', 'empresa', 'telefono', 'email', 'servicio', 'mensaje', 'web']).forEach(function (k) {
      d[k] = f[k].value.trim(); f[k].removeAttribute('aria-invalid');
    });
    if (d.nombre.length < 2) return fallo('Escribe tu nombre.', f.nombre);
    if (!d.telefono && !d.email) return fallo('Déjanos un teléfono o un email para poder responderte.', f.telefono);
    if (d.telefono && d.telefono.replace(/\D/g, '').length < 6) return fallo('Revisa el teléfono: parece incompleto.', f.telefono);
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return fallo('Revisa el email: parece incompleto.', f.email);
    if (curso) {
      if (!d.ciudad) return fallo('Elige tu ciudad.', f.ciudad);
      if (!d.objetivo) return fallo('Dinos para qué quieres el curso.', f.objetivo);
      if (!f.ordenador.value) return falloGrupo('Dinos si tienes acceso a un ordenador.', 'g-ordenador');
      if (!f.internet.value) return falloGrupo('Dinos qué conexión a internet tienes.', 'g-internet');
      if (!f.suscripcion.value) return falloGrupo('Dinos si tienes una suscripción a ChatGPT o Claude.', 'g-suscripcion');
      if (!f.nivel.value) return falloGrupo('Dinos si has usado la IA alguna vez.', 'g-nivel');
      if (!f.modalidad.value) return falloGrupo('Elige cómo prefieres hacer el curso.', 'g-modalidad');
      var intereses = Array.prototype.map.call(form.querySelectorAll('[name=interes]:checked'), function (c) { return c.value; });
      // El servidor guarda el curso como una solicitud más: las respuestas van en el mensaje
      d = {
        nombre: d.nombre, telefono: d.telefono, email: d.email, web: d.web, servicio: 'curso', empresa: d.ciudad,
        mensaje: ['Ordenador: ' + f.ordenador.value, 'Internet: ' + f.internet.value, 'Suscripción IA: ' + f.suscripcion.value, 'Ciudad: ' + d.ciudad, 'Objetivo: ' + d.objetivo, 'Experiencia con IA: ' + f.nivel.value, 'Modalidad: ' + f.modalidad.value,
          'Le interesa: ' + (intereses.join(', ') || 'sin indicar')].concat(d.mensaje ? ['Comentarios: ' + d.mensaje] : []).join('\n')
      };
    } else {
      if (!d.servicio) return fallo('Elige qué necesitas.', f.servicio);
      if (d.mensaje.length < 10) return fallo('Cuéntanos un poco más sobre tu proyecto.', f.mensaje);
    }

    ref = ref || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
    d.ref = ref;
    boton.disabled = true;
    var textoBoton = boton.textContent;
    boton.textContent = 'Enviando…';
    var corte = new AbortController();
    var reloj = setTimeout(function () { corte.abort(); }, 30000);
    fetch(A.formulario + '/solicitud', { method: 'POST', body: JSON.stringify(d), signal: corte.signal })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || !j.ok) throw { aviso: j.error };
        });
      })
      .then(function () {
        form.hidden = true;
        var ok = document.getElementById('form-ok');
        ok.hidden = false;
        ok.focus();
      })
      .catch(function (err) {
        fallo(err && err.aviso || 'No se ha podido enviar. Comprueba tu conexión y vuelve a intentarlo: no has perdido lo que has escrito.');
      })
      .then(function () {
        clearTimeout(reloj);
        boton.disabled = false;
        boton.textContent = textoBoton;
      });
  });

  // El botón nace desactivado en el HTML: sin este script, el envío no llegaría a ningún sitio
  boton.disabled = false;

  // Fondo del menú al hacer scroll
  var nav = document.querySelector('.nav');
  var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 24); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
