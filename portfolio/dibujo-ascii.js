/* Dibujos de texto animados de la portada, para las vistas previas del Portfolio.
   ARCHIVO GENERADO a partir de index.html (tools/gen_ascii.py): si cambia un dibujo en la portada, se vuelve a generar. */
window.DibujoAscii = (() => {
const TAU = Math.PI * 2;
/* ===== Texto: ajuste por palabras + justificado a N columnas ===== */
function layoutText(text, cols, rows, start = 0) {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines = []; let i = Math.floor(start * words.length), guard = 0;
  while (lines.length < rows && guard++ < 100000) {
    let line = [], len = 0;
    while (true) {
      const w = words[i % words.length];
      const add = (line.length ? 1 : 0) + w.length;
      if (len + add > cols && line.length) break;
      if (w.length > cols) { line.push(w.slice(0, cols)); len = cols; i++; break; }
      line.push(w); len += add; i++;
      if (line.length > 1 && len >= cols) break;
    }
    let gaps = line.length - 1, extra = cols - len, s = line[0];
    for (let g = 0; g < gaps; g++) {
      const n = 1 + Math.floor(extra / gaps) + (g < extra % gaps ? 1 : 0);
      s += ' '.repeat(n) + line[g + 1];
    }
    lines.push(s.padEnd(cols, ' '));
  }
  return lines;
}

/* ===== Render de un fotograma a una rejilla de caracteres ===== */
const LEVELS = 5;
const mul = (A, B) => A.map((r, i) => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
function renderFrame(shape, st, out) {
  const { cols, rows, cw, lh, S, yaw, pitch, t, blocks } = st;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), pt = pitch + (shape.basePitch || 0), cp = Math.cos(pt), sp = Math.sin(pt);
  const ro = shape.roll || 0, cr = Math.cos(ro), sr = Math.sin(ro);
  // R = Rz(roll)·Rx(pitch)·Ry(yaw)   (objeto → vista); su transpuesta lleva vista → objeto
  const RZ = [[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]], RY = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]];
  let m;
  if (shape.tumble) {          // el objeto está inclinado (roll + pitch base) y gira sobre el eje vertical de la pantalla
    const cb = Math.cos(shape.basePitch), sb = Math.sin(shape.basePitch), cpm = Math.cos(pitch), spm = Math.sin(pitch);
    m = mul(mul(mul([[1, 0, 0], [0, cpm, -spm], [0, spm, cpm]], RY), RZ), [[1, 0, 0], [0, cb, -sb], [0, sb, cb]]);
  } else m = mul(mul(RZ, [[1, 0, 0], [0, cp, -sp], [0, sp, cp]]), RY);
  const inv = (x, y, z) => [m[0][0] * x + m[1][0] * y + m[2][0] * z, m[0][1] * x + m[1][1] * y + m[2][1] * z, m[0][2] * x + m[1][2] * y + m[2][2] * z];
  const C = shape.center, BR = shape.radius;
  const dir = inv(0, 0, -1);
  const f = shape.frame(t, dir), sdf = f.sdf;                   // la forma puede saber desde dónde se la mira (p. ej. la habitación)
  const L = (() => { const v = shape.light || [-0.45, 0.65, 0.62], n = Math.hypot(...v); return v.map(a => a / n); })();
  if (st.tints) st.tints.fill(0);
  const Lo = inv(L[0], L[1], L[2]);
  const g = { blocks, S, cw, lh, rowH: lh / S };
  out.fill(0);
  for (let r = 0; r < rows; r++) {
    const vy = ((rows * lh) / 2 - (r + 0.5) * lh) / S;
    for (let c = 0; c < cols; c++) {
      const vx = ((c + 0.5) * cw - (cols * cw) / 2) / S;
      const o = inv(vx, vy, 3); o[0] += C[0]; o[1] += C[1]; o[2] += C[2];
      const ox = o[0] - C[0], oy = o[1] - C[1], oz = o[2] - C[2];
      const b = ox * dir[0] + oy * dir[1] + oz * dir[2];
      const disc = b * b - (ox * ox + oy * oy + oz * oz - BR * BR);
      if (disc < 0) continue;
      let tt = Math.max(0, -b - Math.sqrt(disc)); const tEnd = -b + Math.sqrt(disc);
      let hit = false, px = 0, py = 0, pz = 0;
      for (let i = 0; i < 40 && tt < tEnd; i++) {
        px = o[0] + dir[0] * tt; py = o[1] + dir[1] * tt; pz = o[2] + dir[2] * tt;
        const d = sdf(px, py, pz);
        if (d < 0.006) { hit = true; break; }
        tt += d * 0.95;
      }
      if (!hit) continue;
      if (f.hole && f.hole(px, py, pz)) continue;                 // huecos (cráteres): sin carácter
      if (f.eyes) { let eye = false; for (const e of f.eyes) if (Math.hypot(px - e[0], py - e[1], pz - e[2]) < e[3]) { eye = true; break; } if (eye) continue; }
      const h = 0.012, k1 = sdf(px + h, py - h, pz - h), k2 = sdf(px - h, py - h, pz + h), k3 = sdf(px - h, py + h, pz - h), k4 = sdf(px + h, py + h, pz + h);
      let nx = k1 - k2 - k3 + k4, ny = -k1 - k2 + k3 + k4, nz = -k1 + k2 - k3 + k4;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const vxn = m[0][0] * nx + m[0][1] * ny + m[0][2] * nz;
      const vyn = m[1][0] * nx + m[1][1] * ny + m[1][2] * nz;
      const vzn = m[2][0] * nx + m[2][1] * ny + m[2][2] * nz;
      let lam = Math.max(0, vxn * L[0] + vyn * L[1] + vzn * L[2]);
      if (f.shadow && f.shadow(px, py, pz, Lo)) lam *= 0.25;     // sombra proyectada (p. ej. el planeta sobre los anillos)
      const rim = Math.pow(1 - Math.max(0, vzn), 2.2);
      const br = Math.min(1, 0.26 + 0.66 * lam + 0.3 * rim);
      let lvl = 1 + Math.floor(br * LEVELS); if (lvl > LEVELS) lvl = LEVELS;
      if (f.tone) lvl = Math.max(1, Math.min(LEVELS, lvl + f.tone(px, py, pz)));   // contraste entre partes (planeta / anillos)
      let ch = shape.glyph(px, py, pz, nx, ny, nz, g, f);
      if (f.blank && f.blank(px, py, pz)) ch = ' ';                 // zonas que se dibujan solo con puntos tenues
      if (ch === ' ' && f.solid && f.solid(px, py, pz)) ch = f.solidText[(r * 3 + c * 7) % f.solidText.length];   // zonas macizas: sin huecos entre palabras
      if (ch === ' ') { ch = '·'; lvl = Math.max(1, lvl - 1); }   // los espacios entre palabras se marcan con un punto tenue
      out[r * cols + c] = lvl;
      st.chars[r * cols + c] = ch;
      if (st.tints && f.tint) { const tv = f.tint(px, py, pz); if (tv) st.tints[r * cols + c] = tv === true ? 1 : tv; }   // letras de color (1 = rojo; ver la paleta)
    }
  }
  // partículas (gotas, espuma): letras sueltas proyectadas sobre la rejilla, por delante de la superficie
  if (f.particles) {
    const LET = blocks._let || (blocks._let = blocks[0].lines.join('').replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '') || 'o');
    for (const p of f.particles) {
      const x = p[0] - C[0], y = p[1] - C[1], z = p[2] - C[2];
      const vx = m[0][0] * x + m[0][1] * y + m[0][2] * z, vy = m[1][0] * x + m[1][1] * y + m[1][2] * z, vz = m[2][0] * x + m[2][1] * y + m[2][2] * z;
      if (f.occluder && vz < 0 && Math.hypot(vx, vy) < f.occluder) continue;   // por detrás del planeta: no se ve
      const c = Math.round((vx * S + cols * cw / 2) / cw - 0.5), r = Math.round((rows * lh / 2 - vy * S) / lh - 0.5);
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      out[r * cols + c] = p[3]; st.chars[r * cols + c] = LET[p[4] % LET.length];
      if (st.tints) st.tints[r * cols + c] = p[5] | 0;
    }
  }
}
/* ===== Ayudas para formas "planas con volumen": el texto se proyecta por delante, por detrás, por los lados y por arriba ===== */
const rbox = (cx, cy, cz, hx, hy, hz, r) => (x, y, z) => {
  const qx = Math.abs(x - cx) - (hx - r), qy = Math.abs(y - cy) - (hy - r), qz = Math.abs(z - cz) - (hz - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, Math.max(qy, qz)), 0) - r;
};
const smooth01 = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
function planar(def) {   // def: {x0,width,z0,depth,top,height}
  return {
    blocks(S, cw, lh) {
      const c = Math.ceil(def.width * S / cw) + 1, r = Math.ceil(def.height * S / lh) + 2;
      const cs = Math.ceil(def.depth * S / cw) + 1, rt = Math.ceil(def.depth * S / lh) + 2;
      return [{ cols: c, rows: r }, { cols: c, rows: r }, { cols: cs, rows: r }, { cols: c, rows: rt }];
    },
    glyph(px, py, pz, nx, ny, nz, g) {
      const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), cwW = g.cw / g.S, rowH = g.rowH;
      let bi, col, row;
      if (ay > ax && ay > az) { bi = 3; col = (px - def.x0) / cwW; row = (def.z0 + def.depth - pz) / rowH; }
      else if (ax > az) { bi = 2; col = nx > 0 ? (def.z0 + def.depth - pz) / cwW : (pz - def.z0) / cwW; row = (def.top - py) / rowH; }
      else { bi = nz >= 0 ? 0 : 1; col = (px - def.x0) / cwW; if (nz < 0) col = g.blocks[1].T - 1 - col; row = (def.top - py) / rowH; }
      const b = g.blocks[bi]; col = Math.floor(col); row = Math.max(0, Math.floor(row));
      return b.lines[row % b.lines.length][((col % b.T) + b.T) % b.T];
    }
  };
}
/* ===== Forma: la carta de ajuste de la tele (círculo, rejilla, barras de color y de grises) ===== */
const TESTCARD = Object.assign({
  center: [0, 0, 0], radius: 1.6, fit: [2.55, 1.95], idle: 'sway', sway: [0, 0.16, 0.35], swing: 0.4,
  frame(t) {
    if (!this._panel) this._panel = rbox(0, 0, 0, 1.2, 0.9, 0.04, 0.03);
    const R = 0.74, band = 0.95 - ((t * 0.35) % 1) * 2.1;                          // franja de interferencia que baja
    const cell = (x, y) => {                                                         // → [hueco, tono, color]
      const r = Math.hypot(x, y);
      if (Math.abs(x) > 1.12 || Math.abs(y) > 0.82) return [false, 2, 0];           // borde
      if (Math.abs(r - R) < 0.085) return [false, 3, 0];                             // contorno del círculo
      if (r > R && r < R + 0.16) return [true, 0, 0];                                // aire alrededor del círculo
      if (r > R) {                                                                   // fuera: rejilla
        const gx = Math.abs(((x / 0.32) % 1 + 1) % 1 - 0.5) * 0.32, gy = Math.abs(((y / 0.32) % 1 + 1) % 1 - 0.5) * 0.32;
        return gx < 0.035 || gy < 0.045 ? [false, 1, 0, 1] : [true, 0, 0];               // rejilla (de puntos)
      }
      if (Math.abs(x) < 0.018 || Math.abs(y + 0.03) < 0.014) return [false, 3, 0];   // cruz central
      if (y > 0.42) return [false, 2, 0];
      if (y > 0.12) { const k = Math.min(6, Math.floor((x + R) / (2 * R) * 7)); return [false, 2, [0, 2, 3, 4, 5, 1, 6][k]]; }   // barras de color
      if (y > -0.18) { const k = Math.min(4, Math.floor((x + R) / (2 * R) * 5)); return k === 0 ? [true, 0, 0] : [false, k - 4, 0]; }   // grises
      if (y > -0.45) return Math.sin(x * (14 + 24 * (x + R))) > 0 ? [false, 1, 0] : [true, 0, 0];   // líneas cada vez más finas
      return Math.abs(x) < 0.32 && y > -0.62 ? [false, 2, 0] : [true, 0, 0];         // recuadro del canal
    };
    const near = y => Math.abs(y - band) < 0.07;
    return {
      sdf: (x, y, z) => this._panel(x, y, z),
      hole: (x, y, z) => z > 0 && cell(x, y)[0],
      tone: (x, y, z) => (z > 0 ? cell(x, y)[1] - (near(y) ? 2 : 0) : -1),
      tint: (x, y, z) => (z > 0 ? cell(x, y)[2] : 0),
      blank: (x, y, z) => z > 0 && cell(x, y)[3] === 1
    };
  }
}, planar({ x0: -1.25, width: 2.5, z0: -0.05, depth: 0.1, top: 0.95, height: 1.9 }));

