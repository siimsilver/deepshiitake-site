// "Dig down" draft: soil specks, jagged layer edges, roots and mycelium running down the page,
// critters crawling through the dirt, and the developer asleep on the bedrock.
(() => {
  const P = 4; // one "pixel" of the pixel art, in CSS px
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Same pattern every visit (a seeded random), so the roots don't jump around on reload.
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const pick = (a) => a[Math.floor(rnd() * a.length)];

  const layers = [...document.querySelectorAll('.layer')];
  const COLORS = {
    surface: ['#22381a', '#2c4a20', '#18280f'],
    topsoil: ['#3e2a18', '#4c3520', '#2e1e10'],
    clay: ['#5b3520', '#6b4128', '#48291a'],
    subsoil: ['#3a2b1f', '#47372a', '#2b2017'],
    gravel: ['#34312b', '#4a463e', '#25231f'],
    rock: ['#26241f', '#34322b', '#1b1a16'],
    bedrock: ['#121010', '#1d1a18', '#0b0a09'],
  };
  const kind = (el) => Object.keys(COLORS).find((k) => el.classList.contains(k));

  // ---- the developer (16 x 16): a shiitake in pyjamas, asleep over a laptop
  const DEV = [
    '................',
    '.....OOOOOO.....',
    '...OOBBsBBBOO...',
    '..OBBBBBBBBsBO..',
    '.OBsBBBBBsBBBBO.',
    '.ObbbbbbbbbbbbO.',
    '..OOOOOOOOOOOO..',
    '....OFFFFFFO....',
    '....OFeFFeFO....',
    '....OFFFFFFO....',
    '...OPPPPPPPPO...',
    '..OPPPPPPLLLLO..',
    '..OPPPPPLllllLO.',
    '...OPPPPLLLLLLO.',
    '....OOO..OOOO...',
    '................',
  ];
  const DEV_PAL = { O: '#1a1410', B: '#8a5530', b: '#5e3518', s: '#e0c89a', F: '#f0d8b0', e: '#3a2a1a', P: '#4a6a8a', L: '#8a8a90', l: '#9fe8ff' };
  const devCanvas = document.getElementById('dev-sprite');
  const dc = devCanvas.getContext('2d');
  DEV.forEach((row, y) => [...row].forEach((c, x) => {
    if (!DEV_PAL[c]) return;
    dc.fillStyle = DEV_PAL[c];
    dc.fillRect(x, y, 1, 1);
  }));
  // Sleep talk: lowercase, mumbled.
  const LINES = [
    'five more minutes',
    'mm. the beetles are fine',
    'balance patch on tuesday... zz',
    "don't open that chest",
    'huh? oh. info@deepshiitake.com',
    'shh',
  ];
  let line = 0;
  let hide = null;
  const bubble = document.getElementById('bubble');
  const zzz = document.querySelector('.zzz');
  document.getElementById('dev').addEventListener('click', () => {
    bubble.textContent = LINES[line++ % LINES.length];
    bubble.classList.add('on');
    zzz.style.visibility = 'hidden';
    clearTimeout(hide);
    hide = setTimeout(() => {
      bubble.classList.remove('on');
      zzz.style.visibility = '';
    }, 2600);
  });

  // ---- drawing that depends on the page size (redone on resize)
  const svgNS = 'http://www.w3.org/2000/svg';
  const roots = document.getElementById('roots');
  const crawlers = document.getElementById('crawlers');

  function specks(layer, cols) {
    let c = layer.querySelector(':scope > .specks');
    if (!c) {
      c = document.createElement('canvas');
      c.className = 'specks';
      layer.prepend(c);
    }
    const w = Math.ceil(layer.offsetWidth / P);
    const h = Math.ceil(layer.offsetHeight / P);
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    const n = Math.floor((w * h) / 26);
    for (let i = 0; i < n; i++) {
      g.fillStyle = rnd() < 0.5 ? cols[1] : cols[2];
      const x = Math.floor(rnd() * w);
      const y = Math.floor(rnd() * h);
      g.fillRect(x, y, 1, 1);
      if (rnd() < 0.08) g.fillRect(x + 1, y, 1, 1); // a few 2-pixel pebbles
    }
  }

  function edge(layer, above) {
    // Pixel teeth of the layer above, hanging into this one (grass blades on the surface edge).
    let s = layer.querySelector(':scope > .edge');
    if (!s) {
      s = document.createElementNS(svgNS, 'svg');
      s.setAttribute('class', 'edge');
      s.setAttribute('aria-hidden', 'true');
      layer.prepend(s);
    }
    const w = layer.offsetWidth;
    s.setAttribute('viewBox', `0 0 ${w} 16`);
    s.setAttribute('preserveAspectRatio', 'none');
    s.style.top = '0';
    let html = '';
    const col = COLORS[kind(above)][0];
    for (let x = 0; x < w; x += P * 2) {
      const h = P * Math.floor(rnd() * 4);
      if (h) html += `<rect x="${x}" y="0" width="${P * 2}" height="${h}" fill="${col}"/>`;
    }
    if (kind(above) === 'surface') {
      for (let x = 0; x < w; x += P * 3) {
        if (rnd() < 0.5) continue;
        html += `<rect x="${x}" y="0" width="${P}" height="${P * (1 + Math.floor(rnd() * 3))}" fill="${pick(['#3d6a2a', '#4f7f33', '#2f5420'])}"/>`;
      }
    }
    s.innerHTML = html;
  }

  /** A wandering line of pixels from (x, y) going down (or sideways), tapering from `w0` to 1. */
  function walk(out, x, y, steps, dir, w0, color, opacity) {
    let vx = 0;
    const pts = [];
    for (let i = 0; i < steps; i++) {
      const w = Math.max(1, Math.round(w0 * (1 - i / steps)));
      pts.push([x, y, w]);
      if (dir === 'down') {
        vx = Math.max(-1, Math.min(1, vx + (rnd() - 0.5) * 0.9));
        x += Math.round(vx) * P;
        y += P;
      } else {
        x += dir * P;
        y += rnd() < 0.35 ? P : rnd() < 0.15 ? -P : 0;
      }
    }
    for (const [px, py, w] of pts) out.push(`<rect x="${px - Math.floor(w / 2) * P}" y="${py}" width="${w * P}" height="${P}" fill="${color}" opacity="${opacity}"/>`);
    return pts;
  }

  function drawRoots() {
    seed = 11;
    // The page ends at the bottom of the bedrock (the roots and critters must not make it longer).
    const bed = document.querySelector('.bedrock');
    const docH = bed.offsetTop + bed.offsetHeight;
    const W = document.documentElement.clientWidth;
    roots.setAttribute('width', W);
    roots.setAttribute('height', docH);
    roots.style.height = `${docH}px`;
    const out = [];
    const surface = document.querySelector('.surface');
    const startY = surface.offsetTop + surface.offsetHeight - P * 2;
    const dev = document.getElementById('dev');
    const devRect = dev.getBoundingClientRect();
    const devX = Math.round((devRect.left + devRect.width / 2 + window.scrollX) / P) * P;
    const devY = devRect.top + window.scrollY + 8;

    // Plant roots from the grass: short, brown, tapering.
    for (let i = 0; i < Math.max(4, Math.floor(W / 220)); i++) {
      const x = Math.round((W * (0.05 + rnd() * 0.9)) / P) * P;
      walk(out, x, startY, 30 + Math.floor(rnd() * 50), 'down', 3, pick(['#6a4a2a', '#7a5532']), 0.9);
    }

    // The main mycelium strand: down one side of the page, then over to the developer.
    const sideX = Math.round((W * (W > 900 ? 0.07 : 0.04)) / P) * P;
    let x = sideX;
    let y = startY;
    const strand = [];
    const target = devY - 40;
    while (y < target) {
      const t = (y - startY) / (target - startY);
      // Drift toward the developer only in the last stretch.
      const want = t > 0.85 ? devX : sideX + Math.sin(y / 260) * 24;
      x += Math.sign(Math.round((want - x) / P)) * P * (rnd() < 0.6 ? 1 : 0);
      strand.push([x, y]);
      y += P;
    }
    // Finish straight down onto the developer's cap.
    while (Math.abs(x - devX) > P) { x += Math.sign(devX - x) * P; strand.push([x, y]); }
    for (let yy = y; yy < devY; yy += P) strand.push([devX, yy]);
    for (const [sx, sy] of strand) out.push(`<rect x="${sx - P}" y="${sy}" width="${P * 2}" height="${P}" fill="#e8dcc0" opacity="0.5"/>`);

    // Branches off the strand, reaching across behind each layer, with smaller twigs.
    for (let i = 40; i < strand.length - 60; i += 30 + Math.floor(rnd() * 50)) {
      const [bx, by] = strand[i];
      const len = 20 + Math.floor(rnd() * Math.min(90, W / 12));
      const pts = walk(out, bx, by, len, 1, 1, '#e8dcc0', 0.32);
      if (rnd() < 0.7 && pts.length > 12) {
        const [tx, ty] = pts[Math.floor(pts.length * (0.4 + rnd() * 0.4))];
        walk(out, tx, ty, 8 + Math.floor(rnd() * 22), 'down', 1, '#e8dcc0', 0.25);
      }
    }
    // A second, fainter strand on the far side, so it reads as a network, not a line.
    let x2 = Math.round((W * 0.93) / P) * P;
    for (let y2 = startY + 200; y2 < target - 200; y2 += P) {
      if (rnd() < 0.3) x2 += (rnd() < 0.5 ? -1 : 1) * P;
      out.push(`<rect x="${x2}" y="${y2}" width="${P}" height="${P}" fill="#e8dcc0" opacity="0.28"/>`);
      if (rnd() < 0.012) walk(out, x2, y2, 15 + Math.floor(rnd() * 40), -1, 1, '#e8dcc0', 0.22);
    }
    roots.innerHTML = out.join('');
  }

  const CRITTERS = {
    topsoil: ['rot_grub', 'rot_grub'],
    clay: ['bark_beetle'],
    subsoil: ['rot_grub', 'spore_spitter'],
    gravel: ['bark_beetle'],
    rock: ['mold_bat'],
  };
  function placeCritters() {
    seed = 23;
    crawlers.innerHTML = '';
    const bed = document.querySelector('.bedrock');
    crawlers.style.height = `${bed.offsetTop + bed.offsetHeight}px`;
    for (const layer of layers) {
      for (const key of CRITTERS[kind(layer)] ?? []) {
        const d = document.createElement('div');
        const back = rnd() < 0.5;
        d.className = `critter${back ? ' back flip' : ''}`;
        d.style.top = `${layer.offsetTop + 30 + rnd() * (layer.offsetHeight - 90)}px`;
        d.style.animationDuration = `${45 + rnd() * 45}s`;
        d.style.animationDelay = `${-rnd() * 60}s`;
        d.innerHTML = `<img src="media/px/${key}.png" alt="">`;
        crawlers.append(d);
      }
    }
  }

  function draw() {
    seed = 7;
    // Shrink the overlays first, so they don't hold the page at its old length.
    roots.style.height = '0';
    roots.setAttribute('height', '0');
    crawlers.style.height = '0';
    layers.forEach((layer, i) => {
      specks(layer, COLORS[kind(layer)]);
      if (i > 0) edge(layer, layers[i - 1]);
    });
    drawRoots();
    if (!reduced) placeCritters();
  }

  let t = null;
  const later = () => { clearTimeout(t); t = setTimeout(draw, 150); };
  window.addEventListener('resize', later);
  // Images and fonts change the page height: redraw once they are in.
  window.addEventListener('load', draw);
  document.fonts?.ready.then(later);
  draw();
})();
