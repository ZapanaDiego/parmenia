/* Parallax responsivo del campus La Salle — Arequipa.
 * Composición nativa 2812 × 1580 en 20 capas ordenadas de fondo a primer plano.
 * Adaptación automática a cualquier relación de aspecto (ultrawide, desktop,
 * laptop, tablet y móvil) con ResizeObserver, interpolación suave (lerp)
 * y desplazamiento proporcional para evitar recortes excesivos o bordes vacíos.
 */
window.mountCampusParallax = function (module) {
  var layers = [
    ['00_cielo', 0, 0, 2812, 2],
    ['01a_bosque_izq', 0, 844, 543, 5],
    ['01b_eucaliptos', 483, 461, 298, 6],
    ['02_edificio_lasalle', 1032, 87, 1780, 8],
    ['03_toldo_posterior', 458, 745, 947, 10],
    ['04_arbol_01', 785, 750, 219, 14],
    ['04_arbol_02', 925, 658, 344, 15],
    ['04_arbol_03', 1216, 658, 294, 15],
    ['04_arbol_04', 1439, 616, 324, 16],
    ['04_arbol_05', 1682, 588, 406, 17],
    ['04_arbol_06', 1982, 637, 405, 17],
    ['04_arbol_07_pino', 2285, 597, 243, 18],
    ['04_arbol_08_der', 2431, 646, 436, 18],
    ['05_gondola_entera', 242, 835, 516, 20],
    ['06_cesped_entero', 0, 887, 2812, 21],
    ['07b_sombra_gondola', 171, 1080, 753, 22],
    ['07a_sombra_ramas', -85, 1148, 1004, 24],
    ['07c_sombra_lasalle', 2190, 1376, 409, 26],
    ['08_logo_lasalle', 2220, 1173, 331, 27],
    ['09_ramas_superiores', -39, -82, 923, 32]
  ];

  var W = 2812;
  var H = 1580;
  var RATIO = W / H;
  var scene = module.querySelector('.campus-scene');
  var canvas = scene.querySelector('.campus-canvas');

  canvas.innerHTML = '';
  var items = layers.map(function (entry, idx) {
    var name = entry[0], x = entry[1], y = entry[2], width = entry[3], depth = entry[4];
    var layer = document.createElement('img');
    layer.className = 'campus-layer';
    layer.src = 'imagenes/capa_' + name + '.png';
    layer.alt = '';
    layer.decoding = 'async';
    layer.draggable = false;
    layer.style.left = (x / W * 100) + '%';
    layer.style.top = (y / H * 100) + '%';
    layer.style.width = (width / W * 100) + '%';
    layer.style.zIndex = String(10 + idx);
    canvas.appendChild(layer);
    return { layer: layer, depth: depth };
  });

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var coarsePointer = window.matchMedia('(pointer: coarse)');

  var targetX = 0;
  var targetY = 0;
  var currentX = 0;
  var currentY = 0;
  var currentProgress = 0;
  var targetProgress = 0;
  var depthScale = 1;
  var isPortrait = false;
  var rafId = 0;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  /* Calcula el encuadre óptimo del lienzo según el tamaño real de .campus-scene */
  function layoutCanvas() {
    var rect = scene.getBoundingClientRect();
    var sw = Math.max(320, rect.width || window.innerWidth);
    var sh = Math.max(260, rect.height || window.innerHeight);
    var sceneRatio = sw / sh;

    isPortrait = sceneRatio < 1.12;
    scene.classList.toggle('is-portrait', isPortrait);

    depthScale = clamp(sw / 1280, 0.42, 1.15);

    var maxShiftX = Math.ceil(32 * depthScale) + 10;
    var maxShiftY = Math.ceil(46 * depthScale) + 10;

    if (!isPortrait) {
      // Paisaje / escritorio / laptop: cubre 100% del viewport con overscan exacto
      var minWByWidth = sw + maxShiftX * 2;
      var minWByHeight = (sh + maxShiftY * 2) * RATIO;
      var canvasW = Math.max(minWByWidth, minWByHeight);
      var canvasH = canvasW / RATIO;

      // Encuadre equilibrado: prioriza edificio, árboles, ramas y letrero 3D LaSalle
      var extraX = Math.max(0, canvasW - sw);
      var extraY = Math.max(0, canvasH - sh);
      var biasX = 0.50;
      var biasY = 0.46;

      canvas.style.setProperty('--canvas-w', canvasW.toFixed(1) + 'px');
      canvas.style.setProperty('--canvas-left', (sw / 2 - (biasX - 0.5) * extraX).toFixed(1) + 'px');
      canvas.style.setProperty('--canvas-top', (sh / 2 - (biasY - 0.5) * extraY).toFixed(1) + 'px');
      canvas.style.setProperty('--canvas-tx', '-50%');
      canvas.style.setProperty('--canvas-ty', '-50%');
    } else {
      // Retrato (tablet vertical / móvil): evita el zoom extremo manteniendo visible edificio + árboles + césped
      var visualH = Math.min(sh, Math.max(sw * 0.92, 430));
      var pCanvasW = Math.max(sw + maxShiftX * 2, (visualH + maxShiftY * 1.4) * RATIO);
      var pExtraX = Math.max(0, pCanvasW - sw);
      // Enfoca ligeramente hacia el edificio principal y los árboles centrales
      var pBiasX = sw < 520 ? 0.58 : 0.55;

      canvas.style.setProperty('--canvas-w', pCanvasW.toFixed(1) + 'px');
      canvas.style.setProperty('--canvas-left', (sw / 2 - (pBiasX - 0.5) * pExtraX).toFixed(1) + 'px');
      canvas.style.setProperty('--canvas-top', (-Math.round(maxShiftY * 0.32)) + 'px');
      canvas.style.setProperty('--canvas-tx', '-50%');
      canvas.style.setProperty('--canvas-ty', '0%');
    }
  }

  function updateScrollTarget() {
    var sceneRect = scene.getBoundingClientRect();
    var moduleRect = module.getBoundingClientRect();
    var scrollable = Math.max(1, moduleRect.height - sceneRect.height);
    targetProgress = clamp(-moduleRect.top / scrollable, 0, 1);
  }

  function applyTransforms() {
    if (reducedMotion.matches) {
      for (var r = 0; r < items.length; r++) {
        items[r].layer.style.setProperty('--shift-x', '0px');
        items[r].layer.style.setProperty('--shift-y', '0px');
      }
      return;
    }

    // En táctil/retrato sin puntero, el scroll aporta también una deriva lateral sutil
    var autoPanX = (coarsePointer.matches || isPortrait) ? (currentProgress - 0.5) * 0.55 : 0;

    for (var i = 0; i < items.length; i++) {
      var d = items[i].depth * depthScale;
      var shiftX = (currentX + autoPanX) * d;
      // El primer plano asciende más rápido que el fondo al hacer scroll (profundidad natural)
      var shiftY = currentY * d * 0.45 + (0.22 - currentProgress) * d * 1.15;
      items[i].layer.style.setProperty('--shift-x', shiftX.toFixed(2) + 'px');
      items[i].layer.style.setProperty('--shift-y', shiftY.toFixed(2) + 'px');
    }
  }

  function tick() {
    rafId = 0;
    updateScrollTarget();

    var ease = 0.14;
    currentX += (targetX - currentX) * ease;
    currentY += (targetY - currentY) * ease;
    currentProgress += (targetProgress - currentProgress) * 0.22;

    applyTransforms();

    var stillMoving =
      Math.abs(targetX - currentX) > 0.002 ||
      Math.abs(targetY - currentY) > 0.002 ||
      Math.abs(targetProgress - currentProgress) > 0.002;

    if (stillMoving && !reducedMotion.matches) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function schedule() {
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }

  function onPointerMove(event) {
    if (event.pointerType === 'touch') return;
    var bounds = scene.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    targetX = clamp(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -1, 1);
    targetY = clamp(((event.clientY - bounds.top) / bounds.height) * 2 - 1, -1, 1);
    schedule();
  }

  function onPointerLeave() {
    targetX = 0;
    targetY = 0;
    schedule();
  }

  function onResize() {
    layoutCanvas();
    updateScrollTarget();
    currentProgress = targetProgress;
    applyTransforms();
  }

  var ro = null;
  if (typeof window.ResizeObserver === 'function') {
    ro = new window.ResizeObserver(onResize);
    ro.observe(scene);
  }

  module.addEventListener('pointermove', onPointerMove);
  module.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', onResize);
  if (typeof reducedMotion.addEventListener === 'function') {
    reducedMotion.addEventListener('change', onResize);
  }

  onResize();

  return function unmount() {
    if (ro) ro.disconnect();
    module.removeEventListener('pointermove', onPointerMove);
    module.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', onResize);
    if (typeof reducedMotion.removeEventListener === 'function') {
      reducedMotion.removeEventListener('change', onResize);
    }
    if (rafId) window.cancelAnimationFrame(rafId);
  };
};
