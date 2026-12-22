// ============================================================
//  AJUSTES DE LA WEB DE ALFA NUBE — cambia aquí, no en el HTML
// ============================================================
window.ALFA = {
  // WhatsApp con prefijo de país, solo números. Ej: '240555123456'
  // Mientras esté vacío, los botones llevan al formulario de contacto.
  whatsapp: '',

  // Dónde se guardan las solicitudes del formulario de contacto.
  // (en local se usa el servidor de pruebas, para no ensuciar los datos reales)
  formulario: location.hostname === 'localhost' ? 'http://localhost:8791' : 'https://alfa-nube-formulario.egmusicapp.workers.dev',

  // Email de contacto. Vacío = no se muestra.
  email: 'alfanube@mercadosemu.com',

  // Dirección / horario (texto libre). Vacío = no se muestra.
  oficina: 'Malabo, Guinea Ecuatorial',
  horario: '',

  // Precios "desde" en FCFA. null = se muestra "Precio según proyecto".
  precios: {
    web: null,        // ej. 350000
    gestion: null,    // ej. 900000
    marketing: null,  // ej. 150000  (al mes)
    soporte: null,    // ej. 40000   (al mes)
  },

  // Redes sociales (URL completa). Vacío = no se muestra.
  redes: {
    instagram: '',
    facebook: '',
    tiktok: '',
    linkedin: '',
  },
};
