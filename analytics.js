/* Lo cargan todas las páginas de la web. Hace dos cosas:
   1) Estadísticas de visitas con GoatCounter (sin cookies, sin aviso).
      Si al registrarte en GoatCounter eliges otro código, cámbialo solo en la línea de CODE.
   2) Protección básica del contenido: no se puede seleccionar ni copiar texto, ni abrir el menú del botón
      derecho, ni usar los atajos de teclado habituales para ver el código fuente o guardar la página.
      Para permitir copiar algo concreto (un email, un teléfono), dale la clase "copiable". */
(function () {
  var CODE = 'violetasarabia';

  if (!CODE || /^(localhost|127\.)/.test(location.hostname) || location.protocol === 'file:') return;   // no contar las pruebas en local
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://' + CODE + '.goatcounter.com/count');
  document.head.appendChild(s);
})();

(function () {
  var css = document.createElement('style');
  css.textContent =
    'html{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    'img,svg,canvas,audio,video{-webkit-user-drag:none;user-drag:none}' +
    '.copiable,.copiable *,a[href^="mailto:"],a[href^="tel:"]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}';
  document.head.appendChild(css);

  var permitido = function (e) {
    var t = e.target;
    return t && t.closest && t.closest('.copiable,a[href^="mailto:"],a[href^="tel:"]');
  };
  var bloquear = function (e) { if (!permitido(e)) e.preventDefault(); };
  ['contextmenu', 'copy', 'cut', 'selectstart', 'dragstart'].forEach(function (ev) {
    document.addEventListener(ev, bloquear);
  });
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey;
    var verCodigo = e.key === 'F12' ||
      (mod && (k === 'u' || k === 's' || k === 'a' || (k === 'c' && !permitido(e)))) ||                // ver código, guardar, seleccionar todo, copiar
      (mod && e.shiftKey && (k === 'i' || k === 'j' || k === 'c')) ||                                   // herramientas de desarrollo (Windows/Linux)
      (e.metaKey && e.altKey && (k === 'i' || k === 'j' || k === 'c' || k === 'u' || e.code === 'KeyI' || e.code === 'KeyJ' || e.code === 'KeyC' || e.code === 'KeyU'));   // (Mac)
    if (verCodigo) { e.preventDefault(); e.stopPropagation(); }
  }, true);
})();
