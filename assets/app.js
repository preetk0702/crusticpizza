(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0, ((s ^ s >>> 14) >>> 0) / 4294967296));
  const f = n => n.toFixed(1);
  const SHOP = $('#shop') ? JSON.parse($('#shop').textContent) : {}, ES = SHOP.lang === 'es', w = (en, es) => (ES ? es : en);

  // Open or closed right now, in Lilburn time. Hours come from the shop settings in the page.
  const status = (() => {
    const box = $('#shop'); if (!box) return '';
    const { hours, holidays, notOpen } = JSON.parse(box.textContent); if (notOpen) return w('Grand opening soon', 'Gran apertura muy pronto');
    const DAYS = w(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], ['el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado', 'el domingo']);
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const t = p.hour + ':' + p.minute, noon = Date.parse(`${p.year}-${p.month}-${p.day}T12:00Z`);
    const day = n => { const d = new Date(noon + n * 864e5), iso = d.toISOString().slice(0, 10), w = (d.getUTCDay() + 6) % 7; return { ...(holidays.find(h => h.date === iso) || hours[w]), w }; };
    const say = v => { const [h, m] = v.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? w('AM', 'a. m.') : w('PM', 'p. m.')}`; };
    const d = day(0), las = v => (v.startsWith('1:') ? 'la ' : 'las ') + say(v);
    if (!d.closed && t < d.open) return w(`Opens today at ${say(d.open)}`, `Hoy abrimos a ${las(d.open)}`);
    if (!d.closed && t < d.close) return w(`Open now until ${say(d.close)}`, `Abierto ahora hasta ${las(d.close)}`);
    for (let n = 1; n < 15; n++) { const x = day(n); if (!x.closed) return w(`Closed now, opens ${n === 1 ? 'tomorrow' : DAYS[x.w]} at ${say(x.open)}`, `Cerrado ahora, abrimos ${n === 1 ? 'mañana' : DAYS[x.w]} a ${las(x.open)}`); }
    return w('Closed for now', 'Cerrado por ahora');
  })();
  $$('[data-status]').forEach(e => e.textContent = status);

  // ---------- Fire: layered flat flames, low in the middle so the words stay clear ----------
  const layers = [['#8E3519', 1, .0], ['#C04E2B', .8, 1.7], ['#D98A4A', .52, 3.1], ['#F3C98B', .27, 4.6]];
  const embers = Array.from({ length: 16 }, (_, i) => ({ x: (i * .618) % 1, s: .5 + (i * .37) % 1, p: (i * .29) % 1 }));
  function burn(ctx, x, w, H, t, lit, base) {
    const cx = x + w / 2, rx = w / 2;
    const gl = ctx.createLinearGradient(0, H, 0, H * .35); gl.addColorStop(0, `rgba(192,78,43,${.5 * lit})`); gl.addColorStop(1, 'rgba(192,78,43,0)');
    ctx.fillStyle = gl; ctx.fillRect(x, 0, w, H);
    const gap = Math.max(46, w / 15);
    layers.forEach(([col, size, ph], L) => {
      ctx.fillStyle = col; ctx.beginPath();
      const n = Math.ceil(w / gap) + 2;
      for (let i = -1; i < n; i++) {
        const bx = x + (i + (L % 2 ? .5 : 0)) * gap, u = Math.abs((bx - cx) / rx), side = .36 + .64 * Math.pow(Math.min(1, u), 2.2);
        const fl = .78 + .16 * Math.sin(t * 2.3 + i * 2.4 + ph) + .12 * Math.sin(t * 4.1 + i * 1.3 + ph * 2);
        const h = base * size * side * fl * (.82 + .3 * Math.sin(i * 5.1 + ph)) * lit, bw = gap * (.95 - L * .1), sway = Math.sin(t * 1.9 + i * 1.7 + ph) * gap * .24;
        const tx = bx + sway, ty = H - h;
        ctx.moveTo(bx - bw, H + 4);
        ctx.bezierCurveTo(bx - bw * 1.25, H - h * .34, bx - bw * .1 + sway * .4, H - h * .44, bx - bw * .12 + sway * .5, H - h * .68);
        ctx.quadraticCurveTo(bx - bw * .1 + sway * .6, H - h * .86, tx, ty);
        ctx.bezierCurveTo(tx + bw * .02, H - h * .8, bx + bw * .55, H - h * .66, bx + bw * .5, H - h * .5);
        ctx.bezierCurveTo(bx + bw * .85, H - h * .42, bx + bw * 1.15, H - h * .25, bx + bw, H + 4);
        ctx.closePath();
      }
      ctx.fill();
    });
    ctx.fillStyle = '#D98A4A';
    embers.forEach(e => { const q = (t * .12 * e.s + e.p) % 1, ex = x + e.x * w + Math.sin(t * e.s + e.p * 9) * 18, s = 2.6 * (1 - q) * lit; ctx.fillRect(ex, H - base * .25 - q * H * .6, s, s); });
  }
  // Pausable: the flames move for longer than five seconds, so visitors can stop them (WCAG 2.2.2)
  let paused = false; try { paused = localStorage.getItem('flames') === 'off'; } catch (e) {}
  let frozen = performance.now() + 9000;
  const whileSeen = (el, draw) => { let seen = false, last = 0; new IntersectionObserver(e => seen = e[0].isIntersecting).observe(el); const tick = ms => { if (seen && ms - last > 30) { last = ms; draw(paused ? frozen : ms); } requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
// The control is a link in the footer, so it stays off the artwork
  const hold = () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'hold'; const name = () => { b.textContent = paused ? w('Play animation', 'Reproducir animación') : w('Pause animation', 'Pausar animación'); }; name(); b.addEventListener('click', () => { paused = !paused; frozen = Math.max(performance.now(), 9000); try { localStorage.setItem('flames', paused ? 'off' : 'on'); } catch (e) {} name(); }); $('.fineprint nav').append(b); };

  // ---------- Home: the oven, bricks laid along an arch sized to the screen ----------
  if ($('.oven')) {
  const oven = $('.oven'), svg = $('.bricks'), cv = $('.fire'), ctx = cv.getContext('2d');
  let W = 0, H = 0, arch, first = true;
  function build() {
    const w = oven.clientWidth, h = oven.clientHeight;
    if (w === W && Math.abs(h - H) < 90) return;
    W = w; H = h;
    const T = Math.max(38, Math.min(92, w * .075)), m = w < 820 ? 10 : 28;
    const rx = w / 2 - m - T, ry = Math.min(rx, h * .56), cx = w / 2, sy = 6 + T * 1.1 + ry;
    arch = { x: cx - rx, rx, ry, cx, sy };
    const R = rng(7), quads = [], legs = [];
    const n = Math.max(1, Math.round((h - sy) / (T * .92))), bh = (h - sy) / n, g = T * .055;
    for (let i = n - 1; i >= 0; i--) {
      const y0 = sy + i * bh + g, y1 = sy + (i + 1) * bh - g;
      legs.push([[cx - rx - T, y0], [cx - rx, y0], [cx - rx, y1], [cx - rx - T, y1]], [[cx + rx, y0], [cx + rx + T, y0], [cx + rx + T, y1], [cx + rx, y1]]);
    }
    const at = (t, o) => { const c = Math.cos(t), s = Math.sin(t), nx = c * ry, ny = s * rx, l = Math.hypot(nx, ny); return [cx + rx * c + nx / l * o, sy - ry * s - ny / l * o]; };
    const N = 600, len = [0]; let p = at(0, T / 2);
    for (let i = 1; i <= N; i++) { const q = at(Math.PI * i / N, T / 2); len[i] = len[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; }
    let k = Math.round(len[N] / (T * 1.08)); if (k % 2 === 0) k++;
    const tAt = d => { let i = 0; while (i < N && len[i] < d) i++; return Math.PI * i / N; };
    const step = len[N] / k;
    for (let i = 0; i < k; i++) {
      const a = tAt(i * step + g), b = tAt((i + 1) * step - g), key = i === (k - 1) / 2, o = T * (key ? 1.09 : 1), mid = (a + b) / 2;
      quads[i] = [at(a, 0), at(a, o), at(mid, o), at(b, o), at(b, 0), at(mid, 0)];
    }
    const order = [...legs]; for (let i = 0; i < (k - 1) / 2; i++) order.push(quads[i], quads[k - 1 - i]); order.push(quads[(k - 1) / 2]);
    let out = `<path fill="#1F2A23" d="M${cx - rx} ${h}V${sy}A${rx} ${ry} 0 0 1 ${cx + rx} ${sy}V${h}Z"/>`;
    order.forEach((q, i) => {
      const j = q.map(([x, y]) => [x + (R() - .5) * T * .05, y + (R() - .5) * T * .05]);
      const mx = j.reduce((s, v) => s + v[0], 0) / j.length, my = j.reduce((s, v) => s + v[1], 0) / j.length;
      const r = T * .07, inn = j.map(([x, y]) => { const l = Math.hypot(mx - x, my - y); return [x + (mx - x) / l * r, y + (my - y) / l * r]; });
      let chips = '';
      for (let c = 0; c < 9; c++) { // worn specks, like the stamped logo
        const a = R() * 6.3, d = T * (.12 + R() * .3), x = mx + Math.cos(a) * d, y = my + Math.sin(a) * d, s = T * (.006 + R() * R() * .032);
        chips += `M${f(x)} ${f(y - s)}L${f(x + s * 1.3)} ${f(y)}L${f(x + s * .2)} ${f(y + s)}L${f(x - s)} ${f(y + s * .3)}Z`;
      }
      const delay = first ? (i >> 1) * 1100 / (order.length / 2) : 0;
      out += `<g class="${first ? 'brick' : ''}" style="transform-origin:${f(mx)}px ${f(my)}px;animation-delay:${delay | 0}ms"><path fill="#C04E2B" stroke="#C04E2B" stroke-width="${f(r * 1.6)}" stroke-linejoin="round" d="M${inn.map(v => f(v[0]) + ' ' + f(v[1])).join('L')}Z"/><path fill="#F2E8D6" d="${chips}"/></g>`;
    });
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = out; first = false;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (still) flames(4000);
  }

  function flames(ms) {
    const { x, rx, ry, cx, sy } = arch, up = still ? 1 : Math.min(1, Math.max(0, (ms - t0 - 900) / 1100)), lit = up * up * (3 - 2 * up);
    ctx.clearRect(0, 0, W, H);
    if (!lit) return;
    ctx.save(); ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x, sy); ctx.ellipse(cx, sy, rx, ry, 0, Math.PI, 0); ctx.lineTo(x + rx * 2, H); ctx.closePath(); ctx.clip();
    burn(ctx, x, rx * 2, H, ms / 1000, lit, Math.min(H * .46, 400)); ctx.restore();
  }
  const t0 = performance.now();
  build(); addEventListener('resize', build);
  if (!still) { whileSeen(oven, flames); hold(); }
  }

  // ---------- Pizza art: every pizza on the site is drawn from its topping list ----------
  const C = { pine: '#1F2A23', brick: '#C04E2B', flour: '#F2E8D6', crust: '#D2B48C', char: '#2B1F1A' };
  const blob = (R, r, n, j) => { const p = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = r * (1 - j / 2 + R() * j); return [Math.cos(a) * q, Math.sin(a) * q]; });
    let d = ''; p.forEach((v, i) => { const w = p[(i + 1) % n], mx = (v[0] + w[0]) / 2, my = (v[1] + w[1]) / 2; d += (i ? 'Q' + f(v[0]) + ' ' + f(v[1]) + ' ' : 'M') + f(mx) + ' ' + f(my); }); const v = p[0], w = p[1]; return d + `Q${f(v[0])} ${f(v[1])} ${f((v[0] + w[0]) / 2)} ${f((v[1] + w[1]) / 2)}Z`; };
  const P = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, ring = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"`;
  const tops = {
    pepperoni: R => P(blob(R, 21, 12, .08), '#8E3519') + P(blob(R, 18, 12, .08), C.brick) + [0, 1, 2, 3].map(() => `<circle cx="${f((R() - .5) * 22)}" cy="${f((R() - .5) * 22)}" r="${f(1.3 + R() * 1.6)}" fill="#8E3519"/>`).join(''),
    basil: () => P('M0-24C15-13 15 11 0 24C-15 11-15-13 0-24Z', '#3E5B45') + `<path d="M0-17V30M0-4L7-10M0-4L-7-10M0 8L7 2M0 8L-7 2" ${ring(C.flour, 1.6)}/>`,
    mozz: R => P(blob(R, 33, 9, .3), '#FBF5E9'),
    ricotta: R => P(blob(R, 17, 8, .35), '#FFFCF5') + P(blob(R, 7, 7, .3), '#E9DBC2'),
    mushroom: () => P('M-22 3C-22-26 22-26 22 3C22 10 8 9 7 5L8 21C8 26-8 26-8 21L-7 5C-8 9-22 10-22 3Z', '#B08E66') + P('M-17 2C-17-19 17-19 17 2C10 3 5 0 4 0L5 19C4 21-4 21-5 19L-4 0C-5 0-10 3-17 2Z', C.flour),
    sausage: R => P(blob(R, 14, 8, .4), '#5B3626') + `<circle cx="-3" cy="-3" r="2" fill="${C.crust}"/><circle cx="4" cy="4" r="1.6" fill="${C.crust}"/>`,
    pepper: () => `<path d="M-19 9C-22-15 -6-19 0-9C6-19 22-15 19 9" ${ring('#3E5B45', 7)}/>`,
    olive: () => `<circle r="8" ${ring(C.char, 6.500)}/>`,
    jalapeno: () => `<circle r="12" fill="#B9C49A"/><circle r="12" ${ring('#3E5B45', 5)}/><circle cx="-3" cy="-2" r="2" fill="${C.flour}"/><circle cx="4" cy="3" r="2" fill="${C.flour}"/>`,
    onion: () => `<path d="M-21 8A22 22 0 0 1 21 8" ${ring('#8A4A55', 5)}/><path d="M-13 12A14 14 0 0 1 13 12" ${ring('#FBF5E9', 4)}/>`,
    tomato: () => `<circle r="19" fill="#C8452B"/><circle r="14" fill="#E07A55"/>` + [0, 1, 2, 3, 4].map(i => `<ellipse cx="0" cy="-8" rx="3" ry="4.500" fill="#F3DDB0" transform="rotate(${i * 72})"/>`).join(''),
    pineapple: () => P('M-19 9A22 22 0 0 1 19 9L9 14A11 11 0 0 0-9 14Z', '#F2C14B') + `<path d="M-9-3L-5 5M0-7V3M9-3L5 5" ${ring('#C98F22', 2)}/>`,
    spinach: () => P('M0-20C17-16 15 4 4 10L3 24H-3L-4 10C-15 4-17-16 0-20Z', '#3E5B45') + `<path d="M0-13V18" ${ring('#8FA883', 2)}/>`,
    bacon: () => `<path d="M-22 2C-14-9-8 11 0 0S14-9 22 2" ${ring('#8E3519', 13)}/><path d="M-22 2C-14-9-8 11 0 0S14-9 22 2" ${ring('#E8B79A', 4)}/>`,
    corn: () => P('M0-7C7-7 7 4 0 8C-7 4-7-7 0-7Z', '#F2C14B'),
    cubes: () => P('M-13-9L8-13L13 7L-8 12Z', '#FBF5E9', 'stroke="#C9A877" stroke-width="3" stroke-linejoin="round"'),
    chicken: R => P(blob(R, 17, 7, .45), '#E8CFA4') + `<path d="M-8-4L6-8M-7 4L8 0" ${ring('#A8743F', 2.500)}/>`
  };
  const crustArt = () => { const R = rng(21); return P(blob(R, 203, 30, .035), '#A8743F') + P(blob(R, 198, 30, .035), C.crust) + Array.from({ length: 46 }, (_, i) => { const a = i / 46 * 6.283 + R() * .1, r = 184 + R() * 13; return `<g transform="translate(${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}) rotate(${f(a * 57.3 + 90)})"><path d="${blob(R, 3 + R() * 8, 7, .6)}" transform="scale(1.4 .6)" fill="${R() > .45 ? '#8A5A36' : C.char}"/></g>`; }).join(''); };
  const SAUCE = { red: C.brick, white: '#F6EBD2', bbq: '#6A2C1A' };
  const sauceArt = s => P(blob(rng(5), 172, 34, .04), SAUCE[s], 'class="sauce"');
  const cheeseArt = () => { const R = rng(9); return P(blob(R, 161, 26, .07), '#EBC98F') + [...Array(13)].map(() => { const a = R() * 6.283, r = Math.sqrt(R()) * 125; return P(blob(R, 16 + R() * 16, 9, .4), '#F3DDB0', `transform="translate(${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)})"`); }).join(''); };
  const topsArt = (str, drop) => {
    const mix = rng(str.length * 97 + 11), list = str.split(' ').filter(Boolean).flatMap(s => { const [k, n] = s.split(':'); return Array.from({ length: +n }, (_, i) => [k, (i + mix() * 1.6) / n]); }).sort((a, b) => a[1] - b[1]);
    const R = rng(list.length * 31 + 5), n = list.length, size = n > 46 ? Math.max(.66, Math.sqrt(46 / n)) : 1;
    return list.map(([k], i) => { const r = 138 * Math.sqrt((i + .5) / n), a = i * 2.39996; return `<g transform="translate(${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}) rotate(${f(R() * 360)}) scale(${size.toFixed(2)})"><g${drop ? ` class="tp" style="animation-delay:${Math.min(600, i * 14)}ms"` : ''}>${tops[k](R)}</g></g>`; }).join('');
  };
  const paint = (svg, sauce, str, drop) => {
    if (!$('.tops', svg)) svg.innerHTML = crustArt() + sauceArt(sauce) + cheeseArt() + '<g class="tops"></g>';
    $('.sauce', svg).setAttribute('fill', SAUCE[sauce]); $('.tops', svg).innerHTML = topsArt(str, drop);
  };

  // Pasta and wings, drawn in the same cut-paper style
  const plate = rim => `<circle r="202" fill="${rim}"/><circle r="186" fill="#FBF5E9"/><circle r="150" fill="none" stroke="${C.crust}" stroke-width="3"/>`;
  const DISH = {
    pasta: () => {
      const R = rng(12), arcs = Array.from({ length: 64 }, (_, i) => { const q = i / 64, r = 26 + R() * 92 * (1 - q * .35), cx = (R() - .5) * 56, cy = (R() - .5) * 56, a = R() * 6.28, b = a + 1.6 + R() * 2.4, p = t => f(cx + Math.cos(t) * r) + ' ' + f(cy + Math.sin(t) * r * .92); return `M${p(a)}A${f(r)} ${f(r * .92)} 0 ${b - a > 3.14 ? 1 : 0} 1 ${p(b)}`; });
      return plate(C.pine) + `<circle r="112" fill="#D9A95B"/>` + arcs.map(d => `<path d="${d}" ${ring('#C28A3C', 13)}/><path d="${d}" ${ring('#F0CF8E', 8.500)}/>`).join('') + P(blob(R, 74, 13, .3), C.brick) + P(blob(R, 46, 11, .4), '#D2633D', 'transform="translate(-10 -12)"')
        + [[-34, -22, 30], [32, -30, 28], [4, 30, 31]].map(([x, y, r]) => `<g transform="translate(${x} ${y})">${P(blob(R, r, 11, .14), '#5B3626')}${P(blob(R, r * .62, 9, .3), '#7A4A34', 'transform="translate(-5 -6)"')}</g>`).join('')
        + [[-70, 42, 40], [66, 34, -50], [10, -72, 100]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${tops.basil(R)}</g>`).join('') + Array.from({ length: 26 }, () => { const a = R() * 6.28, r = Math.sqrt(R()) * 92; return `<path d="M-5 0L5 2" transform="translate(${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}) rotate(${f(R() * 180)})" ${ring('#FFFCF5', 3.500)}/>`; }).join('');
    },
    wings: () => {
      const R = rng(4), drum = 'M-50 4C-54-26-22-38 4-28C22-21 30-12 50-9C56-19 68-14 65-4C72 2 64 14 55 9C34 10 26 20 8 28C-18 38-46 30-50 4Z', flat = 'M-48-8C-44-28-14-26 4-22C26-24 48-20 50-2C52 18 28 24 4 22C-18 28-52 20-48-8Z';
      const wing = (x, y, a, k) => `<g transform="translate(${x} ${y}) rotate(${a})">${k ? P(flat, '#8E3519') + P(flat, C.brick, 'transform="translate(-2 -4) scale(.93)"') : P('M40-12C56-24 76-16 70-3C78 6 64 18 52 10Z', '#EBD3A6') + P(drum, '#8E3519') + P('M40-12C56-24 76-16 70-3C78 6 64 18 52 10Z', '#F2E0BE') + P(drum, C.brick, 'transform="translate(-4 -3) scale(.9)"')}<path d="M-30-10C-16-19 0-18 12-13" ${ring('#E58A5C', 7)}/>${[0, 1, 2, 3].map(() => `<circle cx="${f((R() - .6) * 60)}" cy="${f((R() - .3) * 22)}" r="2.4" fill="#5E2310"/>`).join('')}</g>`;
      return plate(C.brick) + [[118, -62, 62], [132, -44, 58], [140, -20, 52]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-46" y="-8" width="92" height="16" rx="7" fill="#8FA86A"/><path d="M-38-2H38" ${ring('#C3D3A0', 3)}/></g>`).join('')
        + `<circle cx="70" cy="80" r="50" fill="${C.pine}"/><circle cx="70" cy="80" r="41" fill="#FFFCF5"/>` + Array.from({ length: 9 }, () => `<path d="M-3 0H3" transform="translate(${f(70 + (R() - .5) * 52)} ${f(80 + (R() - .5) * 52)}) rotate(${f(R() * 180)})" ${ring('#3E5B45', 3)}/>`).join('')
        + wing(-84, -66, -20, 0) + wing(22, -98, 14, 1) + wing(-106, 22, 78, 1) + wing(-12, -24, 152, 0) + wing(-48, 88, -38, 0) + wing(44, -30, 64, 1);
    }
  };
  $$('[data-dish]').forEach(s => { s.innerHTML = DISH[s.dataset.dish](); });

  // The admin page uses the same drawings
  window.crustic = { paint, icon: (svg, look) => { svg.innerHTML = tops[look](rng(3)); } };

  // ---------- Pop-up from the shop settings: on every arrival or refresh, not between our own pages ----------
  const pop = SHOP.popup, how = performance.getEntriesByType('navigation')[0]?.type, inside = document.referrer.startsWith(location.origin + '/');
  // Switching language counts as arriving, so the pop-up opens again in the new language
  let switched = false; try { switched = sessionStorage.getItem('pop') === '1'; sessionStorage.removeItem('pop'); } catch (e) {}
  const arrived = switched || how === 'reload' || (how !== 'back_forward' && !inside);
  // ---------- Language: remember the choice, and offer Spanish on the first visit ----------
  const pick = v => { try { localStorage.setItem('lang', v); if (v !== SHOP.lang) sessionStorage.setItem('pop', '1'); } catch (e) {} };
  let saved = null; try { saved = localStorage.getItem('lang'); } catch (e) {}
  $$('[data-lang]').forEach(a => a.addEventListener('click', () => pick(a.dataset.lang)));
  const spanishLink = () => { const a = document.createElement('a'); a.className = 'btn'; a.href = SHOP.other + location.hash; a.lang = 'es'; a.hreflang = 'es'; a.textContent = 'Ver en español'; a.addEventListener('click', () => pick('es')); return a; };
  if (!ES && SHOP.other && !saved && !(pop && arrived)) {
    const ask = document.createElement('aside'), q = document.createElement('p'), no = document.createElement('button');
    ask.className = 'langask'; ask.lang = 'es'; ask.setAttribute('aria-label', 'Idioma'); q.textContent = '¿Prefieres español?';
    no.type = 'button'; no.className = 'plain'; no.lang = 'en'; no.textContent = 'Stay in English'; no.addEventListener('click', () => { pick('en'); ask.remove(); });
    ask.append(q, spanishLink(), no); document.body.append(ask);
  }
  if (pop) {
    if (arrived) {
      const d = document.createElement('dialog'), h = document.createElement('h2'), p = document.createElement('p'), b = document.createElement('button'), wall = document.createElement('div');
      d.className = 'pop'; wall.className = 'wall'; h.id = 'pop-title'; h.textContent = pop.title; p.textContent = pop.text; b.type = 'button'; b.className = ES ? 'btn' : 'btn dark'; b.textContent = w('Look around', 'Echar un vistazo');
      const row = document.createElement('div'); row.className = 'pick'; row.append(...(ES || !SHOP.other ? [b] : [spanishLink(), b]));
      d.setAttribute('aria-labelledby', h.id); d.append(wall, h, ...(pop.text ? [p] : []), row); document.body.append(d);
      b.addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d) d.close(); });
      d.addEventListener('close', () => d.remove());
      d.showModal();
    }
  }

  // ---------- Phone navigation ----------
  const burger = $('.burger');
  const nav = open => { document.documentElement.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  if (burger) { burger.addEventListener('click', () => nav(burger.getAttribute('aria-expanded') !== 'true')); addEventListener('keydown', e => { if (e.key === 'Escape') nav(false); }); addEventListener('pagehide', () => nav(false)); matchMedia('(min-width: 901px)').addEventListener('change', () => nav(false)); }

  // ---------- Home: the pizza wheel ----------
  const spin = $('.spin');
  if (spin) {
    const wheel = $('.wheel'), items = $$('li', wheel), step = 45, say = $('.say'), tones = ['cream', 'brick', 'pine', 'crust']; let at = 0;
    items.forEach((li, i) => { li.style.setProperty('--a', i * step + 'deg'); paint($('svg', li), li.dataset.sauce, li.dataset.top); });
    const go = d => {
      at += d; const i = ((at % items.length) + items.length) % items.length, li = items[i];
      wheel.style.setProperty('--turn', -at * step + 'deg'); spin.dataset.tone = tones[i % 4];
      say.classList.remove('in'); void say.offsetWidth; say.classList.add('in');
      $('h2', say).textContent = li.dataset.name; $('p', say).textContent = li.dataset.desc;
    };
    $$('[data-dir]', spin).forEach(b => b.addEventListener('click', () => go(+b.dataset.dir)));
    spin.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    let x0 = null; wheel.addEventListener('pointerdown', e => { x0 = e.clientX; });
    addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); else if (Math.abs(e.clientX - innerWidth / 2) > innerWidth * .22) go(e.clientX > innerWidth / 2 ? 1 : -1); });
    addEventListener('pointercancel', () => x0 = null);
    paint($('.demo'), 'red', 'pepperoni:8 mushroom:7 olive:9 basil:5');
    $('.stack').innerHTML = [[150, crustArt()], [60, sauceArt('red')], [-30, cheeseArt()], [-120, topsArt('pepperoni:9 basil:6 olive:8')]].map(([y, a], i) => `<g class="ly" style="--i:${i}"><g transform="translate(0 ${y}) scale(1 .42)">${a}</g></g>`).join('');
  }

  // ---------- Menu ----------
  const pies = $$('.pie');
  if (pies.length) {
    const show = (li, drop) => paint($('.pizza'), li.dataset.sauce, li.dataset.top, drop);
    let now = 'pizzas';
    const pick = li => { if (li.classList.contains('on')) return; pies.forEach(p => { const on = p === li; p.classList.toggle('on', on); $('button', p).setAttribute('aria-pressed', on); }); if (now !== 'pizzas') $('.pizza').innerHTML = ''; now = 'pizzas'; show(li, true); };
    pies.forEach(li => li.addEventListener('click', () => pick(li)));
    show(pies[0], true);
    // The big drawing follows the section you're reading
    const big = $('.pizza'), other = $$('[data-art]');
    const follow = () => { const line = innerHeight * (innerWidth < 821 ? .62 : .5); let k = 'pizzas'; other.forEach(x => { if (x.getBoundingClientRect().top < line && DISH[x.dataset.art]) k = x.dataset.art; }); if (k === now) return; now = k; big.innerHTML = ''; if (k === 'pizzas') show($('.pie.on'), false); else big.innerHTML = DISH[k](); big.classList.remove('swap'); void big.getBoundingClientRect(); big.classList.add('swap'); };
    addEventListener('scroll', follow, { passive: true }); addEventListener('resize', follow); follow();
  }

  // ---------- Build a pizza ----------
  const form = $('.tools');
  if (form) {
    const boxes = $$('[name=t]', form), radios = $$('[name=s]', form), sum = $('.sum'), names = { red: 'tomato sauce', white: 'garlic oil', bbq: 'barbecue sauce' };
    $$('[data-icon]', form).forEach(s => s.innerHTML = `<g transform="scale(${s.dataset.icon === 'mozz' ? .7 : 1})">${tops[s.dataset.icon](rng(3))}</g>`);
    const state = () => ({ s: radios.find(r => r.checked).value, t: boxes.filter(b => b.checked) });
    const text = () => { const { s, t } = state(), l = t.map(b => b.dataset.label.toLowerCase()); if (ES) return 'Tu pizza: ' + [names[s], 'cheese', ...l].join(', '); // ingredients keep their English names
      return (l.length ? 'Pizza with ' + names[s] + ', cheese, ' + (l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0]) : 'Cheese pizza with ' + names[s]); };
    const draw = () => { const { s, t } = state(), k = t.length > 4 ? 4 / t.length : 1; paint($('.pizza'), s, t.map(b => b.dataset.look + ':' + Math.max(4, Math.round(b.dataset.n * k))).join(' '), true); sum.textContent = text(); history.replaceState(null, '', t.length || s !== 'red' ? '#' + [s, ...t.map(b => b.value)].join('+') : location.pathname); };
    const load = (s, list) => { radios.forEach(r => r.checked = r.value === s); boxes.forEach(b => b.checked = list.includes(b.value)); if (!radios.some(r => r.checked)) radios[0].checked = true; draw(); };
    form.addEventListener('change', draw); form.addEventListener('submit', e => e.preventDefault());
    $('[data-random]').addEventListener('click', () => { const n = 2 + Math.floor(Math.random() * 3); load(radios[Math.floor(Math.random() * 3)].value, boxes.map(b => [Math.random(), b.value]).sort((a, b) => a[0] - b[0]).slice(0, n).map(v => v[1])); });
    $('[data-clear]').addEventListener('click', () => load('red', []));
    const ticket = $('.ticket');
    $('[data-ticket]').addEventListener('click', () => {
      const { s, t } = state(), lines = [names[s], 'cheese', ...t.map(b => b.dataset.label)];
      $('.tpie').innerHTML = $('.pizza').innerHTML.replace(/class="tp"/g, ''); $('.lines', ticket).innerHTML = lines.map(l => `<li>${l[0].toUpperCase() + l.slice(1)}</li>`).join(''); ticket.showModal();
    });
    $('[data-close]').addEventListener('click', () => ticket.close());
    ticket.addEventListener('click', e => { if (e.target === ticket) ticket.close(); });
    const share = $('[data-share]');
    share.addEventListener('click', async () => {
      const msg = text() + w(', from Crustic Pizza', ', de Crustic Pizza'), url = location.href;
      try { if (navigator.share && matchMedia('(pointer: coarse)').matches) return void await navigator.share({ title: w('My Crustic pizza', 'Mi pizza Crustic'), text: msg, url }); await navigator.clipboard.writeText(msg + '\n' + url); share.textContent = w('Link copied', 'Enlace copiado'); }
      catch (e) { if (e.name !== 'AbortError') share.textContent = w('Copy the link from your address bar', 'Copia el enlace de la barra de direcciones'); }
      setTimeout(() => share.textContent = w('Send to a friend', 'Enviar a un amigo'), 2400);
    });
    const h = location.hash.slice(1).split('+'); load(names[h[0]] ? h[0] : 'red', h[0] ? h.slice(1) : ['pepperoni', 'basil']);
  }

  // ---------- Our pizza: layers drop into place as you scroll ----------
  const rise = $('.rise');
  if (rise) {
    const plate = $('.plate'), heat = $('.heat'), hx = heat.getContext('2d'), steps = $$('.rise li'), clamp = v => Math.min(1, Math.max(0, v));
    const art = [crustArt(), sauceArt('red'), cheeseArt(), topsArt('pepperoni:9 mushroom:6 olive:8 basil:6')];
    plate.innerHTML = [...Array(7)].map((_, i) => `<i style="transform:translateZ(${i * 3 - 21}px)"></i>`).join('') + art.map(a => `<svg viewBox="-210 -210 420 420">${a}</svg>`).join('');
    const lay = $$('svg', plate), base = $$('i', plate); let p = 0, hw = 0, hh = 0;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); hw = heat.clientWidth; hh = heat.clientHeight; heat.width = hw * d; heat.height = hh * d; hx.setTransform(d, 0, 0, d, 0, 0); };
    const move = () => {
      const r = rise.getBoundingClientRect(); p = still ? 4.5 : clamp(-r.top / (r.height - innerHeight)) * 5;
      const ease = v => 1 - Math.pow(1 - clamp(v), 3);
      lay.forEach((s, i) => { const k = i ? ease((p - i + .1) / .6) : 1; s.style.transform = `translateZ(${i * 5 + (1 - k) * 520}px)`; s.style.opacity = clamp(k * 1.6); });
      plate.style.transform = `rotateX(${56 - clamp(p - 4) * 22}deg) rotateZ(${-20 + p * 26}deg)`;
      steps.forEach((s, i) => { const on = Math.min(4, Math.floor(p)) === i; s.classList.toggle('on', on); });
    };
    const glow = ms => { hx.clearRect(0, 0, hw, hh); const k = clamp((p - 3.7) / .7); if (k > 0) burn(hx, 0, hw, hh, ms / 1000, k, hw < 900 ? hh * .3 : Math.min(hh * .5, 460)); };
    size(); move(); addEventListener('resize', () => { size(); move(); if (still) glow(4000); });
    if (still) glow(4000); else { addEventListener('scroll', move, { passive: true }); whileSeen(rise, glow); hold(); }
  }

  // ---------- Plaza map: walk the route when it comes into view ----------
  const plan = $('.plan');
  if (plan && !still) { plan.classList.add('wait'); const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { plan.classList.replace('wait', 'go'); io.disconnect(); } }, { threshold: .35 }); io.observe(plan); }
  const load = $('[data-map]');
  if (load) load.addEventListener('click', () => { const f = document.createElement('iframe'); f.title = w('Google map of Plaza Las Americas, 733 Pleasant Hill Rd, Lilburn', 'Mapa de Google de Plaza Las Americas, 733 Pleasant Hill Rd, Lilburn'); f.src = load.dataset.map; f.referrerPolicy = 'no-referrer-when-downgrade'; $('.gmap').replaceChildren(f); f.focus(); });
  const replay = $('[data-replay]');
  if (replay) { if (still) replay.hidden = true; replay.addEventListener('click', () => { plan.classList.remove('wait', 'go'); void plan.getBoundingClientRect(); plan.classList.add('go'); if (innerWidth < 900) plan.scrollIntoView({ behavior: 'smooth', block: 'center' }); }); }
})();
