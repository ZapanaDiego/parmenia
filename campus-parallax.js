window.mountCampusParallax = function (module) {
  // Positions use the crop coordinates of a 2812 × 1580 composition.
  const layers = [
    ['00_cielo', 0, 0, 2812, 2],
    ['01a_bosque_izq', 0, 844, 543, 5],
    ['01b_eucaliptos', 483, 461, 298, 6],
    ['02_edificio_lasalle', 1032, 87, 1780, 8],
    ['03_toldo_posterior', 458, 745, 947, 10],
    ['06_cesped_entero', 0, 887, 2812, 19],
    ['07a_sombra_ramas', -85, 1148, 1004, 23],
    ['07b_sombra_gondola', 171, 1080, 753, 20],
    ['07c_sombra_lasalle', 2190, 1376, 409, 25],
    ['04_arbol_01', 785, 750, 219, 14],
    ['04_arbol_02', 925, 658, 344, 15],
    ['04_arbol_03', 1216, 658, 294, 15],
    ['04_arbol_04', 1439, 616, 324, 16],
    ['04_arbol_05', 1682, 588, 406, 17],
    ['04_arbol_06', 1982, 637, 405, 17],
    ['04_arbol_07_pino', 2285, 597, 243, 18],
    ['04_arbol_08_der', 2431, 646, 436, 18],
    ['05_gondola_entera', 242, 835, 516, 20],
    ['08_logo_lasalle', 2220, 1173, 331, 25],
    ['09_ramas_superiores', -39, -82, 923, 30],
  ];

  const scene = module.querySelector('.campus-scene');
  const canvas = scene.querySelector('.campus-canvas');
  const images = layers.map(([name, x, y, width, depth]) => {
    const layer = document.createElement('img');
    layer.className = 'campus-layer';
    layer.src = 'imagenes/capa_' + name + '.png';
    layer.alt = '';
    layer.decoding = 'async';
    layer.style.left = `${x / 2812 * 100}%`;
    layer.style.top = `${y / 1580 * 100}%`;
    layer.style.width = `${width / 2812 * 100}%`;
    canvas.append(layer);
    return { layer, depth };
  });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let pointerX = 0;
  let pointerY = 0;
  let frame = 0;

  function paint() {
    frame = 0;
    if (reducedMotion.matches) return;
    const bounds = scene.getBoundingClientRect();
    const scroll = Math.max(0, Math.min(1, (bounds.top - module.getBoundingClientRect().top) / bounds.height));
    for (const { layer, depth } of images) {
      layer.style.setProperty('--shift-x', `${pointerX * depth}px`);
      layer.style.setProperty('--shift-y', `${(pointerY * 0.5 + scroll * 0.8) * depth}px`);
    }
  }

  function schedulePaint() {
    if (!frame && !reducedMotion.matches) frame = requestAnimationFrame(paint);
  }

  module.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const bounds = scene.getBoundingClientRect();
    pointerX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    pointerY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
    schedulePaint();
  });
  module.addEventListener('pointerleave', () => {
    pointerX = 0;
    pointerY = 0;
    schedulePaint();
  });
  window.addEventListener('scroll', schedulePaint, { passive: true });
  reducedMotion.addEventListener('change', schedulePaint);

  return () => {
    window.removeEventListener('scroll', schedulePaint);
    reducedMotion.removeEventListener('change', schedulePaint);
    cancelAnimationFrame(frame);
  };
};