const FONT = '13px "Fixedsys Excelsior", Fixedsys, monospace', LH = 12, ANCHO = 327;   // ANCHO: el de una celda de la portada
const PALETTE = ['255,255,255', '226,46,38', '235,205,45', '45,205,225', '75,195,85', '215,70,195', '80,110,240'];
const ALPHA = [0, .42, .56, .7, .85, 1];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHAPES = { testcard: TESTCARD };
const TEXTS = {"emitir-a-un-receptor": "PEDRO Me llamo Pedro. Nací en la bahía de Santander y soy crítico de arte desde los 14 años. Ahora tengo 34 y todo lo que hay me sigue pareciendo una mierda. Y sobre todo inútil. Cuando el arte es útil se convierte en un invento que hace la vida más fácil. El arte auténtico hace la vida más difícil, no sirve para nada que pueda ahorrarte tiempo o fuerza, al contrario, te llena la cabeza de cosas que antes no estaban ahí o si estaban eras incapaz de acceder a ellas. ¿Esto para qué sirve? ¿Para qué complicarse más todavía la existencia? El cultureta de turno soltaría la siguiente chorrada elemental: “Porque mediante el arte consigo conocerme a mí mismo y a la condición humana”. Muy bien. Ponte a ver un Magritte y saca conclusiones. Hay gente que necesita el arte para sentirse mejor, o para sentirse menos mal, lo digo por la gran cantidad de público depresivo que aprecia las obras con entusiasmo. Entonces yo pienso que estas personas serán desdichadas durante mucho tiempo, hasta que descubran que hay cosas que te hacen más feliz que el arte. No entraré en detalles, pero sí, follar es una de ellas. Al final el arte es para esa gente que va a los museos, mira un cuadro y dice: “Qué bonito”. Porque esas personas no se comen el coco, porque o les gusta lo que ven o lo que oyen, o lo mandan a tomar por culo. Es gente práctica. Gente más práctica que el arte que están viendo, no le dedican más tiempo del que merece el artista que, después de un amplio viaje interior y esporádicas excursiones al Tíbet, ha encontrado la forma adecuada de expresarse al menos hasta el próximo brote de su enfermedad mental. A veces esa gente sacrifica más de su tiempo en planear una salida, ducharse, vestirse, perfumarse, llamar al amigo o a la pareja, coger el autobús o arrancar el coche y buscar aparcamiento durante 45 minutos para llegar al puto museo, mientras que el artista oportunista pilló un cacho de arcilla, le dio dos pellizcos y tituló “mujer” a un bulto marrón que le costó 10 segundos llevar a cabo. Igual parezco cabreado. No. Soy perfectamente pacífico en este momento, lo que me toca los huevos del arte no es todo lo que conlleva, sino el arte mismo. Por lo visto el ser humano lleva intrínseco en sus genes el ser un cabrón y de ahí el arte. Aunque al principio el arte no tenía daños colaterales, porque no era arte, era representación. Cojo un pigmento, me lo planto en los dedos y hago como un mamut y monigotes que somos mi tribu y yo trazando una estrategia para tener cena esta noche. Luego están los que dicen que si el arte no es representación, es expresión. Vale. Compro un lienzo en blanco de 80x40cms por 60€ y escribo con permanente negro: “JAJAJA”. Así, en mayúsculas. Estoy expresando alegría y de camino me río en la jeta de todo el que lo lea, por el hecho de no estar haciendo nada mejor en ese instante. Claro que, expresión es también cuando cago, porque hago esfuerzos, endurezco el gesto e incluso puedo llegar a sudar. Por eso digo que el arte es una mierda. ARCADIO ROSALES Mi nombre es Arcadio Rosales y soy de Bilbao. Admito que he leído la opinión de Pedro y necesito reaccionar ante ella, defender mi postura tan bien como él ha defendido la suya. Tengo cuarenta y seis años, llevo más de la mitad trabajando como marchante de arte y me considero cualificado para tratar este asunto. Seré directo: el arte es perversión y provocación. El arte no es un bien de consumo ni entretenimiento. Los museos deberían estar prohibidos. El arte debería estar en "};
function crear(wrap, nombre) {                                // dibuja la forma en «wrap», a escala de una celda de la portada
  const shape = SHAPES[nombre], text = TEXTS[Object.keys(TEXTS)[Object.keys(SHAPES).indexOf(nombre)]];
  if (!shape || !text) return null;
  const canvas = document.createElement('canvas'); canvas.style.cssText = 'display:block;width:100%;height:100%';
  wrap.appendChild(canvas); const ctx = canvas.getContext('2d');
  const st = { yaw: (shape.sway || [0.5])[0], t: 0 };
  let k = 1, dpr = 1, cols = 0, rows = 0, cw = 8, ox = 0, oy = 0, S = 1, blocks = null, cells = null, chars = null, tints = null;
  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return false;
    dpr = Math.min(devicePixelRatio || 1, 2); k = w / ANCHO;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const c = document.createElement('canvas').getContext('2d'); c.font = FONT; cw = c.measureText('M').width;
    const lw = ANCHO, lhgt = h / k;
    cols = Math.floor(lw / cw); rows = Math.floor(lhgt / LH); ox = (lw - cols * cw) / 2; oy = (lhgt - rows * LH) / 2;
    S = Math.min(rows * LH / shape.fit[1], cols * cw / shape.fit[0]);
    const bl = shape.blocks(S, cw, LH);
    blocks = bl.map((b, i) => ({ T: b.cols, lines: layoutText(text, b.cols, b.rows, i / bl.length) }));
    cells = new Uint8Array(cols * rows); chars = new Array(cols * rows); tints = new Uint8Array(cols * rows);
    return true;
  }
  function draw() {
    if (!cells && !resize()) return;
    renderFrame(shape, { cols, rows, cw, lh: LH, S, yaw: st.yaw, pitch: 0, t: REDUCED ? 0 : st.t, blocks, chars, tints }, cells);
    ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = FONT; ctx.textBaseline = 'alphabetic';
    for (let i = 0; i < cells.length; i++) {
      const l = cells[i]; if (!l) continue;
      const r = (i / cols) | 0, c = i - r * cols;
      ctx.fillStyle = `rgba(${PALETTE[tints[i]] || PALETTE[0]},${ALPHA[l]})`;
      ctx.fillText(chars[i], ox + c * cw, oy + (r + 0.8) * LH);
    }
  }
  function step(dt) {                                         // el mismo vaivén suave que en la portada
    st.t += dt;
    const sw = shape.sway || [0.5, 0.38, 0.55], target = REDUCED ? sw[0] : sw[0] + sw[1] * Math.sin(st.t * sw[2]);
    st.yaw += (target - st.yaw) * Math.min(1, dt * 2.2);
  }
  let raf = 0, last = 0, acc = 0;
  const loop = now => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt;
    if (acc >= 1 / 30) { step(acc); draw(); acc = 0; }        // a 30 fotogramas por segundo
  };
  draw();
  return {
    play() { if (!raf && !REDUCED) { last = performance.now(); raf = requestAnimationFrame(loop); } },
    pause() { cancelAnimationFrame(raf); raf = 0; },
    destroy() { this.pause(); canvas.remove(); }
  };
}
return { crear, formas: Object.keys(SHAPES) };
})();
