/* ============================================================
   ibis — Navigation clavier / manette dans les grilles de tuiles
   Flèches + D-pad : déplace le focus entre les .cov
   Entrée / A : active la tuile (clic)
   ============================================================ */

(function () {
  'use strict';

  function colsOf(grid) {
    const tpl = getComputedStyle(grid).gridTemplateColumns;
    return Math.max(1, tpl.trim().split(/\s+/).length);
  }

  function containerOf(el) {
    return el.closest('.grid, .row');
  }

  function moveBy(delta) {
    const el = document.activeElement;
    if (!el || !el.classList.contains('cov')) return false;
    const grid = containerOf(el);
    if (!grid) return false;
    const tiles = [...grid.querySelectorAll('.cov')];
    const i = tiles.indexOf(el);
    if (i < 0) return false;
    const next = i + delta;
    if (next < 0 || next >= tiles.length) return false;
    tiles[next].focus({ preventScroll: true });
    tiles[next].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return true;
  }

  /* ---------- Clavier ---------- */
  document.addEventListener('keydown', (e) => {
    const el = document.activeElement;
    if (!el || !el.classList.contains('cov')) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;

    const grid = containerOf(el);
    if (!grid) return;
    const cols = colsOf(grid);

    switch (e.key) {
      case 'ArrowRight': if (moveBy(+1)) e.preventDefault(); break;
      case 'ArrowLeft':  if (moveBy(-1)) e.preventDefault(); break;
      case 'ArrowDown':  if (moveBy(+cols)) e.preventDefault(); break;
      case 'ArrowUp':    if (moveBy(-cols)) e.preventDefault(); break;
      case 'Home':       if (moveBy(-1e6)) e.preventDefault(); break;
      case 'End':        if (moveBy(+1e6)) e.preventDefault(); break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        el.click();
        break;
    }
  });

  /* ---------- Manette : polling à 80 ms, front montant uniquement ---------- */
  let padPrev = {};
  setInterval(() => {
    if (!navigator.getGamepads) return;
    const el = document.activeElement;
    if (!el || !el.classList.contains('cov')) { padPrev = {}; return; }
    const pads = navigator.getGamepads();
    for (const p of pads) {
      if (!p) continue;
      const map = {
        up:    !!p.buttons[12]?.pressed,
        down:  !!p.buttons[13]?.pressed,
        left:  !!p.buttons[14]?.pressed,
        right: !!p.buttons[15]?.pressed,
        a:     !!p.buttons[0]?.pressed,
      };
      const prev = padPrev[p.index] || {};
      const grid = containerOf(el);
      const cols = grid ? colsOf(grid) : 1;
      if (map.up    && !prev.up)    moveBy(-cols);
      if (map.down  && !prev.down)  moveBy(+cols);
      if (map.left  && !prev.left)  moveBy(-1);
      if (map.right && !prev.right) moveBy(+1);
      if (map.a     && !prev.a)     el.click();
      padPrev[p.index] = map;
    }
  }, 80);
})();