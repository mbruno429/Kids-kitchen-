/* Kids Kitchen — all the pictures.
   Everything is inline SVG (or an emoji inside an SVG) so it scales with its box. */
(function () {
  'use strict';

  /* ---------- tiny helpers ---------- */
  const S = (inner, vb) => `<svg viewBox="${vb || '0 0 100 100'}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  const E = (ch, fs) => S(`<text x="50" y="50" dy=".36em" font-size="${fs || 82}" text-anchor="middle">${ch}</text>`);

  // lighten (f > 0) or darken (f < 0) a hex colour
  function sh(hex, f) {
    if (hex.length === 4) hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
    const n = parseInt(hex.slice(1), 16), t = f < 0 ? 0 : 255, p = Math.abs(f);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round((t - v) * p + v));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  function rng(seed) { let s = seed % 2147483647 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  // spread n little shapes evenly (sunflower pattern) inside a circle
  function spread(n, seed, R, fn) {
    const r = rng(seed); let o = '';
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + r() * 0.9, d = R * Math.sqrt((i + 0.6) / n);
      o += fn(50 + Math.cos(a) * d, 50 + Math.sin(a) * d, Math.round(r() * 360), i, r);
    }
    return o;
  }
  const at = (x, y, rot) => `transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})"`;
  const coin = (c, c2, rad) => (x, y, rot) =>
    `<g ${at(x, y, rot)}><circle r="${rad}" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="1.5"/><circle r="${rad * 0.55}" fill="${c2}"/></g>`;
  const stick = (c, w, h) => (x, y, rot) =>
    `<rect ${at(x, y, rot)} x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2.6}" fill="${c}" stroke="${sh(c, -0.24)}" stroke-width="1.3"/>`;
  const dice = (cs, s) => (x, y, rot, i) =>
    `<rect ${at(x, y, rot)} x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="${s / 4}" fill="${cs[i % cs.length]}" stroke="${sh(cs[i % cs.length], -0.22)}" stroke-width="1.2"/>`;
  const leaf = (cs, k) => (x, y, rot, i) =>
    `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${k || 1})" d="M-12 0 Q-9 -10 0 -8 Q8 -12 12 -2 Q11 8 1 8 Q-8 11 -12 0Z" fill="${cs[i % cs.length]}" stroke="${sh(cs[i % cs.length], -0.22)}" stroke-width="1.3"/>`;
  const elbow = (c) => (x, y, rot) =>
    `<g ${at(x, y, rot)} fill="none" stroke-linecap="round"><path d="M-7 4 A8 8 0 0 1 7 4" stroke="${sh(c, -0.25)}" stroke-width="8"/><path d="M-7 4 A8 8 0 0 1 7 4" stroke="${c}" stroke-width="5.4"/></g>`;
  const wedge = (x, y, rot) =>
    `<g ${at(x, y, rot)}><path d="M-13 5 Q0 -15 13 5 Q0 -1 -13 5Z" fill="#fff1c9" stroke="#e8d59a" stroke-width="1"/><path d="M-13 5 Q0 -15 13 5" fill="none" stroke="#e23d2e" stroke-width="3" stroke-linecap="round"/></g>`;
  const dot = (cs, rad) => (x, y, rot, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad}" fill="${cs[i % cs.length]}"/>`;

  /* ---------- containers you pour from ---------- */
  const label = (ch, x, y, s) =>
    `<circle cx="${x}" cy="${y}" r="${s * 0.62}" fill="#fff" opacity=".94"/><text x="${x}" y="${y}" dy=".36em" font-size="${s * 0.82}" text-anchor="middle">${ch}</text>`;
  function sack(c, ch) {
    const d = sh(c, -0.22);
    return S(`<path d="M24 32 Q15 62 22 90 Q50 98 78 90 Q85 62 76 32Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M26 33 Q20 15 34 20 Q42 7 50 18 Q58 7 66 20 Q80 15 74 33 Q50 41 26 33Z" fill="${sh(c, 0.3)}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M31 32 Q50 38 69 32" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round"/>${label(ch, 50, 64, 30)}`);
  }
  function jar(c, lid, ch) {
    return S(`<rect x="22" y="26" width="56" height="67" rx="13" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3"/>
      <rect x="26" y="9" width="48" height="19" rx="6" fill="${lid}" stroke="${sh(lid, -0.25)}" stroke-width="3"/>
      <rect x="28" y="36" width="7" height="38" rx="3.5" fill="#fff" opacity=".4"/>${label(ch, 53, 61, 27)}`);
  }
  function bottle(c, cap, ch) {
    return S(`<path d="M40 22 L40 33 Q25 42 25 57 L25 84 Q25 93 34 93 L66 93 Q75 93 75 84 L75 57 Q75 42 60 33 L60 22Z" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="37" y="7" width="26" height="17" rx="5" fill="${cap}" stroke="${sh(cap, -0.25)}" stroke-width="3"/>${label(ch, 50, 67, 25)}`);
  }
  function box(c, ch) {
    return S(`<rect x="20" y="14" width="60" height="78" rx="7" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3"/>
      <path d="M21 30 H79" stroke="${sh(c, -0.25)}" stroke-width="3"/><rect x="26" y="19" width="48" height="6" rx="3" fill="#fff" opacity=".45"/>${label(ch, 50, 62, 30)}`);
  }
  function shaker(c, cap, dots) {
    return S(`<rect x="28" y="34" width="44" height="58" rx="11" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3"/>
      <path d="M30 36 Q30 12 50 12 Q70 12 70 36Z" fill="${cap}" stroke="${sh(cap, -0.25)}" stroke-width="3" stroke-linejoin="round"/>
      <g fill="${sh(cap, -0.45)}"><circle cx="42" cy="24" r="2.4"/><circle cx="50" cy="20" r="2.4"/><circle cx="58" cy="24" r="2.4"/><circle cx="50" cy="29" r="2.4"/></g>
      ${spread(9, 5, 15, (x, y, r, i) => `<circle cx="${x}" cy="${y + 14}" r="2.6" fill="${dots[i % dots.length]}"/>`)}`);
  }
  const jug = S(`<path d="M24 20 H70 L66 88 Q65 93 60 93 H34 Q29 93 28 88Z" fill="#eaf7ff" stroke="#8fc5e8" stroke-width="3" stroke-linejoin="round"/>
      <path d="M27.5 40 H68.5 L66 86 Q65 90 61 90 H33 Q29 90 28 86Z" fill="#6cc3f5"/>
      <path d="M28 40 Q38 34 48 40 Q58 46 68 40" fill="none" stroke="#bfe6fb" stroke-width="3"/>
      <path d="M69 34 Q90 34 88 52 Q87 68 67 68" fill="none" stroke="#8fc5e8" stroke-width="6" stroke-linecap="round"/>
      <path d="M24 20 L14 14" stroke="#8fc5e8" stroke-width="4" stroke-linecap="round"/><rect x="33" y="48" width="6" height="30" rx="3" fill="#fff" opacity=".55"/>`);
  function pipingBag(c) {
    const d = sh(c, -0.22);
    return S(`<path d="M24 24 Q50 14 76 24 L59 78 H41Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 24 Q34 4 50 12 Q66 4 70 24 Q50 32 30 24Z" fill="${sh(c, 0.35)}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M34 34 L44 70" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>
      <path d="M41 78 H59 L54 95 H46Z" fill="#cfd6de" stroke="#8792a0" stroke-width="3" stroke-linejoin="round"/>`);
  }
  function bowlOf(c) {
    return S(`<ellipse cx="50" cy="44" rx="40" ry="13" fill="${c}" stroke="${sh(c, -0.18)}" stroke-width="2.5"/>
      <path d="M10 44 Q12 90 50 90 Q88 90 90 44 Q50 62 10 44Z" fill="#5cb8ff" stroke="#3a8fd6" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 62 Q28 80 44 84" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>
      <path d="M70 40 Q84 26 92 16" stroke="#c98a4b" stroke-width="7" stroke-linecap="round"/>`);
  }

  /* ---------- drawn food ---------- */
  function blob(c, extra) {
    return S(`<path d="M50 6 C71 3 93 21 94 46 C97 73 76 95 50 94 C24 96 4 75 6 48 C4 24 27 6 50 6Z" fill="${c}" stroke="${sh(c, -0.16)}" stroke-width="2.5"/>
      <path d="M24 36 Q33 18 54 17" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".45"/>${extra || ''}`);
  }
  const swirl = (c) => `<path d="M50 50 Q62 44 60 56 Q56 70 40 64 Q26 56 36 38 Q50 22 70 36 Q84 52 72 72" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  function pile(c, speck) {
    return S(`<path d="M50 14 C68 10 88 26 86 48 C90 70 70 88 50 86 C28 90 10 70 14 48 C10 28 30 12 50 14Z" fill="${c}" stroke="${sh(c, -0.14)}" stroke-width="2.5"/>
      <path d="M50 30 C60 28 70 38 68 50 C70 62 60 70 50 68 C38 70 30 62 32 50 C30 38 40 30 50 30Z" fill="${sh(c, 0.5)}" opacity=".8"/>
      ${speck ? spread(8, 3, 28, dot([speck], 2.2)) : ''}`);
  }
  function puddle(c, op) {
    return S(`<path d="M30 20 C48 8 76 14 86 34 C98 52 86 80 62 86 C40 94 14 82 10 58 C6 40 16 28 30 20Z" fill="${c}" opacity="${op}" stroke="${sh(c, -0.15)}" stroke-width="2"/>
      <path d="M28 36 Q38 24 54 24" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".55"/>`);
  }
  const fill = (c, op, extra) => S(`<circle cx="50" cy="50" r="50" fill="${c}" opacity="${op}"/>
      <path d="M22 34 Q32 28 42 34 M56 62 Q66 56 76 62 M30 70 Q38 65 46 70" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>${extra || ''}`);
  const specks = (cs, n) => S(spread(n || 16, 11, 34, dot(cs, 2.2)));

  const eggIn = (white, op) => S(`<path d="M34 16 C54 6 82 18 86 42 C92 64 76 88 52 88 C30 92 10 74 12 50 C10 34 20 22 34 16Z" fill="${white}" opacity="${op}" stroke="#e9e2d2" stroke-width="2"/>
      <circle cx="50" cy="52" r="19" fill="#ffb81f" stroke="#f09a0b" stroke-width="2.5"/><path d="M40 46 Q44 38 54 38" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>`);
  const disc = (c, c2, ring) => S(`<circle cx="50" cy="50" r="46" fill="${c}" stroke="${sh(c, -0.2)}" stroke-width="3"/>
      <circle cx="50" cy="50" r="${ring || 34}" fill="${c2}" opacity=".85"/><path d="M26 36 Q34 22 52 22" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".4"/>`);
  function meat(c, big, marks) {
    const d = sh(c, -0.25);
    return S(`<circle cx="50" cy="50" r="${big ? 45 : 40}" fill="${c}" stroke="${d}" stroke-width="3"/>
      ${spread(big ? 12 : 8, 9, big ? 34 : 28, dot([d, sh(c, 0.18)], 2.6))}
      ${marks ? `<g stroke="${sh(c, -0.5)}" stroke-width="4" stroke-linecap="round" opacity=".7"><path d="M24 36 L62 18"/><path d="M18 58 L78 28"/><path d="M26 76 L84 46"/><path d="M46 84 L82 66"/></g>` : ''}
      <path d="M26 38 Q32 24 48 20" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".3"/>`);
  }
  const nug = (c, sp) => S(`<path d="M30 22 C46 10 72 14 82 32 C92 48 84 76 64 82 C44 90 18 80 14 58 C10 42 18 30 30 22Z" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="3"/>
      ${spread(14, 21, 28, dot([sp, sh(c, 0.3)], 2.4))}`);
  const chunk = (c) => S(`<path d="M28 26 C44 12 74 18 82 38 C90 56 78 80 56 82 C36 86 16 74 16 54 C14 42 20 32 28 26Z" fill="${c}" stroke="${sh(c, -0.16)}" stroke-width="3"/>
      <path d="M30 42 Q40 28 58 28" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/>`);
  const sausageArt = (c, marks) => S(`<rect x="6" y="8" width="188" height="36" rx="18" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3"/>
      <path d="M26 18 H150" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>
      ${marks ? `<g stroke="${sh(c, -0.5)}" stroke-width="4" stroke-linecap="round" opacity=".65"><path d="M50 12 L40 40"/><path d="M84 12 L74 40"/><path d="M118 12 L108 40"/><path d="M152 12 L142 40"/></g>` : ''}`, '0 0 200 52');
  const breadTop = (c, crust, toast) => S(`<path d="M20 34 C8 24 16 8 32 12 C40 4 60 4 68 12 C84 8 92 24 80 34 L80 82 Q80 90 72 90 L28 90 Q20 90 20 82Z" fill="${c}" stroke="${crust}" stroke-width="5" stroke-linejoin="round"/>
      ${toast ? `<g stroke="${sh(c, -0.3)}" stroke-width="4" stroke-linecap="round" opacity=".55"><path d="M32 34 L60 22"/><path d="M30 52 L70 34"/><path d="M32 70 L70 52"/><path d="M48 80 L70 70"/></g>` : `<g fill="${sh(c, -0.08)}"><circle cx="38" cy="36" r="3"/><circle cx="60" cy="48" r="3"/><circle cx="42" cy="66" r="3"/><circle cx="62" cy="72" r="2.5"/></g>`}`);
  const waffleArt = (c, c2) => {
    let g = '';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g += `<rect x="${15 + i * 18.5}" y="${15 + j * 18.5}" width="14" height="14" rx="3" fill="${c2}"/>`;
    return S(`<rect x="7" y="7" width="86" height="86" rx="14" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3"/>${g}`);
  };
  const cookieArt = (c, r) => S(`<circle cx="50" cy="50" r="${r}" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="3"/>
      ${spread(7, 13, r * 0.68, (x, y, rot) => `<rect ${at(x, y, rot)} x="-4.5" y="-4" width="9" height="8" rx="3" fill="#5a341c"/>`)}
      <path d="M${50 - r * 0.5} ${50 - r * 0.3} Q${50 - r * 0.3} ${50 - r * 0.62} ${50 + r * 0.1} ${50 - r * 0.66}" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".35"/>`);
  const friesArt = (c) => S(spread(8, 4, 26, stick(c, 34, 8)));
  const crustArt = (c, edge) => S(`<circle cx="50" cy="50" r="47" fill="${edge}" stroke="${sh(edge, -0.2)}" stroke-width="2.5"/><circle cx="50" cy="50" r="39" fill="${c}"/>
      <path d="M22 36 Q30 20 50 16" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".4"/>`);
  const pieCrustArt = (c) => {
    let sc = '';
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; sc += `<circle cx="${(50 + Math.cos(a) * 43).toFixed(1)}" cy="${(50 + Math.sin(a) * 43).toFixed(1)}" r="8" fill="${c}" stroke="${sh(c, -0.2)}" stroke-width="2"/>`; }
    return S(`${sc}<circle cx="50" cy="50" r="42" fill="${c}"/><circle cx="50" cy="50" r="36" fill="${sh(c, 0.18)}"/>`);
  };
  const latticeArt = (c) => {
    const d = sh(c, -0.22); let o = '';
    [-27, -9, 9, 27].forEach(k => { const L = Math.sqrt(40 * 40 - k * k); o += `<line x1="${50 + k}" y1="${50 - L}" x2="${50 + k}" y2="${50 + L}"/>`; });
    [-27, -9, 9, 27].forEach(k => { const L = Math.sqrt(40 * 40 - k * k); o += `<line x1="${50 - L}" y1="${50 + k}" x2="${50 + L}" y2="${50 + k}"/>`; });
    return S(`<g transform="rotate(45 50 50)"><g stroke="${d}" stroke-width="11" stroke-linecap="round">${o}</g><g stroke="${c}" stroke-width="7.5" stroke-linecap="round">${o}</g></g>
      <circle cx="50" cy="50" r="43" fill="none" stroke="${d}" stroke-width="9"/><circle cx="50" cy="50" r="43" fill="none" stroke="${c}" stroke-width="6"/>`);
  };
  const nest = (c, n) => {
    const d = sh(c, -0.22); let a = '', b = '';
    for (let i = 0; i < (n || 8); i++) {
      const e = `<ellipse cx="50" cy="50" rx="${40 - (i % 3) * 7}" ry="${22 - (i % 2) * 6}" transform="rotate(${i * 23 + 8} 50 50) translate(${(i % 3) - 1} ${(i % 2) * 2})"/>`;
      a += e; b += e;
    }
    return S(`<circle cx="50" cy="50" r="38" fill="${c}" opacity=".9"/><g fill="none" stroke="${d}" stroke-width="6.5">${a}</g><g fill="none" stroke="${c}" stroke-width="4">${b}</g>`);
  };
  const rawSpaghetti = S(`<g stroke-linecap="round"><g stroke="#d9b655" stroke-width="5.5">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<line x1="${10 + i * 1.5}" y1="${30 + i * 6}" x2="${90 - i * 1.5}" y2="${26 + i * 6.4}"/>`).join('')}</g>
      <g stroke="#f6dc8a" stroke-width="3.4">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<line x1="${10 + i * 1.5}" y1="${30 + i * 6}" x2="${90 - i * 1.5}" y2="${26 + i * 6.4}"/>`).join('')}</g></g>`);
  const squiggle = (c) => S(`<path d="M12 26 Q24 4 36 26 T60 26 T84 26 T108 26 T132 26 T156 26 T180 26" fill="none" stroke="${sh(c, -0.2)}" stroke-width="12" stroke-linecap="round"/>
      <path d="M12 26 Q24 4 36 26 T60 26 T84 26 T108 26 T132 26 T156 26 T180 26" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`, '0 0 192 52');
  const drizzle = (c, op) => S(`<path d="M18 30 Q34 8 48 30 T78 34 Q90 46 76 56 T46 62 Q26 66 24 80 Q40 92 62 84 T84 72" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" opacity="${op || 0.9}"/>
      <circle cx="30" cy="46" r="7" fill="${c}" opacity="${op || 0.9}"/><circle cx="66" cy="46" r="6" fill="${c}" opacity="${op || 0.9}"/>`);
  const dollop = (c) => S(`<path d="M50 12 C70 14 88 30 86 52 C86 74 68 88 50 88 C30 88 12 74 14 52 C12 30 30 14 50 12Z" fill="${c}" stroke="${sh(c, -0.12)}" stroke-width="2.5"/>
      <path d="M50 50 Q60 44 58 54 Q54 66 42 60 Q30 52 40 38 Q52 26 66 38" fill="none" stroke="${sh(c, -0.14)}" stroke-width="3.5" stroke-linecap="round"/>`);

  /* side-view layers for stacking (wide and flat) */
  const L = (inner, h) => S(inner, `0 0 200 ${h}`);
  const pancakeSide = L(`<rect x="6" y="5" width="188" height="34" rx="17" fill="#e8b25a" stroke="#b87424" stroke-width="3"/><rect x="12" y="8" width="176" height="13" rx="6.5" fill="#c98432"/>`, 44);
  const bunBottom = L(`<path d="M12 6 H188 Q194 6 194 14 Q194 42 160 42 H40 Q6 42 6 14 Q6 6 12 6Z" fill="#e7a850" stroke="#b97425" stroke-width="3" stroke-linejoin="round"/><rect x="12" y="8" width="176" height="9" rx="4" fill="#f9dfa6"/>`, 46);
  const bunTop = L(`<path d="M8 80 Q8 8 100 8 Q192 8 192 80 Q192 86 186 86 H14 Q8 86 8 80Z" fill="#e7a850" stroke="#b97425" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 50 Q44 22 80 18" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".35"/>
      <g fill="#fff5d6" stroke="#d9b36a" stroke-width="1">${[[62, 30, 20], [100, 22, -10], [138, 32, 30], [80, 50, -30], [124, 52, 12], [160, 56, -20], [44, 58, 40]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="6" ry="3" transform="rotate(${p[2]} ${p[0]} ${p[1]})"/>`).join('')}</g>`, 90);
  const pattySide = L(`<rect x="6" y="4" width="188" height="34" rx="16" fill="#7b4a2d" stroke="#55301a" stroke-width="3"/><g fill="#5c3620">${[24, 52, 78, 110, 138, 166].map((x, i) => `<circle cx="${x}" cy="${16 + (i % 2) * 9}" r="3.4"/>`).join('')}</g><rect x="18" y="8" width="150" height="5" rx="2.5" fill="#fff" opacity=".18"/>`, 42);
  const cheeseSide = L(`<path d="M4 4 H196 V14 L176 14 L160 40 L146 14 L70 14 L52 34 L36 14 L4 14Z" fill="#ffc933" stroke="#e39f12" stroke-width="3" stroke-linejoin="round"/>`, 44);
  const lettuceSide = L(`<path d="M2 12 Q14 0 26 10 Q38 22 52 10 Q64 0 78 10 Q90 22 104 10 Q116 0 130 10 Q142 22 156 10 Q168 0 180 10 Q192 20 198 10 L196 26 Q184 36 170 28 Q158 20 146 28 Q132 36 120 28 Q108 20 94 28 Q82 36 68 28 Q56 20 42 28 Q30 36 16 28 Q6 22 2 26Z" fill="#6ccb4b" stroke="#3f9d2a" stroke-width="3" stroke-linejoin="round"/>`, 38);
  const tomatoSide = L(`${[8, 72, 136].map(x => `<rect x="${x}" y="4" width="58" height="20" rx="10" fill="#f0493a" stroke="#c22e22" stroke-width="3"/><rect x="${x + 9}" y="8" width="40" height="6" rx="3" fill="#ff8b7c"/>`).join('')}`, 28);
  const breadSide = L(`<rect x="6" y="4" width="188" height="32" rx="12" fill="#fff3d6" stroke="#c98a3c" stroke-width="5"/>`, 40);
  const wavy = (c) => L(`<path d="M6 8 Q20 0 34 8 T62 8 T90 8 T118 8 T146 8 T174 8 T194 8 L194 20 Q180 28 166 20 T138 20 T110 20 T82 20 T54 20 T26 20 T6 20Z" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="3" stroke-linejoin="round"/>`, 28);
  const bananaSide = L(`${[6, 44, 82, 120, 158].map(x => `<rect x="${x}" y="3" width="36" height="16" rx="8" fill="#fff0b0" stroke="#e3c552" stroke-width="2.5"/>`).join('')}`, 22);
  const butterPatSide = L(`<rect x="60" y="4" width="80" height="26" rx="6" fill="#ffe36b" stroke="#e3b81f" stroke-width="3"/><rect x="68" y="8" width="52" height="6" rx="3" fill="#fff6c2"/>`, 34);
  const syrupSide = L(`<path d="M14 10 Q100 -6 186 10 L186 26 Q186 44 174 44 Q164 44 164 30 L164 24 L140 24 L140 56 Q140 70 128 70 Q116 70 116 56 L116 24 L84 24 L84 40 Q84 52 73 52 Q62 52 62 40 L62 24 L36 24 L36 60 Q36 74 25 74 Q14 74 14 60Z" fill="#b5651d" stroke="#8a4510" stroke-width="3" stroke-linejoin="round" opacity=".93"/><path d="M40 12 Q100 2 150 12" stroke="#f0b06a" stroke-width="4" stroke-linecap="round" fill="none"/>`, 78);

  /* taco bits (side view) */
  const tacoShell = L(`<path d="M6 8 Q6 106 100 106 Q194 106 194 8Z" fill="#f6c453" stroke="#d1962a" stroke-width="4" stroke-linejoin="round"/>
      <g fill="#e0a437">${[[40, 30], [70, 62], [104, 36], [132, 74], [158, 34], [92, 88], [56, 84]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4"/>`).join('')}</g>
      <path d="M22 18 Q24 60 52 84" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".35"/>`, 112);
  const bumps = (c, hi) => L(`<path d="M8 70 Q4 ${40 - hi} 26 ${36 - hi} Q34 ${14 - hi} 54 ${26 - hi} Q68 ${6 - hi} 86 ${22 - hi} Q102 ${4 - hi} 120 ${22 - hi} Q138 ${8 - hi} 150 ${28 - hi} Q172 ${14 - hi} 178 ${38 - hi} Q198 ${40 - hi} 192 70Z" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3.5" stroke-linejoin="round"/>
      <g fill="${sh(c, -0.22)}">${[30, 58, 86, 114, 142, 168].map((x, i) => `<circle cx="${x}" cy="${40 + (i % 2) * 8}" r="3"/>`).join('')}</g>`, 70);
  const frill = L(`<path d="M4 70 Q-2 30 14 22 Q14 4 32 12 Q42 -4 56 10 Q70 -6 84 10 Q98 -6 112 10 Q126 -6 140 10 Q156 -4 166 12 Q186 4 186 22 Q202 30 196 70Z" fill="#6ccb4b" stroke="#3f9d2a" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M30 26 Q34 40 30 56 M70 22 Q74 38 70 56 M112 22 Q116 38 112 56 M154 26 Q158 40 154 56" stroke="#3f9d2a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`, 70);
  const tacoTomato = L(`${[[30, 16, 12], [66, 6, -14], [102, 14, 20], [136, 4, -8], [168, 16, 16]].map(p => `<rect x="${p[0] - 13}" y="${p[1]}" width="26" height="26" rx="7" fill="#f0493a" stroke="#c22e22" stroke-width="3" transform="rotate(${p[2]} ${p[0]} ${p[1] + 13})"/><rect x="${p[0] - 7}" y="${p[1] + 5}" width="12" height="5" rx="2.5" fill="#ff9a8c" transform="rotate(${p[2]} ${p[0]} ${p[1] + 13})"/>`).join('')}`, 70);
  const tacoCheese = L(`<g stroke-linecap="round">${[[20, 30, 44, 8], [38, 34, 60, 6], [58, 30, 84, 12], [80, 34, 100, 4], [100, 30, 124, 10], [120, 34, 144, 4], [140, 30, 164, 12], [160, 34, 182, 10], [50, 36, 30, 12], [92, 36, 70, 10], [134, 36, 112, 8], [174, 36, 152, 12]].map(p => `<line x1="${p[0]}" y1="${p[1]}" x2="${p[2]}" y2="${p[3]}" stroke="#e39f12" stroke-width="8"/><line x1="${p[0]}" y1="${p[1]}" x2="${p[2]}" y2="${p[3]}" stroke="#ffd24d" stroke-width="5"/>`).join('')}</g>`, 70);

  /* cupcake (side view) */
  const cupcakeBase = S(`<path d="M18 46 Q18 22 50 22 Q82 22 82 46Z" fill="#e2a95a" stroke="#b97a2f" stroke-width="3" stroke-linejoin="round"/>
      <path d="M14 44 H86 L76 94 Q75 98 70 98 H30 Q25 98 24 94Z" fill="#ff8fb3" stroke="#e0527f" stroke-width="3" stroke-linejoin="round"/>
      <g stroke="#e0527f" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M28 50 L34 94"/><path d="M42 50 L44 94"/><path d="M58 50 L56 94"/><path d="M72 50 L66 94"/></g>`);
  const frosting = (c) => S(`<g fill="${c}" stroke="${sh(c, -0.2)}" stroke-width="3" stroke-linejoin="round">
      <path d="M6 62 Q4 44 26 42 H74 Q96 44 94 62 Q94 76 76 76 H24 Q6 76 6 62Z"/>
      <path d="M18 42 Q16 26 36 24 H64 Q84 26 82 42 Q82 52 66 52 H34 Q18 52 18 42Z"/>
      <path d="M32 26 Q32 10 50 4 Q68 10 68 26 Q68 34 56 34 H44 Q32 34 32 26Z"/></g>
      <path d="M18 56 Q24 48 36 48 M30 34 Q36 28 44 28" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/>`, '0 0 100 80');
  const sprinkleBits = S(spread(10, 17, 30, (x, y, rot, i) => `<rect ${at(x, y, rot)} x="-7" y="-2.4" width="14" height="4.8" rx="2.4" fill="${['#ff5a4e', '#ffc93c', '#3dccb0', '#5cb8ff', '#9b6bff', '#fff'][i % 6]}" stroke="#0002" stroke-width=".8"/>`));

  /* misc */
  const hotdogBun = S(`<rect x="6" y="6" width="188" height="78" rx="38" fill="#e7a850" stroke="#b97425" stroke-width="3"/>
      <rect x="20" y="30" width="160" height="30" rx="15" fill="#f9dfa6"/><path d="M30 22 Q90 10 150 18" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".35"/>`, '0 0 200 90');
  const cheeseSq = S(`<rect x="12" y="12" width="76" height="76" rx="9" fill="#ffc933" stroke="#e39f12" stroke-width="3" transform="rotate(8 50 50)"/>
      <g fill="#f2ad18" transform="rotate(8 50 50)"><circle cx="34" cy="36" r="6"/><circle cx="62" cy="58" r="8"/><circle cx="38" cy="68" r="4"/><circle cx="66" cy="30" r="4"/></g>`);
  const grilledCheese = S(`<g stroke-linejoin="round">
      <path d="M12 16 L80 12 L14 84Z" fill="#ffc933" stroke="#e39f12" stroke-width="3" transform="translate(3 4)"/>
      <path d="M10 14 L78 10 L12 82Z" fill="#e2a850" stroke="#a8641f" stroke-width="4"/>
      <path d="M90 22 L88 90 L22 92Z" fill="#ffc933" stroke="#e39f12" stroke-width="3" transform="translate(-3 -3)"/>
      <path d="M92 24 L90 92 L24 94Z" fill="#e2a850" stroke="#a8641f" stroke-width="4"/></g>
      <g stroke="#b5762b" stroke-width="3.5" stroke-linecap="round" opacity=".6"><path d="M22 26 L50 22"/><path d="M22 42 L40 38"/><path d="M78 50 L80 78"/><path d="M62 70 L64 84"/></g>
      <path d="M30 72 Q36 82 32 90" stroke="#ffc933" stroke-width="7" stroke-linecap="round" fill="none"/>`);
  const potatoOpen = S(`<ellipse cx="50" cy="52" rx="46" ry="33" fill="#b9814a" stroke="#8a5a2b" stroke-width="3"/>
      <g fill="#8a5a2b" opacity=".6"><circle cx="18" cy="48" r="2"/><circle cx="84" cy="58" r="2"/><circle cx="26" cy="70" r="2"/><circle cx="76" cy="34" r="2"/></g>
      <path d="M16 52 Q30 30 50 36 Q72 28 86 50 Q72 74 50 68 Q28 76 16 52Z" fill="#fff0c4" stroke="#e6cf8e" stroke-width="2.5"/>
      <path d="M30 50 Q40 42 50 48 Q60 54 72 46" stroke="#f4dc9a" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  const dip = S(`<circle cx="50" cy="50" r="42" fill="#fff" stroke="#d9d2c5" stroke-width="3"/><circle cx="50" cy="50" r="32" fill="#e23d2e" stroke="#b92a1d" stroke-width="2.5"/>
      <path d="M32 44 Q38 32 52 32" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/>`);
  const pepperoni = S(`<circle cx="50" cy="50" r="44" fill="#d1402f" stroke="#a02a1d" stroke-width="5"/><g fill="#a82f22"><circle cx="36" cy="36" r="7"/><circle cx="64" cy="44" r="6"/><circle cx="44" cy="66" r="7"/><circle cx="68" cy="68" r="4.5"/></g>`);
  const pepperRing = S(`<path d="M50 10 C64 8 70 16 78 20 C90 28 92 42 88 52 C92 66 82 80 70 84 C60 92 42 92 32 84 C18 80 8 66 12 52 C8 40 12 26 24 20 C32 14 38 10 50 10Z" fill="none" stroke="#2f9e3f" stroke-width="13"/>
      <path d="M50 10 C64 8 70 16 78 20 C90 28 92 42 88 52 C92 66 82 80 70 84 C60 92 42 92 32 84 C18 80 8 66 12 52 C8 40 12 26 24 20 C32 14 38 10 50 10Z" fill="none" stroke="#58c463" stroke-width="7"/>`);
  const cheeseMelt = S(`<path d="M50 6 C66 2 80 14 88 26 C98 38 96 56 92 66 C88 82 74 92 60 94 C46 98 28 94 18 84 C6 74 2 58 6 44 C8 28 20 14 32 10 C38 6 44 6 50 6Z" fill="#ffd24d" stroke="#f0b21c" stroke-width="2.5" opacity=".96"/>
      <g fill="#f3a922" opacity=".75"><ellipse cx="30" cy="34" rx="7" ry="5"/><ellipse cx="66" cy="28" rx="6" ry="4"/><ellipse cx="72" cy="64" rx="8" ry="5"/><ellipse cx="38" cy="72" rx="6" ry="4"/><ellipse cx="52" cy="50" rx="5" ry="4"/></g>`);
  const cheeseShred = (n, R) => S(spread(n, 23, R, stick('#ffd24d', 20, 4.6)));
  const salad = S(`${spread(12, 31, 36, leaf(['#6ccb4b', '#8ed95f', '#4fb53a', '#a6e07a'], 1.7))}
      ${spread(5, 41, 30, coin('#7fcf6a', '#e9f7cf', 8))}${spread(5, 47, 28, coin('#ff9a3c', '#ffb866', 6.5))}${spread(6, 53, 32, dice(['#f0493a', '#ff6b5b'], 9))}`);
  const spatula = S(`<path d="M52 56 L84 88" stroke="#c98a4b" stroke-width="10" stroke-linecap="round"/><path d="M52 56 L84 88" stroke="#e0a868" stroke-width="5" stroke-linecap="round"/>
      <path d="M12 26 L34 8 Q38 5 42 9 L64 38 Q66 42 62 45 L46 58 Q42 61 38 57 L12 32 Q9 29 12 26Z" fill="#6b7280" stroke="#3f4650" stroke-width="3" stroke-linejoin="round"/>
      <g stroke="#3f4650" stroke-width="3.5" stroke-linecap="round"><path d="M28 24 L44 44"/><path d="M36 18 L52 38"/></g>`);
  const spoon = S(`<path d="M44 52 L86 90" stroke="#b97d3f" stroke-width="11" stroke-linecap="round"/><path d="M44 52 L86 90" stroke="#e0a868" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="30" cy="32" rx="19" ry="25" transform="rotate(-42 30 32)" fill="#e0a868" stroke="#b97d3f" stroke-width="3.5"/>
      <ellipse cx="29" cy="31" rx="10" ry="15" transform="rotate(-42 29 31)" fill="#c98f4f" opacity=".7"/>`);
  const pin = S(`<g transform="rotate(-38 50 50)"><rect x="-2" y="43" width="104" height="14" rx="7" fill="#b97d3f"/><rect x="18" y="33" width="64" height="34" rx="14" fill="#e9bd80" stroke="#b97d3f" stroke-width="3.5"/><rect x="26" y="38" width="42" height="6" rx="3" fill="#fff" opacity=".4"/></g>`);
  const doughBall = S(`<circle cx="50" cy="52" r="40" fill="#f6e6c0" stroke="#dcc48e" stroke-width="3"/><path d="M26 42 Q32 24 52 22" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/>
      <path d="M40 60 Q52 68 64 58" stroke="#dcc48e" stroke-width="3" fill="none" stroke-linecap="round"/>`);

  /* ---------- the chef ---------- */
  const chef = S(`<g stroke="#e6ddd0" stroke-width="2" fill="#fff"><circle cx="33" cy="22" r="13"/><circle cx="67" cy="22" r="13"/><circle cx="50" cy="15" r="15"/><rect x="29" y="24" width="42" height="15" rx="4"/></g>
      <rect x="31" y="20" width="38" height="12" fill="#fff"/>
      <circle cx="22" cy="48" r="10" fill="#b9763f"/><circle cx="78" cy="48" r="10" fill="#b9763f"/><circle cx="22" cy="48" r="5" fill="#f0c49a"/><circle cx="78" cy="48" r="5" fill="#f0c49a"/>
      <circle cx="50" cy="64" r="31" fill="#c98749"/>
      <ellipse cx="50" cy="74" rx="15" ry="12" fill="#f6dfc2"/>
      <ellipse cx="50" cy="67" rx="5.5" ry="4" fill="#4a3526"/>
      <path class="chef-mouth" d="M42 75 Q50 84 58 75" stroke="#4a3526" stroke-width="3" fill="#ff8f8f" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="37" cy="58" r="4" fill="#2d1f16"/><circle cx="63" cy="58" r="4" fill="#2d1f16"/><circle cx="38.4" cy="56.6" r="1.4" fill="#fff"/><circle cx="64.4" cy="56.6" r="1.4" fill="#fff"/>
      <circle cx="28" cy="70" r="5.5" fill="#ff8f8f" opacity=".6"/><circle cx="72" cy="70" r="5.5" fill="#ff8f8f" opacity=".6"/>`);

  /* ---------- the visual registry ----------
     n    spoken name          h   picture (cooked / normal look)
     r    raw-look picture     ar  height / width (default 1)
     sink how far a stacked layer sinks into the one below (0..1)
     s    the sound it makes when it lands (pour, poof, shake, crack, squirt, splat, thud)
     d    how it lands when dropped: {as, at, w, raw}               */
  const V = {
    // pantry
    flour: { s: 'poof', n: 'flour', h: sack('#f4ead7', '🌾'), d: { as: 'flourPile' } },
    sugar: { s: 'poof', n: 'sugar', h: sack('#ffd9e6', '🍬'), d: { as: 'sugarPile' } },
    crumbs: { s: 'poof', n: 'bread crumbs', h: box('#f0a04b', '🍞'), d: { as: 'crumbPile' } },
    macBox: { s: 'shake', n: 'macaroni', h: box('#3b82f6', '🧀'), d: { as: 'mac', raw: true } },
    spaghettiBox: { s: 'shake', n: 'spaghetti', h: box('#2f9e6f', '🍝'), d: { as: 'spaghettiRaw' } },
    noodleBox: { s: 'shake', n: 'noodles', h: box('#f6b93b', '🍜'), d: { as: 'noodles', raw: true } },
    water: { s: 'pour', n: 'water', h: jug, d: { as: 'waterFill', at: 'fill' } },
    oil: { s: 'pour', n: 'oil', h: bottle('#e8d44d', '#4c9a2a', '🫒'), d: { as: 'oilPuddle' } },
    ketchup: { s: 'squirt', n: 'ketchup', h: bottle('#e23d2e', '#fff', '🍅'), d: { as: 'squiggleRed' } },
    mustard: { s: 'squirt', n: 'mustard', h: bottle('#ffc93c', '#e39f12', '🌭'), d: { as: 'squiggleYellow' } },
    syrup: { s: 'pour', n: 'syrup', h: bottle('#b5651d', '#e23d2e', '🍁'), d: { as: 'syrupSide' } },
    dressing: { s: 'pour', n: 'dressing', h: bottle('#f5efd6', '#3dccb0', '🥗'), d: { as: 'dressingDrizzle', at: 'center', w: 70 } },
    sauce: { s: 'pour', n: 'tomato sauce', h: jar('#e23d2e', '#ffc93c', '🍅'), d: { as: 'sauceDisc' } },
    pb: { s: 'splat', n: 'peanut butter', h: jar('#c68a4a', '#e23d2e', '🥜'), d: { as: 'pbSide' } },
    jelly: { s: 'splat', n: 'jelly', h: jar('#8e44ad', '#ffffff', '🍇'), d: { as: 'jellySide' } },
    sourCream: { s: 'splat', n: 'sour cream', h: jar('#f7f7f2', '#5cb8ff', '🥛'), d: { as: 'dollop' } },
    cinnamon: { s: 'shake', n: 'cinnamon', h: shaker('#f3e1c7', '#b5651d', ['#8a4510', '#b5651d']), d: { as: 'specksBrown', at: 'center', w: 80 } },
    spice: { s: 'shake', n: 'taco spice', h: shaker('#ffe1c2', '#e2572e', ['#e2572e', '#c2410c', '#f59e0b']), d: { as: 'specksRed', at: 'center', w: 80 } },
    sprinkles: { s: 'shake', n: 'sprinkles', h: shaker('#fff', '#ff7eb6', ['#ff5a4e', '#ffc93c', '#3dccb0', '#5cb8ff', '#9b6bff']), d: { as: 'sprinkleBits' } },
    frostPink: { s: 'squirt', n: 'pink frosting', h: pipingBag('#ff8fb3'), d: { as: 'frostingPink' } },
    frostBlue: { s: 'squirt', n: 'blue frosting', h: pipingBag('#7cc7ff'), d: { as: 'frostingBlue' } },
    batterBowl: { s: 'pour', n: 'batter', h: bowlOf('#f6dc9a') },

    // fresh things (emoji)
    egg: { s: 'crack', n: 'egg', h: E('🥚'), d: { as: 'eggIn', raw: true } },
    milk: { s: 'pour', n: 'milk', h: E('🥛'), d: { as: 'milkPuddle' } },
    butter: { s: 'splat', n: 'butter', h: E('🧈') },
    cheese: { s: 'splat', n: 'cheese', h: E('🧀') },
    salt: { s: 'shake', n: 'salt', h: E('🧂'), d: { as: 'specksWhite', at: 'center', w: 80 } },
    bacon: { n: 'bacon', h: E('🥓') },
    toast: { s: 'thud', n: 'toast', h: E('🍞') },
    lettuce: { n: 'lettuce', h: E('🥬') },
    tomato: { n: 'tomato', h: E('🍅') },
    potato: { s: 'thud', n: 'potato', h: E('🥔') },
    carrot: { n: 'carrot', h: E('🥕') },
    onion: { n: 'onion', h: E('🧅') },
    cucumber: { n: 'cucumber', h: E('🥒') },
    corn: { s: 'thud', n: 'corn', h: E('🌽') },
    apple: { s: 'thud', n: 'apple', h: E('🍎') },
    banana: { n: 'banana', h: E('🍌') },
    strawberry: { n: 'strawberry', h: E('🍓') },
    blueberry: { n: 'blueberries', h: E('🫐') },
    cherry: { n: 'cherry', h: E('🍒') },
    chocolate: { s: 'shake', n: 'chocolate chips', h: E('🍫'), d: { as: 'chips' } },
    beef: { s: 'thud', n: 'beef', h: E('🥩'), d: { as: 'groundBeef', raw: true } },
    pepper: { n: 'green pepper', h: E('🫑'), d: { as: 'pepperRing' } },

    // tools
    spoon: { n: 'spoon', h: spoon },
    knife: { n: 'knife', h: E('🔪') },
    pin: { n: 'rolling pin', h: pin },
    spatula: { n: 'spatula', h: spatula },
    fire: { n: 'heat', h: E('🔥') },

    // what things look like in the bowl, pot or pan
    flourPile: { h: pile('#fbf6ea') },
    sugarPile: { h: pile('#ffffff', '#cfe9ff') },
    crumbPile: { h: pile('#e8b770', '#b97d3f') },
    milkPuddle: { h: puddle('#ffffff', 0.95) },
    oilPuddle: { h: puddle('#f2e15a', 0.6) },
    butterMelt: { h: puddle('#ffe36b', 0.9) },
    chips: { h: S(spread(9, 19, 28, (x, y, rot) => `<rect ${at(x, y, rot)} x="-6" y="-5.5" width="12" height="11" rx="4" fill="#5a341c" stroke="#3b2010" stroke-width="1.2"/>`)) },
    waterFill: { h: fill('#8fd0f7', 0.8) },
    broth: { h: fill('#f4c95a', 0.88) },
    sauceFill: { h: fill('#dd4a30', 0.96, spread(6, 5, 34, dot(['#c2371f', '#f06a4f'], 4))) },
    specksWhite: { h: specks(['#ffffff', '#f1f5f9']) },
    specksBrown: { h: specks(['#8a4510', '#b5651d'], 22) },
    specksRed: { h: specks(['#e2572e', '#c2410c', '#f59e0b'], 22) },
    eggIn: { h: eggIn('#ffffff', 1), r: eggIn('#fffbe8', 0.62) },
    batter: { n: 'batter', h: blob('#f6dc9a', swirl('#e0bf6e')) },
    cookieDough: { h: blob('#dcb37a', swirl('#c2955a') + spread(9, 29, 30, dot(['#5a341c'], 4))) },
    macCheese: { h: blob('#f9b02e', spread(14, 37, 34, elbow('#ffd76a'))) },
    mac: { h: S(spread(10, 43, 30, elbow('#f9c645'))), r: S(spread(10, 43, 30, elbow('#f5e6b5'))) },
    spaghettiRaw: { h: rawSpaghetti },
    noodleNest: { n: 'spaghetti', h: nest('#f6dc8a') },
    noodles: { h: nest('#f6dc8a', 5) },
    dressingDrizzle: { h: drizzle('#fbf6dd') },
    salad: { h: salad },

    // chopped things
    carrotCoins: { n: 'carrots', h: S(spread(7, 3, 28, coin('#ff9a3c', '#ffb866', 10))) },
    cucumberSlices: { n: 'cucumber', h: S(spread(6, 5, 27, coin('#58b84a', '#dff5c2', 11))) },
    tomatoBits: { n: 'tomato', h: S(spread(8, 7, 28, dice(['#f0493a', '#ff6b5b'], 13))) },
    lettuceBits: { n: 'lettuce', h: S(spread(8, 9, 28, leaf(['#6ccb4b', '#8ed95f', '#4fb53a'], 1.25))) },
    onionBits: { n: 'onion', h: S(spread(8, 13, 28, (x, y, rot) => `<path ${at(x, y, rot)} d="M-9 4 A10 10 0 0 1 9 4" fill="none" stroke="#b983c9" stroke-width="6" stroke-linecap="round"/><path ${at(x, y, rot)} d="M-9 4 A10 10 0 0 1 9 4" fill="none" stroke="#f6eafa" stroke-width="3.2" stroke-linecap="round"/>`)) },
    appleSlices: { n: 'apple slices', h: S(spread(6, 15, 27, wedge)) },
    bananaCoins: { n: 'banana', h: S(spread(6, 17, 27, coin('#fff0b0', '#f7e08a', 11))), d: { as: 'bananaSide' } },
    baconBits: { h: S(spread(9, 25, 28, dice(['#b5472f', '#d9694a', '#8f2f1c'], 9))) },
    cheeseShreds: { h: cheeseShred(12, 28) },
    parm: { h: S(spread(18, 27, 32, stick('#fffbe6', 9, 3.4))) },

    // things that cook (raw look -> cooked look)
    pancake: { s: 'thud', n: 'pancake', h: disc('#dd9a44', '#e9b464'), r: disc('#f8e7b6', '#fbf0cf'), d: { as: 'pancakeSide' } },
    waffle: { s: 'thud', n: 'waffle', h: waffleArt('#e5a544', '#c98328'), r: waffleArt('#f8e7b6', '#eed9a0') },
    patty: { s: 'thud', n: 'burger', h: meat('#7b4a2d', true, true), r: meat('#e2857c', true), d: { as: 'pattySide' } },
    meatball: { s: 'thud', n: 'meatball', h: meat('#80492a', false), r: meat('#e2857c', false) },
    groundBeef: { n: 'beef', h: S(spread(11, 33, 30, (x, y, rot, i) => `<circle cx="${x}" cy="${y}" r="${8 + (i % 3)}" fill="#7b4a2d" stroke="#55301a" stroke-width="2"/>`)), r: S(spread(11, 33, 30, (x, y, rot, i) => `<circle cx="${x}" cy="${y}" r="${8 + (i % 3)}" fill="#e2857c" stroke="#c9645b" stroke-width="2"/>`)), d: { as: 'tacoBeef' } },
    sausage: { s: 'thud', n: 'hot dog', h: sausageArt('#b5482f', true), r: sausageArt('#f29a8e'), ar: 0.26 },
    chickenRaw: { s: 'thud', n: 'chicken', h: chunk('#f3dcae'), r: chunk('#f7b9b0') },
    nugget: { n: 'nugget', h: nug('#dc9a3c', '#b87424'), r: nug('#f3e2ba', '#e3c88f') },
    fries: { n: 'fries', h: friesArt('#f5b82e'), r: friesArt('#f8ecb4') },
    cookie: { n: 'cookie', h: cookieArt('#cf8f4e', 45), r: cookieArt('#e3c08c', 30) },
    cupcakeTop: { n: 'cupcake', h: disc('#e2a95a', '#eebf78', 30), r: disc('#f8e7b6', '#fbf0cf', 30) },
    slice: { s: 'thud', n: 'bread', h: breadTop('#e2a850', '#a8641f', true), r: breadTop('#fff6e0', '#d9a45b'), d: { as: 'breadSide' } },
    crust: { n: 'pizza dough', h: crustArt('#f0cf8c', '#dc9f4c'), r: crustArt('#f8ecd0', '#f1dfb6') },
    pizzaCheese: { h: cheeseMelt, r: cheeseShred(26, 38) },
    pieCrust: { h: pieCrustArt('#e3ae5e'), r: pieCrustArt('#f6e6c0') },
    lattice: { n: 'pie top', h: latticeArt('#e0a44e'), r: latticeArt('#f6e6c0') },
    doughBall: { s: 'thud', n: 'dough', h: doughBall },
    potatoOpen: { s: 'thud', n: 'baked potato', h: potatoOpen },
    grilledCheese: { n: 'grilled cheese', h: grilledCheese },

    // toppings and layers
    sauceDisc: { h: S(`<path d="M50 5 C72 3 95 22 94 48 C96 74 74 96 50 95 C26 96 4 76 6 50 C4 24 28 5 50 5Z" fill="#dd4a30" stroke="#b9341f" stroke-width="2"/><path d="M26 38 Q34 22 52 20" stroke="#ff9a85" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>`) },
    cheeseSq: { h: cheeseSq },
    pepperoni: { n: 'pepperoni', h: pepperoni },
    pepperRing: { h: pepperRing },
    hotdogBun: { s: 'thud', n: 'bun', h: hotdogBun, ar: 0.45 },
    squiggleRed: { h: squiggle('#e23d2e'), ar: 0.27 },
    squiggleYellow: { h: squiggle('#ffc93c'), ar: 0.27 },
    syrupPool: { h: drizzle('#b5651d', 0.9) },
    dollop: { h: dollop('#fbfbf6') },
    dip: { n: 'ketchup', h: dip },
    butterPat: { s: 'splat', n: 'butter', h: E('🧈'), d: { as: 'butterPatSide' } },

    // side-view stack layers
    pancakeSide: { h: pancakeSide, ar: 0.22, sink: 0.22 },
    butterPatSide: { h: butterPatSide, ar: 0.17, sink: 0.1 },
    syrupSide: { h: syrupSide, ar: 0.39, sink: 0.82 },
    bunBottom: { s: 'thud', n: 'bun', h: bunBottom, ar: 0.23, sink: 0.06 },
    bunTop: { s: 'thud', n: 'bun', h: bunTop, ar: 0.45, sink: 0.08 },
    pattySide: { h: pattySide, ar: 0.21, sink: 0.12 },
    cheeseSide: { h: cheeseSide, ar: 0.22, sink: 0.66 },
    lettuceSide: { h: lettuceSide, ar: 0.19, sink: 0.4 },
    tomatoSide: { h: tomatoSide, ar: 0.14, sink: 0.14 },
    breadSide: { h: breadSide, ar: 0.2, sink: 0.08 },
    pbSide: { h: wavy('#c68a4a'), ar: 0.14, sink: 0.3 },
    jellySide: { h: wavy('#8e44ad'), ar: 0.14, sink: 0.3 },
    bananaSide: { h: bananaSide, ar: 0.11, sink: 0.2 },

    // taco + cupcake parts
    tacoShell: { s: 'thud', n: 'taco shell', h: tacoShell, ar: 0.56 },
    tacoBeef: { h: bumps('#7b4a2d', 0), ar: 0.35 },
    tacoLettuce: { h: frill, ar: 0.35 },
    tacoTomato: { h: tacoTomato, ar: 0.35 },
    tacoCheese: { h: tacoCheese, ar: 0.35 },
    cupcake: { s: 'thud', n: 'cupcake', h: cupcakeBase },
    frostingPink: { h: frosting('#ff8fb3'), ar: 0.8 },
    frostingBlue: { h: frosting('#7cc7ff'), ar: 0.8 },
    sprinkleBits: { h: sprinkleBits },
  };

  /* ---------- more food: Tex-Mex, Cajun & Creole, Filipino ---------- */
  const inner = (svg) => svg.replace(/<\/?svg[^>]*>/g, '');
  const put = (svg, x, y, k, rot) => `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${k})">${inner(svg)}</g>`;
  const dipArt = (c) => S(`<circle cx="50" cy="50" r="42" fill="#fff" stroke="#d9d2c5" stroke-width="3"/><circle cx="50" cy="50" r="32" fill="${c}" stroke="${sh(c, -0.2)}" stroke-width="2.5"/>
      <path d="M32 44 Q38 32 52 32" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/>`);
  const tri = (c) => (x, y, rot) => `<path ${at(x, y, rot)} d="M0 -14 L13 9 L-13 9Z" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="1.6" stroke-linejoin="round"/>`;
  const sticks = (cs, w, h) => (x, y, rot, i) => stick(cs[i % cs.length], w, h)(x, y, rot);
  const arcs = (c, c2) => (x, y, rot) => `<path ${at(x, y, rot)} d="M-9 4 A10 10 0 0 1 9 4" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path ${at(x, y, rot)} d="M-9 4 A10 10 0 0 1 9 4" fill="none" stroke="${c2}" stroke-width="3.2" stroke-linecap="round"/>`;
  const bean = (c) => (x, y, rot) => `<ellipse ${at(x, y, rot)} rx="9" ry="6" fill="${c}" stroke="${sh(c, -0.3)}" stroke-width="1.5"/>`;
  const grain = (c) => (x, y, rot) => `<ellipse ${at(x, y, rot)} rx="4.4" ry="2" fill="${c}" stroke="${sh(c, -0.1)}" stroke-width=".8"/>`;
  const tortillaArt = (c, spot) => S(`<circle cx="50" cy="50" r="46" fill="${c}" stroke="${sh(c, -0.18)}" stroke-width="2.5"/>
      ${spread(9, 61, 34, (x, y, r, i) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${4 + i % 3}" ry="${3 + i % 2}" fill="${spot}" opacity=".7"/>`)}`);
  const rollArt = (c, spot) => S(`<rect x="5" y="7" width="190" height="40" rx="20" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3"/>
      <ellipse cx="183" cy="27" rx="7" ry="14" fill="${sh(c, -0.14)}"/><path d="M24 17 H140" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".4"/>
      <g fill="${spot}" opacity=".75">${[[40, 32], [72, 26], [104, 36], [136, 28], [160, 36]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="6" ry="3.5"/>`).join('')}</g>`, '0 0 200 54');
  const sauceDiscArt = (c) => S(`<path d="M50 5 C72 3 95 22 94 48 C96 74 74 96 50 95 C26 96 4 76 6 50 C4 24 28 5 50 5Z" fill="${c}" stroke="${sh(c, -0.2)}" stroke-width="2"/>
      <path d="M26 38 Q34 22 52 20" stroke="${sh(c, 0.45)}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>`);
  const puff = (c) => S(`<rect x="13" y="13" width="74" height="74" rx="22" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="3" transform="rotate(7 50 50)"/>
      <path d="M30 40 Q36 26 54 24" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".45"/>`);
  const celeryArt = S(`<g fill="none" stroke-linecap="round"><path d="M34 92 Q28 54 38 22" stroke="#5fae4d" stroke-width="18"/><path d="M34 92 Q28 54 38 22" stroke="#a9dd8f" stroke-width="11"/>
      <path d="M60 92 Q62 56 68 26" stroke="#5fae4d" stroke-width="18"/><path d="M60 92 Q62 56 68 26" stroke="#a9dd8f" stroke-width="11"/></g>
      <g fill="#3f9d2a" stroke="#2c7a1d" stroke-width="2"><circle cx="34" cy="16" r="10"/><circle cx="46" cy="12" r="8"/><circle cx="66" cy="18" r="10"/><circle cx="78" cy="14" r="8"/></g>`);
  const radishArt = S(`<g fill="#58b84a" stroke="#3f9d2a" stroke-width="2" stroke-linejoin="round"><path d="M50 30 Q36 20 34 4 Q48 10 50 30Z"/><path d="M50 30 Q64 20 68 4 Q52 10 50 30Z"/><path d="M50 30 Q46 12 50 2 Q56 12 50 30Z"/></g>
      <path d="M50 26 C68 26 72 48 64 70 Q58 92 50 97 Q42 92 36 70 C28 48 32 26 50 26Z" fill="#fdfdf8" stroke="#d6d2c2" stroke-width="3"/>
      <path d="M40 42 Q38 56 42 68" stroke="#e9e6d8" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  const tamarindArt = S(`<g stroke="#5c3a18" stroke-width="3" stroke-linejoin="round" fill="#9a6532"><path d="M12 62 Q22 18 74 14 Q86 14 84 24 Q46 30 30 70 Q22 82 12 62Z"/><path d="M34 86 Q52 50 88 48 Q96 50 92 58 Q64 62 50 88 Q42 96 34 86Z"/></g>
      <g stroke="#5c3a18" stroke-width="2.5" stroke-linecap="round" opacity=".6"><path d="M32 34 L40 44"/><path d="M50 22 L56 32"/><path d="M62 62 L68 70"/></g>`);
  const wrapperArt = S(`<rect x="16" y="16" width="68" height="68" rx="5" fill="#fbf3dc" stroke="#e3d2a4" stroke-width="2.5" transform="rotate(45 50 50)"/><path d="M34 44 L50 28" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`);
  const fillStrip = S(`<rect x="8" y="10" width="184" height="40" rx="20" fill="#e8a596" stroke="#c9796b" stroke-width="3"/>
      <g>${[[30, 28, '#ff9a3c'], [58, 22, '#6ccb4b'], [86, 34, '#fff'], [112, 24, '#ff9a3c'], [140, 34, '#6ccb4b'], [166, 26, '#fff']].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${p[2]}"/>`).join('')}</g>`, '0 0 200 60');
  const scoopArt = (c) => S(`<path d="M10 60 Q6 8 50 6 Q94 8 90 60 Q82 70 68 62 Q58 72 46 62 Q34 72 24 62 Q14 68 10 60Z" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M26 34 Q32 18 50 16" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".45"/>`, '0 0 100 74');
  const cubes = (cs) => L(`${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${6 + i * 32}" y="4" width="28" height="28" rx="6" fill="${cs[i % cs.length]}" stroke="${sh(cs[i % cs.length], -0.22)}" stroke-width="2.5"/><rect x="${11 + i * 32}" y="8" width="12" height="5" rx="2.5" fill="#fff" opacity=".5"/>`).join('')}`, 36);
  const milkDrip = L(`<path d="M14 10 Q100 -6 186 10 L186 26 Q186 44 174 44 Q164 44 164 30 L164 24 L140 24 L140 56 Q140 70 128 70 Q116 70 116 56 L116 24 L84 24 L84 40 Q84 52 73 52 Q62 52 62 40 L62 24 L36 24 L36 60 Q36 74 25 74 Q14 74 14 60Z" fill="#fffdf2" stroke="#e6dfc4" stroke-width="3" stroke-linejoin="round"/>`, 78);
  const quesadillaArt = S(`${inner(tortillaArt('#e9b55c', '#b97a2a'))}
      <g stroke="#a8641f" stroke-width="3" stroke-linecap="round"><path d="M50 5 V95"/><path d="M5 50 H95"/><path d="M18 18 L82 82"/><path d="M82 18 L18 82"/></g>
      <g fill="#ffc933" stroke="#e39f12" stroke-width="1.5">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<circle cx="${(50 + Math.cos(a * Math.PI / 180) * 45).toFixed(1)}" cy="${(50 + Math.sin(a * Math.PI / 180) * 45).toFixed(1)}" r="4.5"/>`).join('')}</g>`);
  const riceMound = S(`<path d="M50 12 C74 10 92 30 90 52 C92 74 72 90 50 88 C28 90 8 74 10 52 C8 30 26 10 50 12Z" fill="#fffdf6" stroke="#e3dccb" stroke-width="2.5"/>${spread(26, 87, 32, grain('#f1ebdb'))}`);
  const gumboFill = fill('#6e4322', 0.96, spread(6, 95, 30, dot(['#8a5a2b', '#55331a'], 4)));

  Object.assign(V, {
    // Tex-Mex
    tortilla: { s: 'thud', n: 'tortilla', h: tortillaArt('#f3dfae', '#c9953f'), r: tortillaArt('#fbf1d6', '#ecd9a8') },
    enchilada: { h: rollArt('#f1d9a0', '#d9a85a'), ar: 0.27 },
    chipBag: { s: 'shake', n: 'chips', h: box('#e8590c', '🌽'), d: { as: 'tortillaChips' } },
    tortillaChips: { n: 'chips', h: S(spread(7, 79, 27, tri('#f2c14e'))) },
    beans: { s: 'splat', n: 'beans', h: E('🫘'), d: { as: 'beanPile' } },
    beanPile: { h: S(spread(10, 77, 28, bean('#8a4b2d'))) },
    jalapeno: { n: 'jalapeño', h: E('🌶️'), d: { as: 'jalapenoSlices' } },
    jalapenoSlices: { h: S(spread(4, 67, 20, coin('#3f9d2a', '#c5ebaa', 11))) },
    chiliSauce: { s: 'pour', n: 'chili sauce', h: jar('#9c2f1b', '#ffc93c', '🌶️'), d: { as: 'chiliSauceDisc' } },
    chiliSauceDisc: { h: sauceDiscArt('#a8331c') },
    chiliSpice: { s: 'shake', n: 'chili spice', h: shaker('#ffe1c2', '#b9341f', ['#b9341f', '#e2572e', '#f59e0b']), d: { as: 'specksRed', at: 'center', w: 80 } },
    salsa: { s: 'splat', n: 'salsa', h: dipArt('#d93a2b'), d: { as: 'salsaDollop' } },
    salsaDollop: { h: dollop('#e0452f') },
    guac: { s: 'splat', n: 'guacamole', h: dipArt('#7cc04a'), d: { as: 'guacDollop' } },
    guacDollop: { h: dollop('#8fcf58') },
    steak: { s: 'thud', n: 'steak', h: E('🥩'), d: { as: 'steakStrips', raw: true } },
    steakStrips: { n: 'steak', h: S(spread(7, 71, 27, stick('#7b4a2d', 32, 10))), r: S(spread(7, 71, 27, stick('#e2857c', 32, 10))) },
    pepperStrips: { n: 'peppers', h: S(spread(8, 73, 28, sticks(['#58c463', '#f0493a', '#ffc93c'], 30, 7))) },
    pepperBits: { n: 'peppers', h: S(spread(9, 75, 28, dice(['#58c463', '#2f9e3f', '#7fd487'], 11))) },
    fajitaMix: { n: 'steak and peppers', h: S(spread(6, 81, 26, stick('#7b4a2d', 30, 10)) + spread(7, 83, 30, sticks(['#58c463', '#f0493a', '#ffc93c'], 28, 7)) + spread(4, 84, 26, arcs('#b983c9', '#f6eafa'))) },
    quesadilla: { s: 'thud', n: 'quesadilla', h: quesadillaArt },
    nachos: { h: S(spread(8, 79, 30, tri('#f2c14e')) + inner(drizzle('#ffc933', 0.95)) + spread(4, 67, 28, coin('#3f9d2a', '#c5ebaa', 6)) + spread(4, 69, 26, bean('#8a4b2d'))) },
    enchiladas: { h: S(`<rect x="6" y="14" width="88" height="72" rx="12" fill="#fff" stroke="#d9d2c5" stroke-width="3"/>${[24, 43, 62].map(y => put(rollArt('#f1d9a0', '#d9a85a'), 13, y, 0.37)).join('')}
      <path d="M12 40 Q30 30 50 40 T88 40 L88 66 Q70 76 50 66 T12 66Z" fill="#a8331c" opacity=".92"/><path d="M20 50 Q36 44 50 52 T80 50" stroke="#ffc933" stroke-width="7" stroke-linecap="round" fill="none"/>`) },
    chili: { h: blob('#a23b1e', spread(8, 85, 30, bean('#6e2a16')) + spread(8, 86, 32, dot(['#c9532c', '#7a2a12'], 3.6))) },

    // Cajun & Creole
    rice: { s: 'poof', n: 'rice', h: E('🍚'), d: { as: 'riceMound', at: 'center', w: 70 } },
    riceMound: { n: 'rice', h: riceMound },
    riceGrains: { h: S(spread(30, 89, 34, grain('#fffdf6'))) },
    crawfish: { s: 'thud', n: 'crawfish', h: E('🦞') },
    celery: { n: 'celery', h: celeryArt },
    celeryBits: { n: 'celery', h: S(spread(8, 101, 28, arcs('#5fae4d', '#c9eeb5'))) },
    cajun: { s: 'shake', n: 'Cajun spice', h: shaker('#ffe1c2', '#7a2e12', ['#c2410c', '#e2572e', '#7a2e12']), d: { as: 'specksRed', at: 'center', w: 80 } },
    andouille: { s: 'thud', n: 'sausage', h: sausageArt('#9c3b25', true), d: { as: 'sausageCoins' } },
    sausageCoins: { n: 'sausage', h: S(spread(6, 93, 27, coin('#9c3b25', '#c4573a', 10))) },
    roux: { n: 'roux', h: blob('#8a5a2b', swirl('#6e4322')), r: blob('#f1dfae', swirl('#dcc48e')) },
    trinity: { n: 'veggies', h: S(spread(5, 97, 26, dice(['#58c463', '#2f9e3f'], 11)) + spread(5, 99, 28, arcs('#b983c9', '#f6eafa')) + spread(5, 102, 27, arcs('#5fae4d', '#c9eeb5'))) },
    lemon: { n: 'lemon', h: E('🍋') },
    etouffee: { n: 'étouffée', h: blob('#e08a2e', spread(7, 91, 28, (x, y, rot) => `<path ${at(x, y, rot)} d="M-8 4 A8 8 0 1 1 8 4" stroke="#b9341f" stroke-width="8" fill="none" stroke-linecap="round"/><path ${at(x, y, rot)} d="M-8 4 A8 8 0 1 1 8 4" stroke="#f0604a" stroke-width="5" fill="none" stroke-linecap="round"/>`) + spread(8, 92, 32, dot(['#58c463'], 2.6))) },
    gumboFill: { h: gumboFill },
    gumbo: { h: S(inner(gumboFill) + put(riceMound, 28, 26, 0.44) + spread(4, 93, 30, coin('#9c3b25', '#c4573a', 7)) + spread(5, 97, 34, dot(['#58c463'], 3))) },
    jambalaya: { h: blob('#e58a3a', spread(22, 89, 34, grain('#fff3d6')) + spread(5, 93, 28, coin('#9c3b25', '#c4573a', 7)) + spread(6, 97, 30, dice(['#58c463'], 6))) },
    dough: { h: blob('#f3e3bd', swirl('#dcc48e')) },
    beignet: { s: 'thud', n: 'beignet', h: puff('#dfa040'), r: puff('#f6e8c4') },
    powderSugar: { s: 'shake', n: 'powdered sugar', h: shaker('#f3f6f9', '#aab4c0', ['#ffffff', '#dfe6ee']), d: { as: 'sugarDust', at: 'center', w: 92 } },
    sugarDust: { h: S(spread(46, 103, 42, (x, y, rot, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${2.6 + (i % 4)}" fill="#fff" opacity="${i % 3 ? 0.95 : 0.8}"/>`)) },
    beignetPlate: { h: S(put(puff('#dfa040'), 4, 30, 0.52) + put(puff('#dfa040'), 44, 34, 0.52) + put(puff('#dfa040'), 24, 2, 0.52) + spread(30, 103, 38, (x, y, rot, i) => `<circle cx="${x.toFixed(1)}" cy="${(y * 0.8).toFixed(1)}" r="${2 + (i % 3)}" fill="#fff" opacity=".95"/>`)) },
    oilFill: { h: fill('#f2d64b', 0.78) },

    // Filipino
    pork: { s: 'thud', n: 'pork', h: chunk('#d9b58c'), r: chunk('#f2a5a0') },
    wrapper: { n: 'wrapper', h: wrapperArt },
    porkMix: { s: 'splat', n: 'filling', h: blob('#e8a596', spread(9, 105, 28, dot(['#ff9a3c', '#6ccb4b', '#ffffff'], 3.6))), d: { as: 'fillStrip' } },
    fillStrip: { h: fillStrip, ar: 0.3 },
    lumpia: { s: 'thud', n: 'lumpia', h: rollArt('#dc9a34', '#b87424'), r: rollArt('#f6ebcf', '#e9d9ad'), ar: 0.27 },
    lumpiaPlate: { h: S(put(rollArt('#dc9a34', '#b87424'), 8, 16, 0.42, 6) + put(rollArt('#dc9a34', '#b87424'), 6, 40, 0.42, -4) + put(rollArt('#dc9a34', '#b87424'), 10, 62, 0.42, 4) + put(dipArt('#f0622d'), 62, 58, 0.36)) },
    hands: { n: 'hands', h: E('🙌') },
    sweetChili: { s: 'splat', n: 'dipping sauce', h: dipArt('#f0622d') },
    cabbage: { n: 'cabbage', h: E('🥬') },
    greens: { n: 'greens', h: E('🥬'), d: { as: 'cabbageBits' } },
    cabbageBits: { n: 'cabbage', h: S(spread(8, 107, 28, leaf(['#b7e59a', '#9bd97c', '#d3f0bd'], 1.25))) },
    radish: { s: 'thud', n: 'radish', h: radishArt },
    radishCoins: { n: 'radish', h: S(spread(6, 109, 27, coin('#fdfdf8', '#efecdf', 11))) },
    tamarind: { s: 'thud', n: 'tamarind', h: tamarindArt },
    soy: { s: 'pour', n: 'soy sauce', h: bottle('#3b2416', '#e23d2e', '🥢'), d: { as: 'soyPuddle' } },
    soyPuddle: { h: puddle('#5a3418', 0.85) },
    soyFill: { h: fill('#5a3418', 0.92) },
    vinegar: { s: 'pour', n: 'vinegar', h: bottle('#f3f0df', '#3dccb0', '🍶'), d: { as: 'vinegarPuddle' } },
    vinegarPuddle: { h: puddle('#fbf8e6', 0.7) },
    garlic: { n: 'garlic', h: E('🧄') },
    bayLeaf: { n: 'bay leaf', h: E('🌿') },
    shrimp: { n: 'shrimp', h: E('🦐') },
    adoboChicken: { s: 'thud', n: 'chicken', h: chunk('#8a4b22'), r: chunk('#f7b9b0') },
    adoboPlate: { h: S(put(riceMound, 2, 24, 0.58) + put(chunk('#8a4b22'), 50, 10, 0.42) + put(chunk('#8a4b22'), 56, 46, 0.42) + put(E('🌿'), 36, 2, 0.26)) },
    sinigangBroth: { h: fill('#e9d98f', 0.9) },
    sinigang: { h: S(inner(fill('#e9d98f', 1)) + put(chunk('#d9b58c'), 20, 22, 0.3) + put(chunk('#d9b58c'), 52, 50, 0.28) + spread(4, 109, 30, coin('#fdfdf8', '#efecdf', 8)) + spread(5, 107, 32, leaf(['#58b84a', '#7fcf6a'], 1)) + spread(4, 7, 30, dice(['#f0493a'], 9))) },
    sopas: { h: fill('#fbf0cf', 0.98, spread(11, 111, 34, elbow('#f6d46a')) + spread(5, 113, 30, coin('#ff9a3c', '#ffb866', 6)) + spread(5, 115, 32, leaf(['#9bd97c', '#b7e59a'], 0.8))) },
    pancit: { n: 'pancit', h: S(inner(nest('#f0d58a')) + spread(5, 117, 28, coin('#ff9a3c', '#ffb866', 6)) + spread(6, 119, 30, leaf(['#58b84a', '#9bd97c'], 0.8)) + spread(3, 121, 24, (x, y, rot) => `<path ${at(x, y, rot)} d="M-7 4 A8 8 0 1 1 7 4" stroke="#f0806a" stroke-width="6" fill="none" stroke-linecap="round"/>`)) },
    sweetBeans: { s: 'splat', n: 'sweet beans', h: jar('#7a2f3a', '#ffd24d', '🫘'), d: { as: 'hhBeans' } },
    hhBeans: { h: L(`<rect x="4" y="3" width="192" height="50" rx="12" fill="#7a2f3a" stroke="#541c26" stroke-width="3"/><g fill="#a8485a">${[22, 52, 84, 114, 146, 176].map((x, i) => `<ellipse cx="${x}" cy="${20 + (i % 2) * 14}" rx="11" ry="7"/>`).join('')}</g>`, 56), ar: 0.28, sink: 0.04 },
    gulaman: { s: 'splat', n: 'jelly', h: S(spread(5, 113, 22, dice(['#3dccb0', '#ff5a7a', '#ffd24d'], 24))), d: { as: 'hhJelly' } },
    hhJelly: { h: cubes(['#3dccb0', '#ff5a7a', '#ffd24d']), ar: 0.18, sink: 0.06 },
    ice: { s: 'shake', n: 'ice', h: E('🧊'), d: { as: 'hhIce' } },
    hhIce: { h: L(`<path d="M4 78 Q-2 34 40 28 Q58 2 100 10 Q142 2 160 28 Q202 34 196 78Z" fill="#f4fbff" stroke="#c4e0f2" stroke-width="3" stroke-linejoin="round"/><g fill="#d6ecf9">${[[40, 50], [76, 34], [112, 52], [146, 38], [166, 60], [92, 64]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5"/>`).join('')}</g>`, 80), ar: 0.4, sink: 0.08 },
    hhMilk: { h: milkDrip, ar: 0.39, sink: 0.84 },
    ube: { s: 'splat', n: 'ube ice cream', h: scoopArt('#9b6bd6'), d: { as: 'ubeScoop' } },
    ubeScoop: { h: scoopArt('#9b6bd6'), ar: 0.74, sink: 0.3 },
    flan: { s: 'thud', n: 'flan', h: E('🍮'), sink: 0.3 },
    haloMixed: { h: S(`<rect x="4" y="4" width="92" height="118" rx="10" fill="#cfa9ec" stroke="#a77bd0" stroke-width="3"/>
      <path d="M16 34 Q40 16 60 38 T84 50 M14 84 Q36 66 56 88 T86 98" stroke="#f4e9ff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>
      <g>${[[24, 58, '#3dccb0'], [66, 70, '#ff5a7a'], [38, 106, '#ffd24d'], [74, 108, '#7a2f3a'], [22, 102, '#7a2f3a'], [62, 22, '#ffd24d']].map(p => `<rect x="${p[0] - 7}" y="${p[1] - 7}" width="14" height="14" rx="4" fill="${p[2]}"/>`).join('')}</g>`, '0 0 100 126'), ar: 1.26 },
  });

  /* ---------- things to choose from, washing hands, the "heat off" button ---------- */
  Object.assign(V, {
    mushroom: { n: 'mushrooms', h: E('🍄'), d: { as: 'mushroomSlice' } },
    mushroomSlice: { h: S(`<path d="M8 50 Q8 12 50 12 Q92 12 92 50 Q74 60 62 54 L65 84 Q50 92 35 84 L38 54 Q26 60 8 50Z" fill="#eadbc3" stroke="#b39676" stroke-width="5" stroke-linejoin="round"/>
      <path d="M24 40 Q30 24 50 22" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/>`) },
    pineapple: { n: 'pineapple', h: E('🍍'), d: { as: 'pineappleBit' } },
    pineappleBit: { h: S(`<path d="M14 78 Q8 30 50 12 Q92 30 86 78 Q50 92 14 78Z" fill="#ffd94d" stroke="#e0a520" stroke-width="5" stroke-linejoin="round"/>
      <g stroke="#f0b930" stroke-width="4" stroke-linecap="round"><path d="M50 26 V70"/><path d="M32 40 L40 72"/><path d="M68 40 L60 72"/></g>`) },
    bananaCoin: { h: S(coin('#fff0b0', '#f7e08a', 42)(50, 50, 0)) },
    frostChoc: { s: 'squirt', n: 'chocolate frosting', h: pipingBag('#8a5a3c'), d: { as: 'frostingChoc' } },
    frostingChoc: { h: frosting('#8a5a3c'), ar: 0.8 },
    soap: { s: 'squirt', n: 'soap', h: E('🧼') },
    drop: { s: 'pour', n: 'water', h: E('💧') },
    wetHands: { h: E('👐', 78) },
    heatOff: { h: S(`<text x="50" y="50" dy=".36em" font-size="62" text-anchor="middle" opacity=".85">🔥</text>
      <circle cx="50" cy="50" r="41" fill="none" stroke="#e5352b" stroke-width="9"/><path d="M21 21 L79 79" stroke="#e5352b" stroke-width="9" stroke-linecap="round"/>`) },
  });

  /* ---------- Japanese, Thai and Chinese food, and frozen treats ---------- */
  const NORI = '#23402b';
  const scallionArt = S(`<g fill="none" stroke-linecap="round"><path d="M40 70 Q36 44 26 10" stroke="#3f9d2a" stroke-width="10"/><path d="M52 70 Q54 40 60 6" stroke="#58b84a" stroke-width="10"/><path d="M62 70 Q68 46 82 18" stroke="#3f9d2a" stroke-width="9"/></g>
      <path d="M33 96 Q28 70 38 62 H64 Q74 70 69 96 Q51 100 33 96Z" fill="#fdfdf3" stroke="#d6d2c2" stroke-width="3" stroke-linejoin="round"/>`);
  const ringlet = (c, c2, rad) => (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad}" fill="${c2}" stroke="${c}" stroke-width="${(rad * 0.7).toFixed(1)}"/>`;
  const shrimpArc = (x, y, rot) => `<path ${at(x, y, rot)} d="M-7 4 A8 8 0 1 1 7 4" stroke="#d9563f" stroke-width="8" fill="none" stroke-linecap="round"/><path ${at(x, y, rot)} d="M-7 4 A8 8 0 1 1 7 4" stroke="#ff9a85" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const noriArt = S(`<rect x="8" y="8" width="84" height="84" rx="7" fill="${NORI}" stroke="#16291b" stroke-width="3"/>${spread(14, 123, 34, dot(['#2f5a3b', '#1b3322'], 2.4))}
      <path d="M18 22 Q30 16 44 18" stroke="#4f7d5c" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>`);
  const riceLayer = S(`<rect x="8" y="12" width="84" height="76" rx="14" fill="#fffdf6" stroke="#e3dccb" stroke-width="2.5"/>${spread(30, 125, 36, grain('#efe8d6'))}`);
  const salmonArt = S(`<path d="M10 40 Q30 14 62 20 Q90 26 92 52 Q88 78 56 82 Q24 84 10 60Z" fill="#ff8a5c" stroke="#e0603a" stroke-width="3" stroke-linejoin="round"/>
      <g stroke="#ffd2bd" stroke-width="4" stroke-linecap="round" fill="none"><path d="M30 32 Q40 50 32 72"/><path d="M48 24 Q60 50 50 78"/><path d="M68 26 Q80 50 70 74"/></g>`);
  const makiArt = S(`<circle cx="50" cy="50" r="45" fill="${NORI}" stroke="#16291b" stroke-width="3"/><circle cx="50" cy="50" r="36" fill="#fffdf6"/>${spread(14, 127, 26, grain('#e9e2cf'))}
      <rect x="36" y="36" width="15" height="15" rx="4" fill="#ff8a5c"/><rect x="50" y="42" width="14" height="14" rx="4" fill="#58b84a"/><rect x="39" y="51" width="13" height="13" rx="4" fill="#cfe58a"/>`);
  const onigiriArt = S(`<path d="M50 9 Q59 9 65 20 L91 64 Q99 84 80 89 H20 Q1 84 9 64 L35 20 Q41 9 50 9Z" fill="#fffdf6" stroke="#bfb393" stroke-width="4" stroke-linejoin="round"/>
      <path d="M20 84 H80 Q92 80 88 66" fill="none" stroke="#e6dcc0" stroke-width="6" stroke-linecap="round"/>
      ${[[50, 28], [40, 44], [60, 46], [30, 62], [50, 60], [70, 64], [22, 78], [78, 78]].map((p, i) => grain('#ebe4d2')(p[0], p[1], i * 47)).join('')}`);
  const eggHalf = S(`<ellipse cx="50" cy="50" rx="33" ry="42" fill="#fffdf6" stroke="#e3dccb" stroke-width="3"/><circle cx="50" cy="54" r="18" fill="#ffb81f" stroke="#f09a0b" stroke-width="2.5"/>
      <path d="M40 48 Q44 40 54 40" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>`);
  const tempuraArt = (c) => S(`<path d="M150 26 L194 6 L184 36 L196 62 L150 50Z" fill="#f0604a" stroke="#b9341f" stroke-width="3" stroke-linejoin="round"/>
      <path d="M14 40 Q10 14 34 16 Q44 4 60 14 Q74 4 90 14 Q106 4 120 16 Q140 8 156 24 Q168 40 154 54 Q140 68 120 60 Q106 72 90 62 Q74 74 58 62 Q42 72 30 62 Q12 64 14 40Z" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 32 Q60 20 110 28" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".4"/>`, '0 0 200 78');
  const tamagoArt = S(`<rect x="10" y="22" width="80" height="56" rx="14" fill="#ffd84a" stroke="#e0a520" stroke-width="3"/>
      <path d="M26 50 Q26 36 44 36 H62 Q74 38 74 50 Q74 62 62 62 H50 Q42 60 42 52" fill="none" stroke="#f0b930" stroke-width="4" stroke-linecap="round"/>`);
  const limeArt = S(`<circle cx="50" cy="52" r="40" fill="#6cc04a" stroke="#3f9d2a" stroke-width="3"/><path d="M28 40 Q34 24 52 22" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".45"/><circle cx="50" cy="12" r="4" fill="#3f9d2a"/>`);
  const limeWedge = S(`<path d="M8 30 Q50 6 92 30 Q86 82 50 86 Q14 82 8 30Z" fill="#d9f2a6" stroke="#4fae34" stroke-width="6" stroke-linejoin="round"/>
      <g stroke="#a9d86a" stroke-width="4" stroke-linecap="round"><path d="M50 26 V76"/><path d="M30 30 L42 72"/><path d="M70 30 L58 72"/></g>`);
  const lemongrassArt = S(`<g fill="none" stroke-linecap="round"><path d="M22 90 Q30 50 26 10" stroke="#9fbf5a" stroke-width="12"/><path d="M22 90 Q30 50 26 10" stroke="#e3efb4" stroke-width="6"/>
      <path d="M50 92 Q52 50 54 8" stroke="#9fbf5a" stroke-width="12"/><path d="M50 92 Q52 50 54 8" stroke="#e3efb4" stroke-width="6"/>
      <path d="M78 90 Q72 50 82 12" stroke="#9fbf5a" stroke-width="12"/><path d="M78 90 Q72 50 82 12" stroke="#e3efb4" stroke-width="6"/></g>`);
  const mushBit = (x, y, rot) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(.26)" d="M-42 0 Q-42 -38 0 -38 Q42 -38 42 0 Q24 10 12 4 L15 34 Q0 42 -15 34 L-12 4 Q-24 10 -42 0Z" fill="#eadbc3" stroke="#b39676" stroke-width="7" stroke-linejoin="round"/>`;
  const stickOnly = `<path d="M4 23 H196" stroke="#b9925a" stroke-width="7" stroke-linecap="round"/><path d="M4 22 H196" stroke="#e9c88f" stroke-width="4" stroke-linecap="round"/>`;
  const satayArt = (c, marks) => S(`${stickOnly}${[30, 72, 114].map((x, i) => `<rect x="${x}" y="${5 + (i % 2) * 2}" width="38" height="${34 - (i % 2) * 3}" rx="12" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3"/>
      ${marks ? `<g stroke="${sh(c, -0.5)}" stroke-width="3.5" stroke-linecap="round" opacity=".7"><path d="M${x + 9} 12 L${x + 15} 32"/><path d="M${x + 21} 12 L${x + 27} 32"/></g>` : ''}`).join('')}`, '0 0 200 46');
  const mangoSlices = S(`${[[18, 0], [44, 6], [70, 0]].map(p => `<path transform="translate(${p[0]} ${p[1]})" d="M4 14 Q16 -2 22 16 L22 74 Q14 92 4 76Z" fill="#ffb829" stroke="#e58a0b" stroke-width="3" stroke-linejoin="round"/><path transform="translate(${p[0]} ${p[1]})" d="M10 22 V70" stroke="#ffe08a" stroke-width="4" stroke-linecap="round"/>`).join('')}`);
  const dumplingArt = (c) => S(`<path d="M6 58 Q8 16 50 14 Q92 16 94 58 Q94 70 78 70 H22 Q6 70 6 58Z" fill="${c}" stroke="${sh(c, -0.2)}" stroke-width="3" stroke-linejoin="round"/>
      <g fill="none" stroke="${sh(c, -0.24)}" stroke-width="3" stroke-linecap="round"><path d="M22 34 Q26 22 34 22"/><path d="M36 26 Q42 16 50 18"/><path d="M52 18 Q60 16 66 26"/><path d="M68 22 Q76 22 80 34"/></g>
      <path d="M20 52 Q30 44 44 44" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/>`, '0 0 100 76');
  const coneArt = S(`<path d="M16 16 H84 L55 124 Q50 132 45 124Z" fill="#e9b45c" stroke="#b97a2f" stroke-width="3" stroke-linejoin="round"/>
      <g stroke="#c98a3c" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M28 22 L62 96"/><path d="M46 20 L70 70"/><path d="M64 20 L78 44"/><path d="M72 22 L38 96"/><path d="M54 20 L30 70"/><path d="M36 20 L22 44"/></g>
      <rect x="10" y="6" width="80" height="16" rx="8" fill="#f0c273" stroke="#b97a2f" stroke-width="3"/>`, '0 0 100 132');
  const berryLayer = L(`${[8, 46, 84, 122, 160].map(x => `<path d="M${x} 6 H${x + 32} Q${x + 34} 30 ${x + 16} 40 Q${x - 2} 30 ${x} 6Z" fill="#f0493a" stroke="#c22e22" stroke-width="3" stroke-linejoin="round"/><circle cx="${x + 10}" cy="16" r="2" fill="#ffe08a"/><circle cx="${x + 22}" cy="18" r="2" fill="#ffe08a"/><circle cx="${x + 16}" cy="28" r="2" fill="#ffe08a"/>`).join('')}`, 46);
  const shakeMixed = S(`<rect x="4" y="4" width="92" height="118" rx="10" fill="#ffb3cf" stroke="#f07fa8" stroke-width="3"/>
      <path d="M16 34 Q40 16 60 38 T84 50 M14 84 Q36 66 56 88 T86 98" stroke="#ffe3ee" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>
      <g fill="#f0493a">${[[26, 60], [68, 72], [40, 104], [72, 26]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5"/>`).join('')}</g>`, '0 0 100 126');
  const whipArt = S(`<path d="M8 50 Q2 34 20 32 Q18 16 38 20 Q46 4 58 18 Q78 12 78 30 Q98 32 92 50 Q92 60 80 60 H20 Q8 60 8 50Z" fill="#fffdf6" stroke="#e3dccb" stroke-width="3" stroke-linejoin="round"/>
      <path d="M26 42 Q34 32 46 34 M54 30 Q62 24 70 30" stroke="#ebe4d2" stroke-width="4" stroke-linecap="round" fill="none"/>`, '0 0 100 64');
  const donutArt = (c) => S(`<circle cx="50" cy="50" r="29" fill="none" stroke="${sh(c, -0.24)}" stroke-width="34"/><circle cx="50" cy="50" r="29" fill="none" stroke="${c}" stroke-width="28"/>
      <path d="M24 38 Q32 22 50 20" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".45"/>`);
  const DONUT_AT = [[32, 34], [68, 36], [50, 70]];
  const glazeAll = (c) => S(DONUT_AT.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="10.4" fill="none" stroke="${sh(c, -0.18)}" stroke-width="9.4"/><circle cx="${p[0]}" cy="${p[1]}" r="10.4" fill="none" stroke="${c}" stroke-width="7.6"/>
      <path d="M${p[0] - 9} ${p[1] - 5} Q${p[0] - 5} ${p[1] - 11} ${p[0] + 2} ${p[1] - 11}" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".6"/>`).join(''));
  const slabArt = (c, crack) => S(`<rect x="6" y="10" width="88" height="80" rx="10" fill="${c}" stroke="${sh(c, -0.3)}" stroke-width="3"/>
      ${crack ? `<g stroke="${sh(c, -0.35)}" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M18 30 L34 36 L44 28"/><path d="M58 24 L66 38 L82 34"/><path d="M22 66 L38 60 L48 72"/><path d="M60 62 L72 72 L84 64"/><path d="M40 46 L54 50 L62 44"/></g>` : `<path d="M18 28 Q40 16 70 22" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".35"/>`}`);
  const brownieSq = S(`<rect x="8" y="8" width="84" height="84" rx="12" fill="#5a341c" stroke="#3b2010" stroke-width="3"/><rect x="8" y="8" width="84" height="20" rx="10" fill="#6e4426" opacity=".9"/>
      <g stroke="#3b2010" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M24 44 L40 50 L50 42"/><path d="M56 62 L68 72 L80 64"/><path d="M26 74 L38 68"/></g>
      <g fill="#2e180c"><circle cx="66" cy="42" r="4"/><circle cx="34" cy="60" r="4"/><circle cx="52" cy="78" r="3.5"/></g>`);
  const popFill = (c, frozen) => S(`<rect x="8" y="6" width="84" height="328" rx="30" fill="${c}" opacity="${frozen ? 1 : 0.72}" stroke="${sh(c, -0.2)}" stroke-width="5"/>
      ${frozen ? `<g fill="#fff" opacity=".8">${[[30, 50], [64, 96], [36, 150], [66, 210], [34, 270], [60, 300]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6"/>`).join('')}</g>` : '<path d="M26 40 V200" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5"/>'}`, '0 0 100 340');
  const popStick = S(`<rect x="14" y="6" width="72" height="388" rx="34" fill="#e9c88f" stroke="#b9925a" stroke-width="9"/>`, '0 0 100 400');
  const icePop = (c) => S(`<rect x="38" y="118" width="24" height="78" rx="11" fill="#e9c88f" stroke="#b9925a" stroke-width="3"/>
      <path d="M14 46 Q14 6 50 6 Q86 6 86 46 V124 Q86 138 72 138 H28 Q14 138 14 124Z" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M30 30 V104" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".5"/><path d="M56 22 H86 V46 Q72 40 56 22Z" fill="#fff" opacity=".25"/>`, '0 0 100 200');
  const leafArt = S(`<path d="M6 54 Q20 12 60 10 Q92 12 95 44 Q92 84 50 92 Q14 92 6 54Z" fill="#4fae4a" stroke="#2f8a35" stroke-width="3" stroke-linejoin="round"/>
      <g fill="none" stroke="#7fd07a" stroke-width="3" stroke-linecap="round"><path d="M12 56 Q50 44 92 40"/><path d="M34 50 L30 26"/><path d="M52 46 L52 18"/><path d="M70 43 L76 22"/><path d="M36 51 L38 80"/><path d="M56 47 L62 82"/><path d="M74 43 L84 66"/></g>`);
  const POP = '#ff6f9f';
  const fillPic = (c, extra) => S(`${inner(fill(c, 1))}${extra}`);

  Object.assign(V, {
    // shared
    scallion: { n: 'green onion', h: scallionArt },
    scallionBits: { n: 'green onion', h: S(spread(11, 131, 28, ringlet('#58b84a', '#d9f2c2', 5))) },
    broccoli: { n: 'broccoli', h: E('🥦') },
    peanuts: { s: 'shake', n: 'peanuts', h: E('🥜'), d: { as: 'peanutBits', at: 'center', w: 66 } },
    peanutBits: { h: S(spread(14, 143, 32, dot(['#d9a85a', '#b98238', '#e8c382'], 3.6))) },
    saucePuddle: { h: puddle('#a3541a', 0.85) },
    soyDip: { h: dipArt('#3b2416') },

    // Japanese
    nori: { n: 'seaweed', h: noriArt },
    noriStrip: { h: S(`<rect x="6" y="14" width="88" height="72" rx="8" fill="${NORI}" stroke="#16291b" stroke-width="4"/>`) },
    riceLayer: { h: riceLayer },
    salmon: { s: 'thud', n: 'salmon', h: salmonArt, d: { as: 'salmonStrips' } },
    salmonStrips: { h: S([32, 50, 68].map(y => `<rect x="14" y="${y - 6}" width="72" height="12" rx="6" fill="#ff8a5c" stroke="#e0603a" stroke-width="2"/>`).join('')) },
    cucumberSticks: { n: 'cucumber', h: S(spread(7, 133, 26, stick('#6cc04a', 34, 8))) },
    avocado: { n: 'avocado', h: E('🥑') },
    avocadoSlices: { n: 'avocado', h: S(spread(6, 135, 26, (x, y, rot) => `<path ${at(x, y, rot)} d="M-13 5 Q0 -14 13 5 Q0 0 -13 5Z" fill="#cfe58a" stroke="#6f9a3a" stroke-width="2.5" stroke-linejoin="round"/>`)) },
    maki: { s: 'thud', n: 'sushi', h: makiArt },
    onigiri: { s: 'thud', n: 'rice ball', h: onigiriArt },
    eggHalf: { h: eggHalf },
    fishCake: { n: 'fish cake', h: E('🍥') },
    ramenBroth: { h: fill('#c98a3c', 0.95, spread(6, 137, 32, dot(['#e0aa5a', '#b0752c'], 4))) },
    ramenNoodles: { h: nest('#f6dc8a') },
    tempuraShrimp: { s: 'thud', n: 'shrimp', h: tempuraArt('#e2a53e'), r: tempuraArt('#f5ead0'), ar: 0.39 },
    tempuraVeg: { s: 'thud', n: 'broccoli', h: nug('#e2a53e', '#58b84a'), r: nug('#f3ead0', '#58b84a') },
    tempuraDip: { h: dipArt('#8a5a2b') },
    teriyaki: { s: 'pour', n: 'teriyaki sauce', h: bottle('#5a3418', '#ffc93c', '🍗'), d: { as: 'saucePuddle' } },
    teriyakiChicken: { s: 'thud', n: 'chicken', h: chunk('#a35a1e'), r: chunk('#f7b9b0') },
    tamago: { s: 'thud', n: 'egg', h: tamagoArt },

    // Thai
    padThaiSauce: { s: 'pour', n: 'pad thai sauce', h: jar('#b5651d', '#e23d2e', '🍜'), d: { as: 'saucePuddle' } },
    lime: { n: 'lime', h: limeArt, d: { as: 'limeWedge' } },
    limeWedge: { h: limeWedge },
    padThai: { n: 'pad thai', h: S(inner(nest('#e9b46a')) + spread(4, 145, 26, shrimpArc) + spread(7, 147, 32, ringlet('#58b84a', '#d9f2c2', 3)) + spread(5, 149, 28, dot(['#ffd24d'], 4.5))) },
    coconut: { s: 'pour', n: 'coconut milk', h: E('🥥'), d: { as: 'coconutFill', at: 'fill' } },
    coconutFill: { h: fill('#fbf6e6', 0.96) },
    coconutDrizzle: { h: drizzle('#fff8e0', 0.98) },
    curryPaste: { s: 'splat', n: 'curry paste', h: jar('#5fae4d', '#ffc93c', '🌶️'), d: { as: 'curryDollop' } },
    curryDollop: { h: dollop('#6fae3d') },
    eggplant: { n: 'eggplant', h: E('🍆') },
    eggplantCoins: { n: 'eggplant', h: S(spread(7, 151, 27, coin('#7b4aa8', '#f1ead0', 10))) },
    basil: { n: 'basil', h: E('🌿') },
    greenCurryFill: { h: fill('#b9cf7a', 0.97, spread(6, 153, 32, dot(['#d6e6a4', '#93ad52'], 4))) },
    greenCurry: { h: fillPic('#b9cf7a', put(chunk('#f3dcae'), 18, 20, 0.3) + put(chunk('#f3dcae'), 52, 48, 0.28) + spread(4, 151, 30, coin('#7b4aa8', '#f1ead0', 8)) + spread(5, 155, 32, sticks(['#f0493a', '#58c463'], 22, 6)) + spread(3, 157, 26, leaf(['#3f9d2a'], 0.8))) },
    mushroomSlices: { n: 'mushrooms', h: S(spread(6, 159, 27, mushBit)) },
    lemongrass: { n: 'lemongrass', h: lemongrassArt },
    tomYumBroth: { h: fill('#e8703a', 0.93, spread(7, 161, 32, dot(['#f59a5e', '#c9481c'], 4))) },
    tomYum: { h: fillPic('#e8703a', spread(4, 163, 28, shrimpArc) + spread(4, 159, 30, mushBit) + spread(4, 7, 30, dice(['#f0493a'], 9)) + spread(3, 165, 24, leaf(['#58b84a'], 0.8))) },
    skewer: { n: 'sticks', h: S(stickOnly, '0 0 200 46'), ar: 0.23 },
    satay: { s: 'thud', n: 'chicken', h: satayArt('#c98a2e', true), r: satayArt('#f7b9b0'), ar: 0.23 },
    peanutSauce: { s: 'splat', n: 'peanut sauce', h: dipArt('#c68a4a') },
    satayPlate: { h: S(put(satayArt('#c98a2e', true), 4, 18, 0.46, 6) + put(satayArt('#c98a2e', true), 2, 42, 0.46, -4) + put(satayArt('#c98a2e', true), 6, 64, 0.46, 4) + put(dipArt('#c68a4a'), 64, 60, 0.34)) },
    mango: { s: 'thud', n: 'mango', h: E('🥭') },
    bananaLeaf: { n: 'leaf', h: leafArt },
    mangoSlices: { n: 'mango', h: mangoSlices },
    stickyRice: { s: 'thud', n: 'sticky rice', h: riceMound },
    mangoRice: { h: S(put(leafArt, 0, 2, 0.98) + put(riceMound, 6, 24, 0.5) + put(mangoSlices, 48, 24, 0.46) + put(drizzle('#fff8e0', 0.98), 13, 31, 0.36)) },

    // Chinese
    roundWrapper: { n: 'wrapper', h: S(`<circle cx="50" cy="50" r="45" fill="#fbf3dc" stroke="#e3d2a4" stroke-width="2.5"/><path d="M26 36 Q34 22 52 22" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>`) },
    dumpling: { s: 'thud', n: 'dumpling', h: dumplingArt('#f3dba8'), r: dumplingArt('#fbf6e6'), ar: 0.76 },
    peas: { n: 'peas', h: S(spread(7, 167, 22, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="#6ccb4b" stroke="#3f9d2a" stroke-width="2"/><circle cx="${(x - 3).toFixed(1)}" cy="${(y - 3).toFixed(1)}" r="2.5" fill="#fff" opacity=".6"/>`)) },
    friedRice: { n: 'fried rice', h: blob('#f0d089', spread(26, 169, 34, grain('#fff6da')) + spread(6, 171, 30, dice(['#ff9a3c'], 7)) + spread(7, 173, 32, dot(['#58b84a'], 3.6)) + spread(5, 175, 28, dice(['#ffd84a'], 9))) },
    chowNoodles: { n: 'noodles', h: nest('#e9c877') },
    chowMein: { n: 'chow mein', h: S(inner(nest('#d9a850')) + spread(7, 177, 30, sticks(['#58c463', '#f0493a', '#ffc93c'], 24, 6)) + spread(5, 179, 28, leaf(['#9bd97c', '#b7e59a'], 0.8)) + put(chunk('#f3dcae'), 24, 18, 0.24) + put(chunk('#f3dcae'), 52, 52, 0.24)) },
    crispyChicken: { s: 'thud', n: 'chicken', h: nug('#dc9a3c', '#b87424'), r: nug('#f7c9c0', '#e9a79c') },
    pineappleChunks: { n: 'pineapple', h: S(spread(7, 181, 27, dice(['#ffd94d', '#ffe680'], 14))) },
    ssSauce: { s: 'pour', n: 'sweet and sour sauce', h: jar('#f0622d', '#ffc93c', '🍍'), d: { as: 'ssFill', at: 'fill' } },
    ssFill: { h: fill('#ef6a2e', 0.95) },
    sweetSour: { h: blob('#ef6a2e', spread(5, 183, 26, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="#e0a040" stroke="#b87424" stroke-width="2"/>`) + spread(5, 185, 32, dice(['#58c463'], 9)) + spread(4, 187, 30, dice(['#ffd94d'], 10))) },
    chickenBroth: { s: 'pour', n: 'chicken broth', h: box('#f6b93b', '🍗'), d: { as: 'broth', at: 'fill' } },
    cornBits: { n: 'corn', h: S(spread(13, 189, 28, dot(['#ffd24d', '#f5b82e'], 4.4))) },
    eggDrop: { h: fill('#f4c95a', 0.97, `<g fill="none" stroke="#fff3b8" stroke-width="5" stroke-linecap="round"><path d="M22 34 Q34 22 46 34 T70 34"/><path d="M30 58 Q42 46 54 58 T78 58"/><path d="M24 76 Q36 66 48 76"/><path d="M58 22 Q68 16 78 24"/></g>` + spread(8, 189, 34, dot(['#ffd24d'], 3.4)) + spread(8, 131, 34, ringlet('#58b84a', '#d9f2c2', 2.6))) },

    // frozen and sweet treats
    cone: { s: 'thud', n: 'cone', h: coneArt, ar: 1.32 },
    scoopVanilla: { s: 'splat', n: 'vanilla ice cream', h: scoopArt('#fff1cf'), ar: 0.74, sink: 0.3 },
    scoopChoc: { s: 'splat', n: 'chocolate ice cream', h: scoopArt('#8a5a3c'), ar: 0.74, sink: 0.3 },
    scoopBerry: { s: 'splat', n: 'strawberry ice cream', h: scoopArt('#ff9ec0'), ar: 0.74, sink: 0.3 },
    berryLayer: { h: berryLayer, ar: 0.23, sink: 0.06 },
    shakeMixed: { h: shakeMixed, ar: 1.26 },
    milkshake: { h: S(`<path d="M58 6 L48 40" stroke="#e23d2e" stroke-width="6" stroke-linecap="round"/><path d="M28 34 H72 L66 90 Q65 96 59 96 H41 Q35 96 34 90Z" fill="#ffb3cf" stroke="#f07fa8" stroke-width="3" stroke-linejoin="round"/>
      <path d="M36 48 L39 84" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>${put(whipArt, 26, 12, 0.48)}<circle cx="42" cy="12" r="7" fill="#e5352b" stroke="#b3221a" stroke-width="2"/>`) },
    whip: { s: 'squirt', n: 'whipped cream', h: whipArt, ar: 0.64 },
    juice: { s: 'pour', n: 'juice', h: E('🧃') },
    juiceMix: { h: blob(POP, swirl('#ffc2d8')) },
    juiceBowl: { s: 'pour', n: 'juice', h: bowlOf(POP) },
    popFill: { h: popFill(POP, true), r: popFill('#ff9ec0', false), ar: 3.4 },
    popStick: { n: 'sticks', h: popStick, ar: 4 },
    icePop: { s: 'thud', n: 'ice pop', h: icePop(POP), ar: 2 },
    icePops: { h: S(put(icePop(POP), 4, 14, 0.4, -10) + put(icePop('#ffb829'), 32, 8, 0.4) + put(icePop('#7cc7ff'), 60, 14, 0.4, 10)) },
    donut: { s: 'thud', n: 'donut', h: donutArt('#d99a45'), r: donutArt('#f6e6c0') },
    glazePink: { h: glazeAll('#ff8fb3') },
    glazeBlue: { h: glazeAll('#7cc7ff') },
    glazeChoc: { h: glazeAll('#8a5a3c') },
    brownieBatter: { h: blob('#5a341c', swirl('#3b2010')) },
    chocBowl: { s: 'pour', n: 'batter', h: bowlOf('#6b3f22') },
    brownieSlab: { h: slabArt('#4f2d17', true), r: slabArt('#7a4a2a') },
    brownie: { s: 'thud', n: 'brownie', h: brownieSq },
    brownies: { h: S(put(brownieSq, 6, 30, 0.46, -6) + put(brownieSq, 46, 34, 0.46, 8) + put(brownieSq, 26, 4, 0.46, 3)) },
  });

  /* ---------- shared by several of the world kitchens (French, Italian, Indian ...) ---------- */
  {
    const carton = (c, top, ch) => S(`<rect x="26" y="36" width="48" height="58" rx="4" fill="${c}" stroke="${sh(top, -0.3)}" stroke-width="3"/>
      <path d="M24 38 L50 14 L76 38Z" fill="${top}" stroke="${sh(top, -0.3)}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="40" y="6" width="20" height="10" rx="2" fill="${top}" stroke="${sh(top, -0.3)}" stroke-width="2.5"/>${label(ch, 50, 66, 26)}`);
    const tub = (c, lid, ch) => S(`<path d="M22 32 H78 L72 88 Q71 94 65 94 H35 Q29 94 28 88Z" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="16" y="20" width="68" height="15" rx="7" fill="${lid}" stroke="${sh(lid, -0.25)}" stroke-width="3"/>${label(ch, 50, 63, 26)}`);
    const spinachArt = S(`<g fill="none" stroke="#7fb86a" stroke-width="4" stroke-linecap="round"><path d="M50 94 L36 56"/><path d="M50 94 L50 50"/><path d="M50 94 L64 56"/></g>
      <g stroke="#2c6e2a" stroke-width="3" stroke-linejoin="round"><path d="M36 58 Q8 52 12 26 Q22 6 40 16 Q50 30 36 58Z" fill="#3c9a3a"/>
      <path d="M64 58 Q92 52 88 26 Q78 6 60 16 Q50 30 64 58Z" fill="#3c9a3a"/><path d="M50 54 Q30 40 38 16 Q50 2 62 16 Q70 40 50 54Z" fill="#4fae44"/></g>
      <g fill="none" stroke="#7fcf6a" stroke-width="2.5" stroke-linecap="round" opacity=".8"><path d="M36 56 Q24 38 28 22"/><path d="M64 56 Q76 38 72 22"/><path d="M50 52 V18"/></g>`);
    const zucchiniArt = S(`<g transform="rotate(-35 50 50)"><rect x="8" y="36" width="82" height="28" rx="14" fill="#3f8a2e" stroke="#2a5f1e" stroke-width="3"/>
      <path d="M20 44 H74" stroke="#8cc56a" stroke-width="4" stroke-linecap="round" opacity=".7"/><rect x="86" y="44" width="10" height="12" rx="3" fill="#6b8f3a" stroke="#4a6a24" stroke-width="2"/>
      <circle cx="13" cy="50" r="5" fill="#cfe58a" stroke="#6f9a3a" stroke-width="2"/></g>`);
    const hamArt = S(`<path d="M50 8 C76 6 94 26 92 50 C94 76 74 94 50 92 C24 94 6 74 8 50 C6 24 26 8 50 8Z" fill="#fbd3cf" stroke="#d9827d" stroke-width="3"/>
      <path d="M50 18 C70 16 84 32 82 50 C84 70 68 84 50 82 C30 84 16 70 18 50 C16 30 32 18 50 18Z" fill="#f48c8c"/>
      <g fill="#f9c4c0" opacity=".9"><ellipse cx="38" cy="40" rx="9" ry="4" transform="rotate(-20 38 40)"/><ellipse cx="62" cy="60" rx="9" ry="4" transform="rotate(15 62 60)"/></g>`);
    const cilantroArt = S(`<g fill="none" stroke="#5a9e3a" stroke-width="4" stroke-linecap="round"><path d="M50 96 Q48 70 34 40"/><path d="M50 96 Q52 66 66 36"/><path d="M50 96 V30"/></g>
      ${[[30, 36, -30], [38, 22, -60], [22, 50, -10], [50, 22, -90], [58, 10, -80], [42, 10, -110], [70, 32, -150], [64, 46, 170], [78, 20, -130]].map((p, i) => leaf(['#3f9d3a', '#58b84a'], 0.75)(p[0], p[1], p[2], i)).join('')}`);
    const gingerArt = S(`<path d="M14 62 Q10 46 24 44 Q26 30 40 34 Q44 20 58 26 Q70 18 76 32 Q90 34 88 50 Q94 64 80 68 Q70 82 56 74 Q44 84 34 74 Q18 78 14 62Z" fill="#e8c98a" stroke="#b48a4a" stroke-width="3" stroke-linejoin="round"/>
      <g stroke="#c9a362" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M30 56 Q36 52 42 56"/><path d="M54 48 Q60 44 66 48"/><path d="M48 64 Q54 60 60 64"/></g>`);
    Object.assign(V, {
      cream: { s: 'pour', n: 'cream', h: carton('#fdfbf3', '#7cc7ff', '🐄'), d: { as: 'creamPuddle' } },
      creamPuddle: { h: puddle('#fffaf0', 0.97) },
      yogurt: { s: 'splat', n: 'yogurt', h: tub('#f2f7ff', '#5cb8ff', '🥄'), d: { as: 'yogurtDollop' } },
      yogurtDollop: { h: dollop('#fffdf8') },
      spinach: { n: 'spinach', h: spinachArt, d: { as: 'spinachLeaves' } },
      spinachLeaves: { n: 'spinach', h: S(spread(9, 191, 30, leaf(['#3c9a3a', '#4fae44', '#2f8a35'], 1.3))) },
      zucchini: { n: 'zucchini', h: zucchiniArt, d: { as: 'zucchiniCoins' } },
      zucchiniCoins: { n: 'zucchini', h: S(spread(7, 193, 28, coin('#3f8a2e', '#eef5cf', 10))) },
      ham: { s: 'thud', n: 'ham', h: hamArt, d: { as: 'hamBits' } },
      hamBits: { n: 'ham', h: S(spread(9, 195, 28, dice(['#f48c8c', '#f7a5a1'], 11))) },
      hamSide: { h: L(`<path d="M6 10 Q30 2 60 8 T120 8 T194 10 L194 22 Q170 30 140 24 T80 24 T6 22Z" fill="#f48c8c" stroke="#d9727a" stroke-width="3" stroke-linejoin="round"/>`, 30), ar: 0.15, sink: 0.3 },
      cilantro: { n: 'cilantro', h: cilantroArt, d: { as: 'cilantroBits' } },
      cilantroBits: { n: 'cilantro', h: S(spread(12, 197, 30, leaf(['#4fae44', '#3f9d3a'], 0.6))) },
      ginger: { n: 'ginger', h: gingerArt, d: { as: 'gingerBits' } },
      gingerBits: { n: 'ginger', h: S(spread(9, 199, 26, dice(['#f3dba6', '#e8c98a'], 8))) },
    });
  }

  /* ---------- more Japanese, Thai and Chinese: miso soup, omurice, mochi, pineapple fried rice, banana roti,
     coconut ice cream, bao buns, egg tarts, fortune cookies ---------- */
  {
    // Japanese
    const tofuArt = S(`<path d="M16 38 L50 24 L86 36 L52 52Z" fill="#fffef8" stroke="#cfc6b0" stroke-width="3" stroke-linejoin="round"/>
      <path d="M16 38 L52 52 L52 88 L16 72Z" fill="#f3ede0" stroke="#cfc6b0" stroke-width="3" stroke-linejoin="round"/>
      <path d="M52 52 L86 36 L86 70 L52 88Z" fill="#e8e0cc" stroke="#cfc6b0" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 39 L50 31" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`);
    const tofuDice = dice(['#fffdf4', '#f6f0df'], 14);
    const misoTop = spread(8, 215, 34, dot(['#efd3a0', '#c99a54'], 3.4));
    const misoSoup = fillPic('#e2bd7c', misoTop + spread(5, 219, 33, leaf(['#2f5a3b', '#3d6e47'], 0.85)) + spread(6, 261, 24, dice(['#fffdf4', '#f6f0df'], 16)) + spread(7, 131, 35, ringlet('#58b84a', '#d9f2c2', 3)));
    const omuRice = S(`<path d="M5 52 Q7 22 50 16 Q93 22 95 52 Q93 82 50 88 Q7 82 5 52Z" fill="#e4573b" stroke="#b9381f" stroke-width="3"/>${spread(22, 227, 32, grain('#f7a58b'))}`);
    const omuBlanket = S(`<path d="M8 52 Q12 24 50 18 Q88 24 92 52 Q88 80 50 86 Q12 80 8 52Z" fill="#ffd23f" stroke="#e3a20f" stroke-width="3"/>
      <path d="M22 44 Q34 28 58 27" stroke="#fff3b0" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/>
      <path d="M24 66 Q50 78 76 66" stroke="#f0b21c" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>`);
    const ketchupHeart = S(`<path d="M50 88 C30 72 8 58 10 35 C12 18 31 12 42 22 Q48 27 50 33 Q52 27 58 22 C69 12 88 18 90 35 C92 58 70 72 50 88Z" fill="#e23d2e" stroke="#b92a1d" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 36 Q26 25 37 26" stroke="#ff9a8c" stroke-width="5" stroke-linecap="round" fill="none"/>`);
    const eggPool = S(`<path d="M50 6 C74 4 96 24 94 50 C96 76 74 96 50 94 C26 96 4 76 6 50 C4 24 26 4 50 6Z" fill="#ffd84a" opacity=".72" stroke="#f0b21c" stroke-width="2"/>
      <path d="M26 38 Q34 22 52 20" stroke="#fff6c2" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>`);
    const mochiBall = (c) => S(`<ellipse cx="50" cy="56" rx="43" ry="38" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="3"/>
      <ellipse cx="50" cy="51" rx="35" ry="28" fill="${sh(c, 0.3)}" opacity=".65"/>
      <path d="M27 42 Q35 29 53 29" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/>${spread(7, 231, 25, dot(['#ffffff'], 2))}`);
    const mochiW = mochiBall('#fbf7ef'), mochiP = mochiBall('#ffb0c8'), mochiG = mochiBall('#9fd468'), mochiY = mochiBall('#ffe07a');

    // Thai
    const cashewAt = (x, y, rot, k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${k})"><path d="M-11 1 C-12 -8 -4 -12 4 -10 C11 -8 13 0 10 6 C8 10 3 11 1 7 C0 4 -2 3 -5 5 C-8 7 -10 5 -11 1Z" fill="#f3dba8" stroke="#c99a52" stroke-width="2.2" stroke-linejoin="round"/><path d="M-7 -3 Q-4 -8 3 -8" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".7"/></g>`;
    const pineRice = blob('#f2c14e', spread(26, 237, 34, grain('#fff3c4')) + spread(5, 239, 28, dice(['#ffe680'], 11)) + spread(5, 241, 30, dot(['#5cbf45'], 3.8))
      + spread(3, 243, 24, shrimpArc) + spread(4, 245, 30, (x, y, rot) => cashewAt(x, y, rot, 0.62)));
    const canArt = (c, ch) => S(`<rect x="22" y="18" width="56" height="74" rx="8" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3"/>
      <ellipse cx="50" cy="19" rx="28" ry="7" fill="#d5dbe2" stroke="#8792a0" stroke-width="3"/>
      <path d="M23 32 H77 M23 80 H77" stroke="${sh(c, -0.18)}" stroke-width="3"/>${label(ch, 50, 56, 28)}`);
    // thin drizzled lines going back and forth across the roti
    const zig = (c, w, deg) => S(`<g transform="rotate(${deg} 50 50)" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round">${[0, 1, 2, 3, 4].map(i => `<path d="M${18 + (i % 2) * 4} ${22 + i * 14} Q34 ${16 + i * 14} 50 ${22 + i * 14} T${82 - (i % 2) * 4} ${22 + i * 14}"/>`).join('')}</g>`);
    const milkDrizzle = zig('#fffaf0', 4.4, -30), chocDrizzle = zig('#5a341c', 3.8, 30);
    const rotiDisc = (c, line) => S(`<circle cx="50" cy="50" r="46" fill="${c}" stroke="${sh(c, -0.16)}" stroke-width="2.5"/>
      <g fill="none" stroke="${line}" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M24 34 Q40 26 58 30"/><path d="M22 58 Q44 50 76 56"/><path d="M36 76 Q52 70 70 74"/></g>`);
    const rotiFold = S(`<rect x="12" y="12" width="76" height="76" rx="10" fill="#f6ead0" stroke="#d9c59a" stroke-width="3" transform="rotate(4 50 50)"/>
      <g fill="none" stroke="#dcc79a" stroke-width="3" stroke-linecap="round" transform="rotate(4 50 50)"><path d="M14 50 Q32 45 50 50 Q68 55 86 50"/><path d="M50 14 Q45 32 50 50 Q55 68 50 86"/></g>
      ${spread(6, 247, 28, (x, y, r, i) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${4 + i % 3}" ry="3" fill="#fff8e6" opacity=".8"/>`)}`);
    const rotiCut = S(`<g transform="rotate(4 50 50)">${[0, 1, 2].map(i => [0, 1, 2].map(j => `<rect x="${12 + i * 26}" y="${12 + j * 26}" width="24" height="24" rx="4" fill="#e9b25a" stroke="#b97a2a" stroke-width="2.5"/>
      <ellipse cx="${20 + i * 26 + (j % 2) * 6}" cy="${21 + j * 26}" rx="4" ry="2.6" fill="#c98a3a" opacity=".55"/>`).join('')).join('')}</g>`);
    const shellCut = '#e9dabb';
    const coconutTop = S(`<circle cx="50" cy="50" r="44" fill="#fffbf2" stroke="#c9bd9c" stroke-width="3"/>
      <path d="M18 56 Q28 66 42 61 Q55 73 69 63 Q79 61 84 50" fill="none" stroke="#e6dcc2" stroke-width="4" stroke-linecap="round"/>
      <path d="M27 37 Q35 22 54 20" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>`);
    const fibers = (cx, cy, r1, r2, n) => Array.from({ length: n }, (_, i) => { const a = i * 6.2832 / n + 0.1; return `<path d="M${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)} L${(cx + Math.cos(a + 0.08) * r2).toFixed(1)} ${(cy + Math.sin(a + 0.08) * r2).toFixed(1)}"/>`; }).join('');
    const ringDots = (cx, cy, rx, ry, n, rad) => Array.from({ length: n }, (_, i) => { const a = i * 6.2832 / n; return `<circle cx="${(cx + Math.cos(a) * rx).toFixed(1)}" cy="${(cy + Math.sin(a) * ry).toFixed(1)}" r="${rad}"/>`; }).join('');
    const coconutHalf = (inside) => S(`<circle cx="50" cy="52" r="47" fill="#7a4a28" stroke="#4f2e17" stroke-width="2.5"/><g stroke="#a06a3c" stroke-width="1.6" stroke-linecap="round">${fibers(50, 52, 42, 46, 26)}</g>
      <circle cx="50" cy="52" r="39" fill="#fffaf0" stroke="#e0d2b0" stroke-width="1.5"/><circle cx="50" cy="52" r="34" fill="${shellCut}"/>${inside}`);
    const mangoCubes = S(spread(7, 253, 26, dice(['#ffb829', '#ffc94d'], 13)));

    // Chinese
    const baoArt = (c, r, line) => S(`<ellipse cx="52" cy="58" rx="${r}" ry="${r * 0.92}" fill="#000" opacity=".1"/><circle cx="50" cy="52" r="${r}" fill="${c}" stroke="${line}" stroke-width="3"/>
      <g fill="none" stroke="${line}" stroke-width="2.6" stroke-linecap="round" opacity=".75">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * 0.785; return `<path d="M50 50 Q${(50 + Math.cos(a + 0.45) * r * 0.42).toFixed(1)} ${(50 + Math.sin(a + 0.45) * r * 0.42).toFixed(1)} ${(50 + Math.cos(a) * r * 0.7).toFixed(1)} ${(50 + Math.sin(a) * r * 0.7).toFixed(1)}"/>`; }).join('')}</g>
      <circle cx="50" cy="50" r="4.5" fill="${line}" opacity=".7"/><path d="M${50 - r * 0.56} ${50 - r * 0.16} Q${50 - r * 0.42} ${50 - r * 0.56} ${50 - r * 0.06} ${50 - r * 0.66}" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"/>`);
    const bao = baoArt('#fffdf7', 45, '#d3c7a8');
    const tartShell = (c) => {
      let sc = '';
      for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; sc += `<circle cx="${(50 + Math.cos(a) * 40).toFixed(1)}" cy="${(50 + Math.sin(a) * 40).toFixed(1)}" r="8" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="2"/>`; }
      return S(`${sc}<circle cx="50" cy="50" r="40" fill="${c}"/><circle cx="50" cy="50" r="32" fill="${sh(c, -0.12)}"/>`);
    };
    const custardTop = S(`<circle cx="50" cy="50" r="46" fill="#ffd23f" stroke="#e3a20f" stroke-width="2.5"/>
      ${spread(6, 255, 28, (x, y, r, i) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${7 + i % 3}" ry="${5 + i % 2}" fill="#c9741c" opacity=".5"/>`)}
      <path d="M24 38 Q32 22 52 20" stroke="#fff6c2" stroke-width="6" stroke-linecap="round" fill="none" opacity=".9"/>`);
    const eggTart = S(inner(tartShell('#e6a94f')) + put(custardTop, 18, 18, 0.64));
    const fortuneFold = S(`<path d="M6 64 Q8 20 50 16 Q92 20 94 64 Q86 74 74 68 Q62 56 50 56 Q38 56 26 68 Q14 74 6 64Z" fill="#e6a94f" stroke="#b5772a" stroke-width="3" stroke-linejoin="round"/>
      <path d="M26 68 Q38 56 50 56 Q62 56 74 68 Q64 82 50 84 Q36 82 26 68Z" fill="#c9852f" stroke="#b5772a" stroke-width="3" stroke-linejoin="round"/>
      <path d="M50 20 Q45 38 50 56" stroke="#b5772a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g transform="rotate(16 64 74)"><rect x="54" y="68" width="34" height="11" rx="1.5" fill="#fff" stroke="#cfc8b8" stroke-width="1.5"/><path d="M59 73.5 H82" stroke="#e23d2e" stroke-width="2.2" stroke-linecap="round"/></g>
      <path d="M18 46 Q24 32 40 28 M60 28 Q76 32 82 44" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".45"/>`);

    Object.assign(V, {
      // Japanese
      tofu: { s: 'thud', n: 'tofu', h: tofuArt },
      tofuCubes: { n: 'tofu', h: S(spread(8, 211, 28, tofuDice)) },
      miso: { s: 'splat', n: 'miso', h: jar('#d9a052', '#8a5a2b', '🫘'), d: { as: 'misoDollop' } },
      misoDollop: { h: dollop('#c98a3c') },
      wakame: { n: 'seaweed', h: S(spread(7, 213, 28, leaf(['#2f5a3b', '#3d6e47', '#24472e'], 1.1))) },
      misoSoup: { h: misoSoup },
      ketchupRice: { n: 'rice', h: blob('#e4573b', spread(26, 221, 34, grain('#f7a58b')) + spread(6, 223, 30, dot(['#6ccb4b'], 4)) + spread(5, 225, 28, dice(['#f3dcae'], 9))) },
      omuEgg: { s: 'thud', n: 'egg', h: disc('#ffd23f', '#ffe486', 34), r: eggPool },
      omuRice: { h: omuRice },
      omuBlanket: { h: omuBlanket },
      ketchupHeart: { h: ketchupHeart },
      omurice: { h: S(inner(omuRice) + put(omuBlanket, 6, 7, 0.88) + put(ketchupHeart, 29, 28, 0.42)) },
      riceFlour: { s: 'poof', n: 'rice flour', h: sack('#f7f3ea', '🍙'), d: { as: 'flourPile' } },
      mochiDough: { h: blob('#fffefa', swirl('#ece4d3') + '<path d="M60 24 Q74 28 80 42" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>'), r: blob('#eee7d8', swirl('#d9cfba') + spread(8, 229, 28, dot(['#fbf8f1'], 2.6))) },
      mochiWhite: { s: 'thud', h: mochiW },
      mochiPink: { s: 'thud', n: 'pink', h: mochiP },
      mochiGreen: { s: 'thud', n: 'green', h: mochiG },
      mochiYellow: { s: 'thud', n: 'yellow', h: mochiY },
      mochiPlate: { h: S(put(mochiG, 25, 2, 0.52) + put(mochiP, 2, 40, 0.52) + put(mochiW, 46, 42, 0.52)) },

      // Thai
      cashews: { s: 'shake', n: 'cashews', h: S(spread(5, 233, 22, (x, y, rot) => cashewAt(x, y, rot, 1.9))), d: { as: 'cashewBits' } },
      cashewBits: { n: 'cashews', h: S(spread(8, 235, 28, (x, y, rot) => cashewAt(x, y, rot, 1))) },
      pineappleRice: { s: 'thud', n: 'fried rice', h: pineRice },
      pineappleBoatDish: { h: S(`<g fill="#3f9d3a" stroke="#2c7a28" stroke-width="2" stroke-linejoin="round"><path d="M50 30 L36 2 L46 26Z"/><path d="M50 30 L64 2 L54 26Z"/><path d="M50 30 L50 0 L56 24 L44 24Z"/><path d="M48 32 L24 10 L42 32Z"/><path d="M52 32 L76 10 L58 32Z"/></g>
        <ellipse cx="50" cy="62" rx="42" ry="36" fill="#c98a2e" stroke="#8f5a16" stroke-width="2.5"/><g fill="#a26a1c">${ringDots(50, 62, 38.5, 32.5, 22, 1.8)}</g>
        <ellipse cx="50" cy="62" rx="35" ry="29" fill="#ffe066" stroke="#e6b422" stroke-width="2"/>${put(pineRice, 19, 36, 0.62)}`) },
      sweetMilk: { s: 'squirt', n: 'sweet milk', h: canArt('#5cb8ff', '🥛'), d: { as: 'sweetMilkDrizzle' } },
      sweetMilkDrizzle: { h: milkDrizzle },
      chocSauce: { s: 'squirt', n: 'chocolate sauce', h: bottle('#5a341c', '#e23d2e', '🍫'), d: { as: 'chocDrizzle' } },
      chocDrizzle: { h: chocDrizzle },
      rotiDisc: { n: 'dough', h: rotiDisc('#e9b25a', '#c98a3a'), r: rotiDisc('#f6ead0', '#e6d4ac') },
      rotiSquare: { s: 'thud', h: rotiCut, r: rotiFold },
      rotiPlate: { h: S(inner(rotiCut) + inner(milkDrizzle) + inner(chocDrizzle)) },
      coconutMix: { h: blob('#fbf6e6', swirl('#e6dcc2')) },
      coconutFrozen: { h: blob('#fffdf6', `<g fill="none" stroke="#e3dac4" stroke-width="4" stroke-linecap="round"><path d="M24 40 Q40 30 56 40"/><path d="M40 62 Q56 52 72 62"/><path d="M24 66 Q32 60 40 66"/></g>` + spread(9, 251, 30, dot(['#bfe3ff', '#ffffff'], 2.6))) },
      coconutScoop: { s: 'splat', n: 'coconut ice cream', h: scoopArt('#fffaf0'), d: { as: 'coconutScoopTop' } },
      coconutScoopTop: { h: coconutTop },
      mangoCubes: { n: 'mango', h: mangoCubes },
      coconutIceCream: { h: coconutHalf(put(coconutTop, 22, 22, 0.36) + put(coconutTop, 44, 26, 0.36) + put(coconutTop, 32, 44, 0.36) + put(S(spread(8, 143, 30, dot(['#d9a85a', '#b98238'], 3.6))), 22, 24, 0.56) + put(mangoCubes, 26, 30, 0.5)) },

      // Chinese
      baoBun: { s: 'thud', n: 'bun', h: bao, r: baoArt('#f2ecdd', 40, '#d6cbb0'), ar: 1 },
      baoPlate: { h: S(put(bao, 25, 2, 0.52) + put(bao, 2, 42, 0.52) + put(bao, 46, 44, 0.52)) },
      custardMix: { h: blob('#ffe08a', swirl('#f2c94c')) },
      custardBowl: { s: 'pour', n: 'custard', h: bowlOf('#ffe08a') },
      tartShell: { s: 'thud', h: tartShell('#e6a94f'), r: tartShell('#f6e6c0') },
      tartCustard: { h: custardTop, r: S(`<circle cx="50" cy="50" r="46" fill="#ffe9a0" stroke="#f3cf68" stroke-width="2.5"/><path d="M24 38 Q32 22 52 20" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/>`) },
      eggTarts: { h: S(put(eggTart, 25, 2, 0.52) + put(eggTart, 2, 42, 0.52) + put(eggTart, 46, 44, 0.52)) },
      fortuneDisc: { s: 'splat', n: 'cookie', h: disc('#e3a94e', '#ecbd6c', 36), r: disc('#f6e7c4', '#fbf0d8', 36) },
      fortunePaper: { s: 'pop', n: 'fortune', h: S(`<g transform="rotate(-14 50 50)"><rect x="6" y="36" width="88" height="28" rx="3" fill="#fff" stroke="#cfc8b8" stroke-width="2.5"/><g stroke="#e23d2e" stroke-width="3.4" stroke-linecap="round"><path d="M16 46 H72"/><path d="M16 55 H56"/></g></g>`) },
      fortuneCookie: { s: 'thud', h: fortuneFold },
    });
  }

  /* ---------- French, and more Cajun & Creole (red beans and rice, shrimp po' boy, king cake) ---------- */
  {
    // a strawberry and a blueberry, for the card pictures
    const berry = (x, y, k, r) => `<g transform="translate(${x} ${y}) rotate(${r || 0}) scale(${k})"><path d="M0 14 Q-14 3 -11 -6 Q-7 -12 0 -9 Q7 -12 11 -6 Q14 3 0 14Z" fill="#f0493a" stroke="#c22e22" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-7 -9 L-3 -14 L0 -10 L3 -14 L7 -9 L0 -6Z" fill="#3f9d2a" stroke="#2c7a1d" stroke-width="1.2" stroke-linejoin="round"/><g fill="#ffe08a"><circle cx="-4" cy="-2" r="1.3"/><circle cx="4" cy="-1" r="1.3"/><circle cx="0" cy="5" r="1.3"/><circle cx="-5" cy="5" r="1"/><circle cx="5" cy="5" r="1"/></g></g>`;
    const blue = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><circle r="7" fill="#4a5bd4" stroke="#2f3c9e" stroke-width="2"/><path d="M-2 -4 L0 -2 L2 -4" stroke="#2f3c9e" stroke-width="1.5" fill="none"/><circle cx="-3" cy="2" r="1.6" fill="#fff" opacity=".5"/></g>`;
    const lace = (pts, c) => pts.map((p, i) => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${3.5 + (i % 3)}" ry="${2.2 + (i % 2)}" transform="rotate(${i * 37} ${p[0]} ${p[1]})" fill="${c}" opacity=".5"/>`).join('');

    // crêpes
    const crepeArt = (c, spot) => S(`<circle cx="50" cy="50" r="47" fill="${c}" stroke="${sh(c, -0.16)}" stroke-width="2.5"/>
      ${spread(16, 201, 38, (x, y, r, i) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${3 + (i % 3)}" ry="${2 + (i % 2)}" transform="rotate(${r} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${spot}" opacity=".5"/>`)}
      <path d="M24 34 Q32 20 50 16" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".45"/>`);
    const crepeFolded = S(`<path d="M22 80 L22 12 A68 68 0 0 1 90 80Z" fill="#f0c873" stroke="#c98a3c" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 20 A60 60 0 0 1 82 80" fill="none" stroke="#dca452" stroke-width="3" stroke-linecap="round"/>
      ${lace([[34, 30], [48, 40], [62, 52], [40, 58], [56, 66], [72, 70], [32, 46], [46, 24], [66, 36], [30, 68]], '#c98a3c')}
      <path d="M28 70 L28 30" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>`);

    // croissants: a crescent of rolled-up dough, seen from above
    const croissantArt = (c, d) => S(`<path d="M5 60 Q8 40 21 30 Q33 11 50 10 Q67 11 79 30 Q92 40 95 60 Q87 59 79 53 Q66 43 50 43 Q34 43 21 53 Q13 59 5 60Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
      <g fill="none" stroke="${d}" stroke-width="2.6" stroke-linecap="round"><path d="M50 11 Q44 27 50 42"/><path d="M34 15 Q30 30 37 44"/><path d="M66 15 Q70 30 63 44"/><path d="M22 29 Q21 41 27 50"/><path d="M78 29 Q79 41 73 50"/><path d="M12 43 Q13 51 17 56"/><path d="M88 43 Q87 51 83 56"/></g>
      <path d="M39 17 Q48 13 58 15" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".5"/>`, '0 0 100 70');
    const croissantSheet = S(`<rect x="5" y="14" width="90" height="72" rx="8" fill="#f6e6c0" stroke="#dcc48e" stroke-width="3"/>
      <path d="M5 86 L20 14 L35 86 L50 14 L65 86 L80 14 L95 86" fill="none" stroke="#dcc48e" stroke-width="3" stroke-linejoin="round"/>
      <path d="M14 26 Q30 18 48 20" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/>`);

    // omelette
    const omeletteDisc = (c, spot) => S(`<circle cx="50" cy="50" r="46" fill="${c}" stroke="${sh(c, -0.18)}" stroke-width="2.5"/>
      ${spread(10, 205, 34, (x, y, r, i) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${5 + (i % 3)}" ry="${3 + (i % 2)}" fill="${spot}" opacity=".55"/>`)}
      <path d="M24 36 Q32 22 50 18" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/>`);
    const omeletteHalf = S(`<path d="M8 58 Q8 18 50 16 Q92 18 92 58 Q92 66 84 66 H16 Q8 66 8 58Z" fill="#ffd84a" stroke="#e0a520" stroke-width="3" stroke-linejoin="round"/>
      <path d="M13 61 H87" stroke="#f0b930" stroke-width="4" stroke-linecap="round"/>
      ${[[30, 36], [52, 30], [70, 40], [40, 50], [62, 52]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="6" ry="3.5" fill="#f5b52e" opacity=".6"/>`).join('')}
      <path d="M22 44 Q28 28 46 24" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/>`, '0 0 100 80');

    // quiche
    const quicheTop = (c, spot) => S(`<circle cx="50" cy="50" r="47" fill="${c}" stroke="${sh(c, -0.12)}" stroke-width="2"/>
      ${spread(12, 207, 36, (x, y, r, i) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${4 + (i % 3)}" ry="${3 + (i % 2)}" fill="${spot}" opacity=".55"/>`)}`);

    // ratatouille: round slices that roast in the oven
    const TSEEDS = [0, 72, 144, 216, 288].map(a => { const x = (50 + Math.cos(a * Math.PI / 180) * 18).toFixed(1), y = (50 + Math.sin(a * Math.PI / 180) * 18).toFixed(1); return `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.6" transform="rotate(${a} ${x} ${y})" fill="#ffe08a"/>`; }).join('');
    const ratCoin = (rim, inside, extra) => S(`<circle cx="50" cy="50" r="44" fill="${rim}" stroke="${sh(rim, -0.25)}" stroke-width="4"/><circle cx="50" cy="50" r="34" fill="${inside}"/>${extra || ''}
      <path d="M30 38 Q36 26 50 24" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".45"/>`);
    const tomSlice = (x, y, rot) => `<g ${at(x, y, rot)}><circle r="11" fill="#e8413a" stroke="#b92a22" stroke-width="1.5"/><circle r="7.5" fill="#ff8577"/><circle cx="-3" cy="-1.5" r="1.4" fill="#ffe08a"/><circle cx="3" cy="-1" r="1.4" fill="#ffe08a"/><circle cx="0" cy="3.5" r="1.4" fill="#ffe08a"/></g>`;
    const RAT = { z: ['#2f6e22', '#efe0a4'], e: ['#4a2266', '#ead2a0'], t: ['#c92f22', '#e8584a'] };

    // macarons: pink shells, seen from above on the tray and from the side when built
    const macTopView = (c, raw) => S(raw
      ? `<circle cx="50" cy="50" r="42" fill="${c}" stroke="${sh(c, -0.2)}" stroke-width="3"/><path d="M28 38 Q34 22 52 20" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".65"/>`
      : `<circle cx="50" cy="50" r="45" fill="${sh(c, 0.2)}" stroke="${sh(c, -0.25)}" stroke-width="2.5"/>${Array.from({ length: 18 }, (_, i) => { const a = i * 20 * Math.PI / 180; return `<circle cx="${(50 + Math.cos(a) * 41).toFixed(1)}" cy="${(50 + Math.sin(a) * 41).toFixed(1)}" r="2.6" fill="${sh(c, -0.25)}" opacity=".4"/>`; }).join('')}
      <circle cx="50" cy="50" r="37" fill="${c}" stroke="${sh(c, -0.18)}" stroke-width="2.5"/><path d="M30 40 Q36 26 52 24" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".45"/>`);
    const macFoot = (y, c) => `<rect x="8" y="${y}" width="184" height="16" rx="7" fill="${sh(c, 0.18)}" stroke="${sh(c, -0.25)}" stroke-width="2.5"/>${Array.from({ length: 18 }, (_, i) => `<circle cx="${17 + i * 10}" cy="${y + 8 + (i % 2 ? 2 : -2)}" r="2.6" fill="${sh(c, -0.25)}" opacity=".4"/>`).join('')}`;
    const macBottomArt = (c) => L(`<path d="M10 18 H190 Q192 60 100 60 Q8 60 10 18Z" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3" stroke-linejoin="round"/>${macFoot(4, c)}`, 64);
    const macTopArt = (c) => L(`<path d="M10 52 Q12 4 100 4 Q188 4 190 52Z" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M40 22 Q70 10 104 12" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".45"/>${macFoot(50, c)}`, 70);
    const macFillArt = (c) => L(`<path d="M16 6 Q100 0 184 6 Q192 13 184 20 Q100 26 16 20 Q8 13 16 6Z" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="3" stroke-linejoin="round"/>`, 26);
    const macWhole = (c, f) => L(`<g transform="translate(0 80)">${inner(macBottomArt(c))}</g><g transform="translate(8 60) scale(.92 1)">${inner(macFillArt(f))}</g>${inner(macTopArt(c))}`, 144);

    // éclairs, seen from above
    const eclairArt = (c, d) => S(`<rect x="6" y="6" width="188" height="48" rx="24" fill="${c}" stroke="${d}" stroke-width="3"/>
      <g stroke="${d}" stroke-width="3" stroke-linecap="round" opacity=".45"><path d="M34 20 H166"/><path d="M28 30 H172"/><path d="M34 40 H166"/></g>
      <path d="M34 14 H120" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>`, '0 0 200 60');
    const eclairChoc = S(`<rect x="16" y="8" width="168" height="32" rx="16" fill="#5a341c" stroke="#3b2010" stroke-width="3"/>
      <path d="M36 17 H130" stroke="#8a5a3c" stroke-width="5" stroke-linecap="round"/>`, '0 0 200 60');
    const eclairDone = S(inner(eclairArt('#d9963f', '#a8641f')) + inner(eclairChoc), '0 0 200 60');

    // red beans and rice
    const redBeans = blob('#8e3b2a', spread(10, 215, 32, bean('#6e1f17')) + spread(5, 217, 28, coin('#9c3b25', '#c4573a', 7)) + spread(7, 219, 32, dot(['#58c463', '#2f9e3f'], 3)));

    // shrimp po' boy
    const SHRIMP_C = 'M74 30 Q62 12 42 16 Q18 22 18 48 Q18 74 44 80 Q62 84 72 72';
    const poboyShrimp = (c, d) => S(`<path d="${SHRIMP_C}" fill="none" stroke="${d}" stroke-width="30" stroke-linecap="round"/><path d="${SHRIMP_C}" fill="none" stroke="${c}" stroke-width="24" stroke-linecap="round"/>
      ${[[70, 26], [60, 19], [48, 14], [36, 20], [26, 26], [22, 38], [16, 48], [24, 58], [20, 66], [32, 74], [42, 84], [52, 76], [62, 82], [30, 44]].map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${2 + (i % 2) * 0.6}" fill="${i % 3 ? d : sh(c, 0.3)}"/>`).join('')}
      <path d="M70 68 L94 62 L88 86Z" fill="#f0806a" stroke="#c9553f" stroke-width="2.5" stroke-linejoin="round"/>`);
    const cShrimp = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">
      <path d="M13 -9 Q2 -19 -10 -11 Q-20 -2 -12 9 Q-2 17 10 9" fill="none" stroke="#b87424" stroke-width="17" stroke-linecap="round"/>
      <path d="M13 -9 Q2 -19 -10 -11 Q-20 -2 -12 9 Q-2 17 10 9" fill="none" stroke="#dc9a3c" stroke-width="12" stroke-linecap="round"/>
      <circle cx="-8" cy="-6" r="1.8" fill="#b87424"/><circle cx="-6" cy="8" r="1.8" fill="#b87424"/><circle cx="4" cy="-12" r="1.8" fill="#f3c27a"/>
      <path d="M9 7 L23 3 L20 17Z" fill="#f0806a" stroke="#c9553f" stroke-width="2" stroke-linejoin="round"/></g>`;
    const poboyShrimpSide = L([28, 75, 122, 169].map((x, i) => cShrimp(x, 30 + (i % 2) * 2, 1.08)).join(''), 60);
    const poboyBottom = L(`<path d="M6 6 H194 Q198 6 196 14 Q190 34 160 36 H40 Q10 34 4 14 Q2 6 6 6Z" fill="#e2a14c" stroke="#a8641f" stroke-width="3" stroke-linejoin="round"/><rect x="12" y="8" width="176" height="8" rx="4" fill="#fbecc8"/>`, 40);
    const poboyTop = L(`<path d="M4 54 Q2 30 30 18 Q60 8 100 8 Q140 8 170 18 Q198 30 196 54 Q196 60 188 60 H12 Q4 60 4 54Z" fill="#e2a14c" stroke="#a8641f" stroke-width="3" stroke-linejoin="round"/>
      <rect x="12" y="50" width="176" height="8" rx="4" fill="#fbecc8"/>
      <g stroke="#f6d79a" stroke-width="6" stroke-linecap="round"><path d="M38 26 L54 18"/><path d="M78 19 L96 13"/><path d="M118 17 L136 13"/><path d="M156 22 L172 18"/></g>`, 62);

    // king cake: a braided ring, white icing, and purple, green and gold sugar
    const kingRing = (c, d) => S(`<circle cx="50" cy="50" r="31" fill="none" stroke="${d}" stroke-width="32"/><circle cx="50" cy="50" r="31" fill="none" stroke="${c}" stroke-width="27"/>
      ${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 50 50)" d="M50 7 Q58 19 50 31" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>`).join('')}
      <path d="M26 30 Q36 18 52 16" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".4"/>`);
    const kingIcing = S(`<circle cx="50" cy="50" r="31" fill="none" stroke="#e9e2d2" stroke-width="15"/><circle cx="50" cy="50" r="31" fill="none" stroke="#fffdf5" stroke-width="12"/>
      ${Array.from({ length: 12 }, (_, i) => { const a = i * 30 + 15, rr = i % 2 ? 39 : 23, x = (50 + Math.cos(a * Math.PI / 180) * rr).toFixed(1), y = (50 + Math.sin(a * Math.PI / 180) * rr).toFixed(1); return `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="5.4" transform="rotate(${a + 90} ${x} ${y})" fill="#fffdf5" stroke="#e9e2d2" stroke-width="1.2"/>`; }).join('')}`);
    const sugarPatch = (cs, seed) => S(spread(34, seed, 36, (x, y, r, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2.6 + (i % 3) * 0.7).toFixed(1)}" fill="${cs[i % cs.length]}"/>`));
    const KC = { p: ['#7b2fbe', '#9b4fde', '#5f1f9e'], g: ['#2f9e44', '#58c463', '#1e7a33'], y: ['#f0b400', '#ffd43b', '#d99a00'] };

    Object.assign(V, {
      // crêpes
      crepe: { s: 'thud', n: 'crêpe', h: crepeArt('#f0c873', '#c98a3c'), r: crepeArt('#fbf0d4', '#efdcae') },
      crepeFolded: { h: crepeFolded },
      crepeChocSauce: { s: 'squirt', n: 'chocolate sauce', h: bottle('#5a341c', '#e23d2e', '🍫'), d: { as: 'crepeChocDrizzle', at: 'center', w: 66 } },
      crepeChocDrizzle: { h: drizzle('#5a341c', 0.92) },
      crepePlate: { h: S(inner(crepeFolded) + put(drizzle('#5a341c', 0.92), 25, 22, 0.56) + berry(40, 68, 0.8, -14) + berry(55, 70, 0.8, 10) + berry(70, 70, 0.8, -4)) },

      // croissants
      croissantSheet: { h: croissantSheet },
      croissant: { s: 'thud', n: 'croissant', h: croissantArt('#e7a043', '#a8641f'), r: croissantArt('#f6e6c0', '#dcc48e') },
      croissantJam: { s: 'splat', n: 'jam', h: jar('#e23d2e', '#fff', '🍓'), d: { as: 'croissantJamDip' } },
      croissantJamDip: { h: dipArt('#d62f3a') },

      // French toast
      frenchToastMix: { h: blob('#f7d57a', swirl('#e8b84a') + spread(10, 203, 30, dot(['#a0612a'], 2.2))) },
      frenchToast: { s: 'thud', n: 'french toast', h: breadTop('#e9a54a', '#9a5a1c', true), r: breadTop('#fbe6a2', '#e0b25a') },
      frenchToastPlate: { h: S(put(breadTop('#e9a54a', '#9a5a1c', true), 2, 8, 0.66, -10) + put(breadTop('#e9a54a', '#9a5a1c', true), 30, 28, 0.66, 8)
        + put(drizzle('#b5651d', 0.88), 24, 24, 0.56) + spread(22, 229, 36, (x, y, r, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${1.6 + (i % 3) * 0.6}" fill="#fff" opacity=".92"/>`)
        + berry(74, 22, 1, 10) + berry(18, 76, 1, -14) + blue(82, 36, 1) + blue(28, 86, 1) + blue(86, 50, 0.9)) },

      // omelette
      omeletteEggs: { h: blob('#ffd84a', swirl('#f0b930')) },
      omeletteBowl: { s: 'pour', n: 'eggs', h: bowlOf('#ffd84a') },
      omeletteDisc: { h: omeletteDisc('#ffd84a', '#f5b52e'), r: omeletteDisc('#fff0a6', '#fde58a') },
      omeletteFolded: { h: omeletteHalf },
      omelettePlate: { h: S(put(omeletteHalf, -3, 4, 1.06) + `<g transform="translate(0 -8)">${spread(9, 231, 17, ringlet('#58b84a', '#d9f2c2', 2.6))}</g>`
        + `<g transform="translate(72 82)"><circle r="9" fill="#e8413a" stroke="#b92a22" stroke-width="2"/><circle r="6" fill="#ff8577"/></g><g transform="translate(88 76)"><circle r="8" fill="#e8413a" stroke="#b92a22" stroke-width="2"/><circle r="5.2" fill="#ff8577"/></g>`) },

      // quiche
      quicheMix: { h: blob('#fbd65a', swirl('#f0b930') + spread(9, 205, 30, dot(['#ffc933', '#f5b52e'], 3.4))) },
      quicheFill: { h: quicheTop('#f7c948', '#d9962f'), r: quicheTop('#fbe69a', '#f5d36e') },
      quiche: { h: S(inner(pieCrustArt('#e3ae5e')) + put(quicheTop('#f7c948', '#d9962f'), 14, 14, 0.72)
        + spread(5, 233, 24, leaf(['#3c9a3a', '#4fae44'], 0.7)) + spread(7, 235, 26, dice(['#f48c8c', '#f7a5a1'], 7))) },

      // ratatouille
      ratTomatoes: { n: 'tomato', h: S(spread(6, 209, 27, tomSlice)) },
      ratZucchini: { h: ratCoin(...RAT.z), r: ratCoin('#3f8a2e', '#eef5cf') },
      ratEggplant: { h: ratCoin(...RAT.e), r: ratCoin('#5b2f7a', '#f4eed6') },
      ratTomato: { h: ratCoin(...RAT.t, TSEEDS), r: ratCoin('#e8413a', '#ff8577', TSEEDS) },
      ratatouille: { h: S(`<circle cx="50" cy="50" r="48" fill="#ef6f5e" stroke="#c44b3c" stroke-width="2.5"/><circle cx="50" cy="50" r="41" fill="#dd4a30"/>
        ${[...Array(9)].map((_, k) => { const a = (-90 + k * 40) * Math.PI / 180, c = RAT['zet'[k % 3]]; return put(ratCoin(c[0], c[1], k % 3 === 2 ? TSEEDS : ''), (50 + Math.cos(a) * 27 - 10.5).toFixed(1), (50 + Math.sin(a) * 27 - 10.5).toFixed(1), 0.21); }).join('')}
        ${[...Array(3)].map((_, k) => { const a = (-90 + k * 120) * Math.PI / 180, c = RAT['zet'[k]]; return put(ratCoin(c[0], c[1], k === 2 ? TSEEDS : ''), (50 + Math.cos(a) * 10 - 10.5).toFixed(1), (50 + Math.sin(a) * 10 - 10.5).toFixed(1), 0.21); }).join('')}
        ${leaf(['#3f9d2a'], 0.6)(46, 48, -30, 0)}${leaf(['#58b84a'], 0.6)(55, 52, 40, 0)}`) },

      // macarons
      macAlmond: { s: 'poof', n: 'almond flour', h: sack('#f3e3c8', '🌰'), d: { as: 'flourPile' } },
      macPink: { s: 'pour', n: 'pink', h: bottle('#ff6fa8', '#fff', '🎨'), d: { as: 'macPinkDrops', at: 'center', w: 60 } },
      macPinkDrops: { h: S(spread(7, 211, 26, dot(['#ff6fa8', '#ff8fbb'], 6))) },
      macBatter: { h: blob('#ff9ec4', swirl('#f477a8')) },
      macBag: { s: 'squirt', n: 'pink batter', h: pipingBag('#ff9ec4') },
      macShell: { s: 'thud', n: 'macaron', h: macTopView('#ff9ec4'), r: macTopView('#ffb3d1', true) },
      macBottom: { h: macBottomArt('#ff9ec4'), ar: 0.32, sink: 0.06 },
      macTop: { h: macTopArt('#ff9ec4'), ar: 0.35, sink: 0.12 },
      macFillChoc: { h: macFillArt('#6b3f22'), ar: 0.13, sink: 0.2 },
      macFillCream: { h: macFillArt('#fff6e0'), ar: 0.13, sink: 0.2 },
      macFillJam: { h: macFillArt('#d62f3a'), ar: 0.13, sink: 0.2 },
      macarons: { h: S(put(macWhole('#9be3b5', '#fff6e0'), 3, 54, 0.235) + put(macWhole('#ffe17a', '#6b3f22'), 50, 54, 0.235) + put(macWhole('#ff9ec4', '#d62f3a'), 26.5, 20, 0.235)) },

      // éclairs
      eclairBag: { s: 'squirt', n: 'dough', h: pipingBag('#f6e6c0') },
      eclair: { s: 'thud', n: 'éclair', h: eclairArt('#d9963f', '#a8641f'), r: eclairArt('#f6e6c0', '#dcc48e') },
      eclairChoc: { h: eclairChoc },
      eclairs: { h: S(put(eclairDone, 4, 22, 0.46, -10) + put(eclairDone, 6, 52, 0.46, -10)) },

      // red beans and rice
      redBeansBag: { s: 'shake', n: 'red beans', h: sack('#c0392b', '🫘'), d: { as: 'redBeanPile' } },
      redBeanPile: { h: S(spread(11, 213, 28, bean('#9c2f25'))) },
      redBeansBroth: { h: fill('#9a4a32', 0.92, spread(6, 237, 32, dot(['#b8604a', '#7a3424'], 4))) },
      redBeans: { n: 'red beans', h: redBeans },
      redBeansRice: { h: S(inner(redBeans) + put(riceMound, 28, 26, 0.44) + spread(6, 131, 34, ringlet('#58b84a', '#d9f2c2', 3))) },

      // shrimp po' boy
      poboyShrimp: { s: 'thud', n: 'shrimp', h: poboyShrimp('#dc9a3c', '#b87424'), r: poboyShrimp('#f3e2ba', '#e3c88f') },
      poboyShrimpSide: { h: poboyShrimpSide, ar: 0.3, sink: 0.3 },
      poboyLoaf: { s: 'thud', n: 'bread', h: S(`<g transform="rotate(-32 50 50)"><rect x="2" y="32" width="96" height="36" rx="18" fill="#e2a14c" stroke="#a8641f" stroke-width="3"/>
        <g stroke="#f6d79a" stroke-width="4" stroke-linecap="round"><path d="M20 42 L28 58"/><path d="M38 42 L46 58"/><path d="M56 42 L64 58"/><path d="M74 42 L82 58"/></g></g>`) },
      poboyBottom: { h: poboyBottom, ar: 0.2, sink: 0.06 },
      poboyTop: { h: poboyTop, ar: 0.31, sink: 0.1 },
      poboySauce: { s: 'squirt', n: 'sauce', h: bottle('#f2a65a', '#fff', '🦐'), d: { as: 'poboySauceSide' } },
      poboySauceSide: { h: wavy('#f2a65a'), ar: 0.14, sink: 0.3 },
      poboy: { h: S(put(poboyBottom, 4, 72, 0.46) + put(wavy('#f2a65a'), 4, 68, 0.46) + put(V.lettuceSide.h, 4, 61, 0.46) + put(V.tomatoSide.h, 4, 58, 0.46) + put(poboyShrimpSide, 4, 38, 0.46) + put(poboyTop, 4, 17, 0.46)) },

      // king cake
      kingCakeRing: { s: 'thud', n: 'king cake', h: kingRing('#d9963f', '#a8641f'), r: kingRing('#f3e3bd', '#dcc48e') },
      kingIcingBag: { s: 'squirt', n: 'icing', h: pipingBag('#fffdf5') },
      kingIcing: { h: kingIcing },
      kcPurple: { s: 'shake', n: 'purple sugar', h: shaker('#f3e9ff', '#7b2fbe', KC.p), d: { as: 'kcPurpleSugar' } },
      kcGreen: { s: 'shake', n: 'green sugar', h: shaker('#eaffea', '#2f9e44', KC.g), d: { as: 'kcGreenSugar' } },
      kcGold: { s: 'shake', n: 'gold sugar', h: shaker('#fff8dc', '#f0b400', KC.y), d: { as: 'kcGoldSugar' } },
      kcPurpleSugar: { h: sugarPatch(KC.p, 223) },
      kcGreenSugar: { h: sugarPatch(KC.g, 225) },
      kcGoldSugar: { h: sugarPatch(KC.y, 227) },
      kingCake: { h: S(inner(kingRing('#d9963f', '#a8641f')) + inner(kingIcing)
        + 'pgypgy'.split('').map((k, i) => { const a = (-90 + i * 60) * Math.PI / 180; return put(sugarPatch(KC[k], 223 + i), (50 + Math.cos(a) * 31 - 14).toFixed(1), (50 + Math.sin(a) * 31 - 14).toFixed(1), 0.28); }).join('')) },
    });
  }

  /* ---------- Italian, and more Tex-Mex (burrito, guacamole, churros) ---------- */
  {
    const tubOf = (c, lid, ch) => S(`<path d="M22 32 H78 L72 88 Q71 94 65 94 H35 Q29 94 28 88Z" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="16" y="20" width="68" height="15" rx="7" fill="${lid}" stroke="${sh(lid, -0.25)}" stroke-width="3"/>${label(ch, 50, 63, 26)}`);
    // a flat strip with wavy long edges, centred on 0 0 (lasagna noodles)
    const ruffle = (w, h, c) => {
      const n = Math.max(2, Math.round(w / 12)), s = w / n;
      let d = `M${-w / 2} ${-h / 2}`;
      for (let i = 0; i < n; i++) d += ` q${(s / 2).toFixed(2)} -4 ${s.toFixed(2)} 0`;
      d += ` L${w / 2} ${h / 2}`;
      for (let i = 0; i < n; i++) d += ` q${(-s / 2).toFixed(2)} 4 ${(-s).toFixed(2)} 0`;
      return `<path d="${d}Z" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="2.5" stroke-linejoin="round"/>`;
    };
    // a lumpy little blob of radius r (ricotta, cream)
    const blobAt = (x, y, r, c, rot) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot || 0}) scale(${(r / 40).toFixed(3)})" d="M0 -38 C22 -40 40 -20 38 2 C40 24 20 40 0 38 C-22 40 -40 22 -38 0 C-40 -22 -22 -36 0 -38Z" fill="${c}" stroke="${sh(c, -0.16)}" stroke-width="${(90 / r).toFixed(1)}"/>`;
    // a square with a crimped (scalloped) edge, for ravioli
    const scallop = (x0, y0, size, n) => {
      const s = (size / n).toFixed(2), r = (size / n / 2).toFixed(2);
      let d = `M${x0} ${y0}`;
      for (let i = 0; i < n; i++) d += ` a${r} ${r} 0 0 1 ${s} 0`;
      for (let i = 0; i < n; i++) d += ` a${r} ${r} 0 0 1 0 ${s}`;
      for (let i = 0; i < n; i++) d += ` a${r} ${r} 0 0 1 -${s} 0`;
      for (let i = 0; i < n; i++) d += ` a${r} ${r} 0 0 1 0 -${s}`;
      return d + 'Z';
    };
    const basilAt = (x, y, rot, k) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M0 -14 Q11 -8 9 4 Q6 13 0 15 Q-6 13 -9 4 Q-11 -8 0 -14Z" fill="#3f9d3a" stroke="#2c7a2a" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -10 V12" stroke="#8ad46f" stroke-width="1.6" stroke-linecap="round"/></g>`;
    const rad = (a) => a * Math.PI / 180;
    const tomSlice = (x, y, r) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="${r}" fill="#ef4434" stroke="#c22e22" stroke-width="${(r * 0.1).toFixed(1)}"/><circle r="${(r * 0.74).toFixed(1)}" fill="#ff6e5e"/>
      ${[30, 150, 270].map(a => { const cx = (Math.cos(rad(a)) * r * 0.42).toFixed(1), cy = (Math.sin(rad(a)) * r * 0.42).toFixed(1); return `<ellipse cx="${cx}" cy="${cy}" rx="${(r * 0.2).toFixed(1)}" ry="${(r * 0.12).toFixed(1)}" transform="rotate(${a + 90} ${cx} ${cy})" fill="#ffd9a0"/>`; }).join('')}<circle r="${(r * 0.15).toFixed(1)}" fill="#ffb0a3"/></g>`;
    const mozzAt = (x, y, r) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="${r}" fill="#fffdf6" stroke="#d6ccb4" stroke-width="${(r * 0.08).toFixed(1)}"/>
      <path d="M${(r * 0.15).toFixed(1)} ${(r * 0.7).toFixed(1)} Q${(r * 0.62).toFixed(1)} ${(r * 0.5).toFixed(1)} ${(r * 0.72).toFixed(1)} ${(r * 0.05).toFixed(1)}" stroke="#ede4cf" stroke-width="${(r * 0.14).toFixed(1)}" stroke-linecap="round" fill="none"/></g>`;
    const ring8 = (r) => [0, 1, 2, 3, 4, 5, 6, 7].map(k => [50 + Math.cos(rad(k * 45 - 90)) * r, 50 + Math.sin(rad(k * 45 - 90)) * r]);

    // lasagna
    const lasagnaLayer = (c) => S([18, 49, 80].map(y => `<g transform="translate(50 ${y})">${ruffle(94, 29, c)}</g>`).join(''));
    const lasagnaBands = [[0, 0.13, '#f2c14e'], [0.13, 0.3, '#d9472b'], [0.3, 0.42, '#f6d98a'], [0.42, 0.56, '#fffaf0'], [0.56, 0.7, '#d9472b'], [0.7, 0.82, '#f6d98a'], [0.82, 1, '#c9402a']];
    const face = (x0, y0, x1, y1, dark) => lasagnaBands.map(b => `<path d="M${x0} ${(y0 + 44 * b[0]).toFixed(1)} L${x1} ${(y1 + 44 * b[0]).toFixed(1)} L${x1} ${(y1 + 44 * b[1]).toFixed(1)} L${x0} ${(y0 + 44 * b[1]).toFixed(1)}Z" fill="${dark ? sh(b[2], -0.12) : b[2]}"/>`).join('');
    const lasagnaSliceArt = S(`<ellipse cx="52" cy="88" rx="40" ry="7" fill="#c9402a" opacity=".3"/>
      ${face(12, 32, 50, 46)}${face(50, 46, 90, 34, true)}
      <path d="M12 32 L50 46 L90 34 L90 78 L50 90 L12 76Z" fill="none" stroke="#9c3a22" stroke-width="2.5" stroke-linejoin="round"/><path d="M50 46 V90" stroke="#9c3a22" stroke-width="2" opacity=".5"/>
      <path d="M12 32 L52 20 L90 34 L50 46Z" fill="#f5c84e" stroke="#c98a2e" stroke-width="2.5" stroke-linejoin="round"/>
      <g fill="#d98f2e" opacity=".6"><ellipse cx="36" cy="31" rx="5" ry="2.6"/><ellipse cx="64" cy="34" rx="6" ry="3"/><ellipse cx="54" cy="25" rx="4" ry="2.2"/></g>
      <path d="M22 50 Q20 58 23 63" stroke="#d9472b" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M74 46 Q76 52 73 56" stroke="#c03c24" stroke-width="3.5" stroke-linecap="round" fill="none"/>`);
    const lasagnaTop = S(`<rect x="2" y="2" width="96" height="93" rx="12" fill="#dd4a30"/>
      <path d="M8 10 Q26 4 50 8 Q74 4 92 10 Q98 30 93 50 Q98 72 91 88 Q70 95 50 90 Q28 95 9 88 Q3 70 7 50 Q2 28 8 10Z" fill="#f6cd58" stroke="#e0a83a" stroke-width="2.5"/>
      <g fill="#d98f2e" opacity=".55">${[[24, 24, 7, 4], [64, 18, 6, 3.5], [78, 44, 8, 4.5], [40, 52, 7, 4], [22, 72, 6, 3.5], [62, 74, 9, 5], [84, 78, 5, 3]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${p[2]}" ry="${p[3]}"/>`).join('')}</g>
      <g fill="#ffe89a" opacity=".85">${[[44, 26], [58, 44], [30, 40], [74, 60], [46, 76], [18, 56]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.2"/>`).join('')}</g>`);

    // ravioli
    const raviArt = (c) => S(`<path d="${scallop(12, 12, 76, 6)}" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="21" y="21" width="58" height="58" rx="8" fill="none" stroke="${sh(c, -0.14)}" stroke-width="2.2" stroke-dasharray="3 4"/>
      <circle cx="50" cy="50" r="20" fill="${sh(c, 0.35)}"/><path d="M38 44 Q42 34 54 34" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"/>`);
    const raviSheetArt = S(`<rect x="4" y="4" width="92" height="92" rx="6" fill="#f8ecc4" stroke="#dfc88e" stroke-width="2.5"/>${spread(10, 211, 36, dot(['#fffaf0'], 1.6))}<path d="M14 18 Q30 10 48 12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>`);
    const raviTopArt = S(`<rect x="4" y="4" width="92" height="92" rx="6" fill="#f8ecc4" stroke="#dfc88e" stroke-width="2.5"/>
      <g stroke="#e0c98e" stroke-width="2.5" stroke-dasharray="4 3"><path d="M50 6 V94"/><path d="M6 50 H94"/></g>
      ${[[29, 29], [71, 29], [29, 71], [71, 71]].map(p => `<circle cx="${p[0] + 1.5}" cy="${p[1] + 2.5}" r="13" fill="#e3cd92"/><circle cx="${p[0]}" cy="${p[1]}" r="13" fill="#fbf3da"/><path d="M${p[0] - 7} ${p[1] - 3} Q${p[0] - 4} ${p[1] - 9} ${p[0] + 3} ${p[1] - 9}" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`).join('')}`);

    // fettuccine Alfredo
    const ribbonNest = (c, n) => {
      let a = '';
      for (let i = 0; i < (n || 7); i++) a += `<ellipse cx="50" cy="50" rx="${38 - (i % 3) * 7}" ry="${21 - (i % 2) * 6}" transform="rotate(${i * 26 + 10} 50 50) translate(${(i % 3) - 1} ${(i % 2) * 2})"/>`;
      return `<circle cx="50" cy="50" r="36" fill="${c}" opacity=".9"/><g fill="none" stroke="${sh(c, -0.2)}" stroke-width="9.5">${a}</g><g fill="none" stroke="${c}" stroke-width="6.6">${a}</g><g fill="none" stroke="${sh(c, 0.4)}" stroke-width="1.4" opacity=".8">${a}</g>`;
    };
    const parmWedge = S(`<path d="M10 70 L84 32 L90 70Z" fill="#f7e3a1" stroke="#c9a24a" stroke-width="3" stroke-linejoin="round"/>
      <path d="M10 70 H90 V82 H10Z" fill="#efd58a" stroke="#c9a24a" stroke-width="3" stroke-linejoin="round"/><path d="M84 32 L90 70 V82" fill="none" stroke="#b5873a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
      <g fill="#e2c574">${[[40, 62], [56, 58], [70, 50], [64, 64], [28, 66], [78, 62]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.8"/>`).join('')}</g><path d="M22 66 L58 48" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>`);
    const alfredoArt = S(`<path d="M50 8 C74 6 94 26 92 50 C94 74 74 94 50 92 C26 94 6 74 8 50 C6 26 26 8 50 8Z" fill="#fbf0d4" stroke="#e8d6a8" stroke-width="2.5"/>
      ${ribbonNest('#f6dd99', 8)}<path d="M24 40 Q40 30 54 40 T80 44 M22 62 Q36 54 52 64 T78 62" stroke="#fffaf0" stroke-width="6" stroke-linecap="round" fill="none" opacity=".9"/>
      ${spread(10, 231, 34, dot(['#5a4a3a'], 1.4))}${spread(8, 233, 32, leaf(['#3f9d3a', '#58b84a'], 0.45))}`);

    // minestrone
    const minestroneBits = spread(9, 215, 32, elbow('#f6d46a')) + spread(5, 217, 30, bean('#8a4b2d')) + spread(4, 219, 28, coin('#ff9a3c', '#ffb866', 6)) + spread(4, 221, 30, coin('#3f8a2e', '#eef5cf', 6)) + spread(4, 223, 26, dice(['#f0493a'], 8));

    // calzone
    const calzoneArt = (c, baked) => S(`<path d="M9 54 Q3 54 5 45 Q13 7 50 5 Q87 7 95 45 Q97 54 91 54Z" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M12 46 Q18 14 50 12 Q82 14 88 46" fill="none" stroke="${sh(c, -0.2)}" stroke-width="6" stroke-dasharray="1.5 5.5" stroke-linecap="round"/>
      <g stroke="${sh(c, -0.35)}" stroke-width="3" stroke-linecap="round"><path d="M36 33 L42 26"/><path d="M48 33 L54 26"/><path d="M60 33 L66 26"/></g>
      ${baked ? `<g fill="${sh(c, -0.2)}" opacity=".55"><ellipse cx="25" cy="42" rx="5" ry="3"/><ellipse cx="75" cy="40" rx="6" ry="3.5"/><ellipse cx="52" cy="45" rx="4" ry="2.5"/></g>` : ''}
      <path d="M22 34 Q30 18 46 16" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".35"/>`, '0 0 100 60');

    // caprese
    const capreseRing = (r, w) => ring8(r).map((p, k) => (k % 2 ? mozzAt(p[0], p[1], w) : tomSlice(p[0], p[1], w))).join('');
    const mozzBall = S(`<path d="M50 14 C74 14 90 32 88 56 C88 78 70 92 50 92 C28 92 12 78 12 56 C10 32 26 14 50 14Z" fill="#fffdf6" stroke="#d6ccb4" stroke-width="3"/>
      <path d="M44 16 Q48 4 58 6 Q62 12 56 16" fill="#fffdf6" stroke="#d6ccb4" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M30 80 Q50 88 72 78" stroke="#ece3cd" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M70 30 Q80 42 80 56" stroke="#f3ecdd" stroke-width="5" stroke-linecap="round" fill="none"/>`);
    const capreseOil = S(`<path d="M20 34 Q34 18 48 32 T76 34 Q88 46 74 56 T44 62 Q26 66 28 78 Q42 88 62 80" fill="none" stroke="#c9b53a" stroke-width="4.5" stroke-linecap="round" opacity=".8"/><circle cx="30" cy="48" r="4" fill="#c9b53a" opacity=".7"/><circle cx="66" cy="46" r="3.5" fill="#c9b53a" opacity=".7"/>`);

    // focaccia
    const focacciaArt = (c) => {
      let dim = '';
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) dim += `<ellipse cx="${16 + i * 17 + (j % 2) * 4}" cy="${17 + j * 16.5}" rx="3.6" ry="2.8" fill="${sh(c, -0.2)}"/>`;
      return S(`<rect x="5" y="6" width="90" height="88" rx="15" fill="${c}" stroke="${sh(c, -0.24)}" stroke-width="3"/>${dim}<path d="M14 18 Q32 10 58 12" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".35"/>`);
    };
    const rosemaryAt = (x, y, rot, k) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M0 -30 V30" stroke="#6b4f2a" stroke-width="2.6" stroke-linecap="round"/>
      ${[-24, -16, -8, 0, 8, 16, 24].map(v => `<ellipse cx="-6" cy="${v}" rx="7" ry="2.2" transform="rotate(28 -6 ${v})" fill="#4f7d3a"/><ellipse cx="6" cy="${v + 3}" rx="7" ry="2.2" transform="rotate(-28 6 ${v + 3})" fill="#5f9446"/>`).join('')}</g>`;
    const oliveAt = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#2e2a2a" stroke-width="${(r * 0.6).toFixed(1)}"/><path d="M${x - r * 0.6} ${y - r * 0.5} Q${x - r * 0.2} ${y - r * 0.95} ${x + r * 0.35} ${y - r * 0.8}" stroke="#7a7070" stroke-width="${(r * 0.22).toFixed(1)}" stroke-linecap="round" fill="none"/>`;

    // cannoli (seen from the side; the shell, the cream and the toppings line up when they share a spot and width)
    const CN = '0 0 200 64';
    const cannoliShellArt = S(`<path d="M34 10 L166 10 Q178 32 166 54 L34 54 Q22 32 34 10Z" fill="#dda04e" stroke="#a8692a" stroke-width="3" stroke-linejoin="round"/>
      <g fill="#c4813a" opacity=".75">${[[52, 22], [70, 40], [90, 24], [108, 44], [126, 20], [144, 38], [60, 46], [118, 32], [84, 50], [150, 48]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="5" ry="3"/>`).join('')}</g>
      <ellipse cx="34" cy="32" rx="9" ry="22" fill="#7a4a22" stroke="#a8692a" stroke-width="3"/><ellipse cx="166" cy="32" rx="9" ry="22" fill="#e9b468" stroke="#a8692a" stroke-width="3"/>
      <path d="M52 17 H148" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>`, CN);
    const cannoliCreamArt = S(`<g fill="#fffaf0" stroke="#e3dccb" stroke-width="2.5" stroke-linejoin="round"><path d="M40 8 Q20 4 13 18 Q4 32 13 46 Q20 60 40 56 Q30 32 40 8Z"/><path d="M160 8 Q180 4 187 18 Q196 32 187 46 Q180 60 160 56 Q170 32 160 8Z"/></g>
      <path d="M16 22 Q20 14 28 13 M172 13 Q180 14 184 22" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`, CN);
    const atEnds = (fn) => S([[19, 1], [181, -1]].map(e => fn(e[0], e[1])).join(''), CN);
    const cannoliChocArt = atEnds((x) => [[-5, -12], [2, -4], [-4, 6], [3, 15], [-1, -20], [5, 8]].map(p => `<rect x="${x + p[0] - 3.5}" y="${32 + p[1] - 3.2}" width="7" height="6.4" rx="2.2" fill="#4a2a14"/>`).join(''));
    const cannoliNutArt = atEnds((x) => [[-5, -12], [2, -3], [-4, 7], [3, 16], [0, -21], [5, 6]].map((p, i) => `<rect x="${x + p[0] - 3.5}" y="${32 + p[1] - 3}" width="7" height="6" rx="2" fill="${i % 2 ? '#7cb342' : '#9ccc5a'}" stroke="#5a8a2a" stroke-width=".8"/>`).join(''));
    const cannoliCherryArt = atEnds((x, s) => `<circle cx="${x - s * 2}" cy="32" r="9" fill="#e5352b" stroke="#b3221a" stroke-width="2"/><path d="M${x - s * 2 - 4} 28 Q${x - s * 2 - 2} 25 ${x - s * 2 + 1} 26" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".8"/>`);
    const pistachioArt = S([[30, 40, -20], [62, 34, 25], [44, 64, 10], [72, 64, -30], [24, 70, 40]].map(p => `<g transform="translate(${p[0]} ${p[1]}) rotate(${p[2]})"><ellipse rx="15" ry="10" fill="#e9d6ad" stroke="#b89a62" stroke-width="2.5"/><path d="M-9 -2 Q0 -9 9 -2 Q0 4 -9 -2Z" fill="#8cc152" stroke="#5a8a2a" stroke-width="1.5"/></g>`).join(''));

    // burrito
    const BAND = 'M8 15 Q8 5 30 6 Q50 3 70 6 Q92 5 92 15 Q92 25 70 24 Q50 27 30 24 Q8 25 8 15Z';
    const band = (c, extra) => S(`${c ? `<path d="${BAND}" fill="${c}" stroke="${sh(c, -0.16)}" stroke-width="2"/>` : ''}${extra || ''}`, '0 0 100 30');
    const inBand = (n, seed, fn) => { const r = rng(seed); let o = ''; for (let i = 0; i < n; i++) o += fn(16 + r() * 68, 9 + r() * 12, Math.round(r() * 360), i); return o; };
    const burritoArt = S(`<rect x="6" y="8" width="88" height="36" rx="18" fill="#f3dca6" stroke="#c9953f" stroke-width="3"/>
      <path d="M70 9 Q60 26 72 43" fill="none" stroke="#c9953f" stroke-width="2.5"/>
      <g fill="#d9a85a" opacity=".7"><ellipse cx="24" cy="30" rx="5" ry="3"/><ellipse cx="44" cy="20" rx="4" ry="2.5"/><ellipse cx="56" cy="34" rx="5" ry="3"/><ellipse cx="84" cy="24" rx="4" ry="2.5"/></g>
      <path d="M18 18 H58" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>`, '0 0 100 52');
    const burritoHalf = (x, y, r, dx) => `<g transform="translate(${x} ${y})">
      <path d="M0 0 L${dx} -6" stroke="#c9953f" stroke-width="${2 * r + 5}" stroke-linecap="round"/><path d="M0 0 L${dx} -6" stroke="#f3dca6" stroke-width="${2 * r}" stroke-linecap="round"/>
      <circle r="${r}" fill="#f3dca6" stroke="#c9953f" stroke-width="2.5"/><circle r="${r * 0.8}" fill="#fffdf6"/>
      <ellipse cx="${-r * 0.28}" cy="${r * 0.3}" rx="${r * 0.34}" ry="${r * 0.25}" fill="#8a4b2d"/>
      ${[[0.28, -0.3], [0.42, 0.05], [0.1, -0.5], [0.5, -0.18]].map(p => `<circle cx="${(p[0] * r).toFixed(1)}" cy="${(p[1] * r).toFixed(1)}" r="${(r * 0.11).toFixed(1)}" fill="#6a3d24"/>`).join('')}
      <g stroke="#ffc933" stroke-width="2.4" stroke-linecap="round">${[[-0.5, -0.2, -0.3, -0.4], [0.1, 0.4, 0.35, 0.3], [-0.1, -0.15, 0.12, -0.05]].map(p => `<path d="M${(p[0] * r).toFixed(1)} ${(p[1] * r).toFixed(1)} L${(p[2] * r).toFixed(1)} ${(p[3] * r).toFixed(1)}"/>`).join('')}</g>
      ${[[-0.45, -0.45, '#e0452f'], [0.05, 0.55, '#e0452f'], [-0.55, 0.05, '#58b84a'], [0.55, 0.38, '#58b84a']].map(p => `<rect x="${(p[0] * r - 2.2).toFixed(1)}" y="${(p[1] * r - 2.2).toFixed(1)}" width="4.4" height="4.4" rx="1.2" fill="${p[2]}"/>`).join('')}
      <path d="M${(-r * 0.62).toFixed(1)} ${(r * 0.3).toFixed(1)} A${(r * 0.62).toFixed(1)} ${(r * 0.62).toFixed(1)} 0 1 1 ${(r * 0.5).toFixed(1)} ${(r * 0.4).toFixed(1)}" stroke="#ead19a" stroke-width="2.2" fill="none"/></g>`;
    const burritoCutArt = S(burritoHalf(30, 36, 19, -10) + burritoHalf(70, 36, 19, 10), '0 0 100 64');

    // guacamole
    const guacBits = spread(7, 251, 30, dice(['#f0493a'], 7)) + spread(6, 253, 32, dice(['#f6eafa'], 6)) + spread(8, 255, 32, leaf(['#3f9d3a'], 0.45));
    const guacServeArt = S(`<circle cx="50" cy="52" r="46" fill="#5f6670"/><circle cx="50" cy="50" r="46" fill="#8d939c" stroke="#5f6670" stroke-width="3"/>
      ${spread(12, 259, 42, dot(['#6f767f', '#a9aeb5'], 1.8))}<path d="M14 50 C14 28 30 14 50 14 C72 14 86 30 86 50 C86 72 70 86 50 86 C28 86 14 72 14 50Z" fill="#8fcf58" stroke="#6aa83a" stroke-width="2.5"/>
      ${spread(6, 261, 24, dice(['#f0493a'], 6))}${spread(5, 263, 26, dice(['#f6eafa'], 5))}${spread(6, 265, 26, leaf(['#3f9d3a'], 0.4))}<path d="M28 38 Q34 26 48 24" stroke="#c9ee9f" stroke-width="5" stroke-linecap="round" fill="none"/>`);

    // churros
    const churroArt = (c) => S(`<rect x="6" y="6" width="188" height="34" rx="15" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3"/>
      <g stroke="${sh(c, -0.2)}" stroke-width="3" stroke-linecap="round"><path d="M18 14 H182"/><path d="M14 23 H186"/><path d="M18 32 H182"/></g>
      <g stroke="${sh(c, 0.3)}" stroke-width="1.8" stroke-linecap="round" opacity=".8"><path d="M20 18.5 H180"/><path d="M20 27.5 H180"/></g>`, '0 0 200 46');
    const sugarSpecks = (n, seed, R) => spread(n, seed, R, (x, y, rot, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2 + (i % 3) * 0.6).toFixed(1)}" fill="${['#fff', '#b5651d', '#fff8ec', '#8a4510'][i % 4]}" opacity=".95"/>`);

    Object.assign(V, {
      // Italian: shared bits
      ricotta: { s: 'splat', n: 'ricotta', h: tubOf('#fffdf6', '#e23d2e', '🧀'), d: { as: 'ricottaBlob' } },
      ricottaBlob: { h: S(blobAt(50, 50, 40, '#fffdf6') + '<path d="M34 40 q5 -5 10 0 M54 58 q5 -5 10 0 M36 64 q4 -4 8 0 M58 34 q4 -4 8 0" stroke="#e6dfcd" stroke-width="3" fill="none" stroke-linecap="round"/>') },
      mozzarella: { s: 'thud', n: 'mozzarella', h: mozzBall },
      parmesan: { s: 'shake', n: 'parmesan', h: parmWedge, d: { as: 'parm' } },
      capreseBasil: { h: S(basilAt(50, 50, 20, 2.6)) },
      // lasagna
      lasagnaNoodle: { s: 'thud', n: 'noodles', h: S(`<g transform="translate(50 28) rotate(-8)">${ruffle(84, 20, '#f3df9c')}</g><g transform="translate(50 50) rotate(5)">${ruffle(84, 20, '#f6e6ad')}</g><g transform="translate(50 72) rotate(-3)">${ruffle(84, 20, '#f3df9c')}</g>`) },
      lasagnaLayer: { h: lasagnaLayer('#f4d47c'), r: lasagnaLayer('#f6e6ad') },
      lasagnaSauce: { h: S(`<rect x="2" y="2" width="96" height="93" rx="12" fill="#dd4a30" stroke="#b9341f" stroke-width="2"/>${spread(9, 205, 38, dot(['#c2371f', '#f06a4f'], 4))}<path d="M14 22 Q30 10 54 12" stroke="#ff9a85" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/>`) },
      ricottaDollops: { h: S(spread(9, 207, 34, (x, y, rot, i) => blobAt(x, y, 9 + (i % 3), '#fffdf6', rot))) },
      lasagnaCheese: { h: lasagnaTop, r: S(spread(30, 209, 40, stick('#fff4d0', 18, 4.4))) },
      lasagnaSlice: { s: 'thud', n: 'lasagna', h: lasagnaSliceArt },
      lasagna: { h: S(inner(lasagnaSliceArt) + basilAt(54, 27, -25, 0.62)) },
      // ravioli
      raviSheet: { s: 'thud', n: 'pasta', h: raviSheetArt },
      raviTop: { h: raviTopArt },
      raviolo: { s: 'thud', n: 'ravioli', h: raviArt('#f6dc8a'), r: raviArt('#f8edc8') },
      ravioli: { h: S(`${inner(sauceDiscArt('#dd4a30'))}${[[31, 32], [69, 32], [31, 68], [69, 68]].map(p => put(raviArt('#f6dc8a'), p[0] - 18, p[1] - 18, 0.36)).join('')}${spread(16, 229, 34, stick('#fffbe6', 9, 3.4))}${basilAt(50, 50, 20, 0.75)}`) },
      // fettuccine Alfredo
      fettuccineBox: { s: 'shake', n: 'noodles', h: box('#3b5bdb', '🍝'), d: { as: 'fettuccine', raw: true } },
      fettuccine: { n: 'noodles', h: S(ribbonNest('#f6dc8a')), r: S(ribbonNest('#f3e6b8')) },
      alfredo: { h: alfredoArt },
      alfredoChicken: { s: 'thud', n: 'chicken', h: S(`<g transform="rotate(-20 50 50)"><rect x="12" y="32" width="76" height="36" rx="14" fill="#eab86c" stroke="#b9803a" stroke-width="3"/><g stroke="#8a5a2b" stroke-width="4.5" stroke-linecap="round" opacity=".75"><path d="M30 37 L23 63"/><path d="M47 37 L40 63"/><path d="M64 37 L57 63"/><path d="M80 38 L74 61"/></g><path d="M22 42 H52" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/></g>`) },
      // minestrone
      minestroneBroth: { h: fill('#d9622b', 0.93, spread(6, 213, 32, dot(['#ef8a54', '#b9481c'], 4))) },
      minestrone: { h: fillPic('#d9622b', minestroneBits) },
      // calzone
      calzone: { s: 'thud', h: calzoneArt('#e2a24a', true), r: calzoneArt('#f6e6c0'), ar: 0.6 },
      calzoneDip: { h: dipArt('#dd4a30') },
      calzonePlate: { h: S(put(calzoneArt('#e2a24a', true), 2, 18, 0.93, -6) + put(dipArt('#dd4a30'), 64, 64, 0.34)) },
      // caprese salad
      capreseTomatoes: { n: 'tomato', h: S(spread(5, 235, 24, (x, y) => tomSlice(x, y, 15))) },
      capreseTomato: { h: S(tomSlice(50, 50, 44)) },
      mozzSlices: { n: 'mozzarella', h: S(spread(5, 237, 24, (x, y) => mozzAt(x, y, 15))) },
      mozzSlice: { h: S(mozzAt(50, 50, 44)) },
      capreseOil: { h: capreseOil },
      caprese: { h: S(capreseRing(27, 14.5) + [[60, 26, 30], [74, 60, 120], [40, 74, 200], [26, 40, 290]].map(p => basilAt(p[0], p[1], p[2], 0.55)).join('') + basilAt(45, 50, -40, 0.75) + basilAt(56, 48, 35, 0.75)) },
      // focaccia
      focacciaDough: { h: S(`<rect x="5" y="6" width="90" height="88" rx="15" fill="#f6e6c0" stroke="#dcc48e" stroke-width="3"/><path d="M14 18 Q32 10 58 12" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/>`) },
      focaccia: { h: focacciaArt('#e6ad55'), r: focacciaArt('#f6e6c0') },
      focacciaTomatoes: { n: 'tomatoes', h: S(`${[[32, 62], [66, 60], [50, 34]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="19" fill="#ef4434" stroke="#c22e22" stroke-width="3"/><path d="M${p[0] - 9} ${p[1] - 6} Q${p[0] - 6} ${p[1] - 12} ${p[0]} ${p[1] - 12}" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".6"/><path d="M${p[0]} ${p[1] - 18} l-6 -5 M${p[0]} ${p[1] - 18} l6 -5 M${p[0]} ${p[1] - 18} v-7" stroke="#3f9d2a" stroke-width="3" stroke-linecap="round"/>`).join('')}`) },
      focacciaTomato: { h: S(tomSlice(50, 50, 44)) },
      olives: { n: 'olives', h: S([[34, 40, 18], [64, 36, 16], [48, 64, 18], [74, 66, 15], [24, 68, 14]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${p[2]}" ry="${p[2] * 0.8}" fill="#2e2a2a" stroke="#141212" stroke-width="2"/><ellipse cx="${p[0] - p[2] * 0.35}" cy="${p[1] - p[2] * 0.35}" rx="${p[2] * 0.3}" ry="${p[2] * 0.18}" fill="#8a8080" transform="rotate(-30 ${p[0] - p[2] * 0.35} ${p[1] - p[2] * 0.35})"/>`).join('')) },
      focacciaOlive: { h: S(oliveAt(50, 50, 30)) },
      rosemary: { n: 'rosemary', h: S(rosemaryAt(50, 50, 25, 1.45)) },
      focacciaRosemary: { h: S(rosemaryAt(50, 50, 0, 1.5)) },
      focacciaCard: { h: S(inner(focacciaArt('#e6ad55')) + [[28, 30], [70, 26], [50, 58], [24, 74], [76, 72]].map(p => tomSlice(p[0], p[1], 7.5)).join('') + [[48, 28], [30, 52], [72, 50], [52, 80]].map(p => oliveAt(p[0], p[1], 4.5)).join('') + rosemaryAt(62, 42, 30, 0.42) + rosemaryAt(38, 70, -40, 0.42) + spread(14, 267, 40, dot(['#ffffff'], 1.5))) },
      // cannoli
      cannoliCream: { h: blob('#fffaf0', spread(10, 239, 30, dot(['#b5651d', '#8a4510'], 2.2))) },
      cannoliShell: { s: 'thud', n: 'shells', h: cannoliShellArt, ar: 0.32 },
      cannoliBag: { s: 'squirt', n: 'cream', h: pipingBag('#fffaf0'), d: { as: 'cannoliFill' } },
      cannoliFill: { h: cannoliCreamArt, ar: 0.32 },
      cannoliChoc: { h: cannoliChocArt, ar: 0.32 },
      cannoliNuts: { h: cannoliNutArt, ar: 0.32 },
      cannoliCherry: { h: cannoliCherryArt, ar: 0.32 },
      cannoliPistachios: { s: 'shake', n: 'pistachios', h: pistachioArt },
      cannoli: { h: S([[4, 16, 8], [4, 50, -6]].map(p => `<g transform="translate(${p[0]} ${p[1]}) rotate(${p[2]} 46 15) scale(.46)">${inner(cannoliShellArt)}${inner(cannoliCreamArt)}${inner(cannoliChocArt)}</g>`).join('') + spread(26, 269, 40, (x, y, rot, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.8 + (i % 3) * 0.5).toFixed(1)}" fill="#fff"/>`)) },

      // Tex-Mex: burrito
      burritoRice: { h: band('#fffdf6', inBand(18, 241, grain('#efe8d6'))) },
      burritoBeans: { h: band('#8a4b2d', inBand(9, 243, (x, y, rot) => `<ellipse ${at(x, y, rot)} rx="6" ry="4" fill="#6e3a20" stroke="#4f2814" stroke-width="1.2"/>`)) },
      burritoBeef: { h: band('#9a5a35', inBand(12, 245, (x, y, r, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${3 + (i % 3) * 0.8}" fill="#6a3d24" stroke="#4f2c18" stroke-width="1.2"/>`)) },
      burritoCheese: { h: band(null, inBand(14, 247, stick('#ffd24d', 15, 3.4))) },
      burrito: { s: 'thud', n: 'burrito', h: burritoArt, ar: 0.52 },
      burritoCut: { h: burritoCutArt, ar: 0.64 },
      burritoPlate: { h: S(put(burritoCutArt, 0, 6, 1) + put(dollop('#e0452f'), 12, 64, 0.3) + put(dollop('#8fcf58'), 58, 64, 0.3)) },
      // guacamole and chips
      guacAvocado: { n: 'avocado', h: S(spread(7, 249, 27, (x, y, rot) => `<rect ${at(x, y, rot)} x="-7.5" y="-7" width="15" height="14" rx="4" fill="#b8dc72" stroke="#6f9a3a" stroke-width="1.6"/><rect ${at(x, y, rot)} x="-3.5" y="-3" width="7" height="6" rx="2" fill="#d9ef9a"/>`)) },
      guacMash: { h: blob('#8fcf58', guacBits) },
      guacServe: { s: 'thud', n: 'guacamole', h: guacServeArt },
      guacChips: { h: S([[2, 4, 0.42], [56, 4, 0.42], [2, 56, 0.42], [56, 56, 0.42]].map(p => put(V.tortillaChips.h, p[0], p[1], p[2])).join('') + put(guacServeArt, 21, 21, 0.58)) },
      // churros
      churroBag: { s: 'squirt', n: 'dough', h: pipingBag('#f3e3bd') },
      churro: { s: 'thud', h: churroArt('#d9913a'), r: churroArt('#f3e3bd'), ar: 0.23 },
      churroSugar: { s: 'shake', n: 'cinnamon sugar', h: shaker('#f3e1c7', '#b5651d', ['#8a4510', '#ffffff', '#b5651d']), d: { as: 'churroDust', at: 'center', w: 92 } },
      churroDust: { h: S(sugarSpecks(44, 257, 42)) },
      churroChoc: { s: 'splat', n: 'chocolate sauce', h: dipArt('#5a341c') },
      churros: { h: S([[4, 14, 16], [8, 34, 6], [4, 54, -4]].map(p => put(churroArt('#d9913a'), p[0], p[1], 0.33, p[2])).join('') + `<g transform="translate(-8 -8)">${sugarSpecks(16, 271, 28)}</g>` + put(dipArt('#5a341c'), 60, 60, 0.36)) },
    });
  }

  /* ---------- Indian food, and more Filipino food (pandesal, champorado) ---------- */
  {
    const cup = (c, extra) => S(`<circle cx="50" cy="50" r="42" fill="#fff" stroke="#d9d2c5" stroke-width="3"/><circle cx="50" cy="50" r="32" fill="${c}" stroke="${sh(c, -0.2)}" stroke-width="2.5"/>${extra || ''}
      <path d="M32 44 Q38 32 52 32" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/>`);
    const ball = (c) => S(`<circle cx="50" cy="52" r="40" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3"/>
      <path d="M28 44 Q32 28 50 22" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".4"/><circle cx="66" cy="34" r="4.5" fill="#fff" opacity=".35"/>`);
    const lentil = (x, y, rot, i) => `<ellipse ${at(x, y, rot)} rx="3.6" ry="3" fill="${['#f28c28', '#f5a142', '#e9762b'][i % 3]}" stroke="#c9601a" stroke-width=".8"/>`;
    const crisp = (x, y, rot, i) => `<path ${at(x, y, rot)} d="M-8 3 Q0 -7 8 3 Q0 -1 -8 3Z" fill="${i % 2 ? '#b8692a' : '#9a5320'}" stroke="#6e3511" stroke-width="1" stroke-linejoin="round"/>`;
    const putc = (svg, cx, cy, k, rot) => `<g transform="translate(${cx} ${cy}) rotate(${rot || 0}) scale(${k}) translate(-50 -50)">${inner(svg)}</g>`;
    const leaves = (n, seed, R, k) => spread(n, seed, R, leaf(['#3f9d2a', '#58b84a'], k));

    // butter chicken
    const bcChunk = chunk('#f2b27a');
    const bcSwirl = '<path d="M26 42 Q40 30 58 40 Q70 50 62 62 Q54 70 44 64" fill="none" stroke="#fff4e2" stroke-width="5" stroke-linecap="round" opacity=".9"/>';
    const butterChicken = blob('#e5762f', put(bcChunk, 16, 18, 0.27) + put(bcChunk, 54, 20, 0.25) + put(bcChunk, 24, 54, 0.27) + put(bcChunk, 58, 56, 0.24) + bcSwirl + leaves(4, 233, 30, 0.55));
    const butterChickenBowl = S(inner(fill('#e5762f', 1)) + put(bcChunk, 10, 40, 0.26) + put(bcChunk, 34, 62, 0.26) + put(bcChunk, 62, 60, 0.24) + put(bcChunk, 14, 16, 0.22)
      + '<path d="M30 46 Q44 36 58 46 Q66 54 58 60" fill="none" stroke="#fff4e2" stroke-width="5" stroke-linecap="round" opacity=".9"/>' + put(riceMound, 46, 6, 0.46) + leaves(4, 234, 34, 0.55));

    // naan
    const naanArt = (c, cooked) => S(`<path d="M50 4 C64 4 88 30 91 56 C94 82 74 96 50 96 C26 96 6 82 9 56 C12 30 36 4 50 4Z" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="3"/>
      ${[[40, 34, -20], [58, 44, 15], [34, 58, 5], [64, 66, -10], [46, 80, 25], [28, 76, -30], [72, 50, 40], [50, 60, -5], [52, 24, 10]].map((p, i) => `<ellipse ${at(p[0], p[1], p[2])} rx="${4.5 + (i % 3) * 1.4}" ry="${2.8 + (i % 2)}" fill="${cooked ? (i % 3 ? '#c27a2c' : '#7a4416') : '#fff'}" opacity="${cooked ? 0.8 : 0.65}"/>`).join('')}
      <path d="M30 46 Q34 28 48 14" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".4"/>`);
    const naanDone = naanArt('#ecc27a', true);

    // samosas
    const samosaArt = (c) => S(`<path d="M50 8 Q57 8 61 17 L91 75 Q96 88 82 89 H18 Q4 88 9 75 L39 17 Q43 8 50 8Z" fill="${c}" stroke="${sh(c, -0.26)}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M50 14 Q47 50 51 86" stroke="${sh(c, -0.2)}" stroke-width="3" stroke-linecap="round" fill="none" opacity=".55"/>
      <g fill="none" stroke="${sh(c, -0.24)}" stroke-width="2.4" stroke-linecap="round">${[16, 26, 36, 64, 74, 84].map(x => `<path d="M${x} 87 L${x + 2} 81"/>`).join('')}</g>
      <g fill="${sh(c, -0.12)}">${[[40, 62], [60, 54], [52, 72], [68, 76], [32, 78], [54, 38]].map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${1.8 + (i % 2)}"/>`).join('')}</g>
      <path d="M33 56 Q37 38 45 26" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".45"/>`);
    const samosaDone = samosaArt('#e2a34a');
    const mintChutney = cup('#5fb14a', spread(6, 261, 18, dot(['#3f8a2e'], 2)));

    // dal
    const dalSmooth = (extra) => fillPic('#f4c53f', '<path d="M22 40 Q36 30 50 40 T78 40 M26 62 Q40 52 54 62 T80 62" fill="none" stroke="#f9dc7a" stroke-width="5" stroke-linecap="round"/>' + spread(12, 241, 36, lentil) + (extra || ''));

    // biryani
    const rice3 = (n, seed, R) => spread(n, seed, R, (x, y, rot, i) => grain(['#fffdf6', '#ffd34d', '#fffdf6', '#ffb347'][i % 4])(x, y, rot));
    const biryani = S(`<circle cx="50" cy="50" r="48" fill="#fff6e0" stroke="#e9c983" stroke-width="2.5"/>
      <path d="M8 44 Q24 16 50 24 Q62 44 42 56 Q20 64 8 44Z" fill="#ffd34d" opacity=".8"/><path d="M58 62 Q80 52 90 64 Q86 88 64 90 Q50 82 58 62Z" fill="#ffa94d" opacity=".75"/>
      ${rice3(72, 221, 45)}${put(chunk('#d9893f'), 14, 22, 0.25)}${put(chunk('#d9893f'), 56, 48, 0.25)}${put(chunk('#d9893f'), 24, 60, 0.23)}${put(chunk('#d9893f'), 58, 14, 0.2)}
      ${spread(9, 223, 40, crisp)}${leaves(4, 225, 36, 0.5)}`);
    const eggCut = S(`<ellipse cx="50" cy="50" rx="33" ry="42" fill="#fffdf6" stroke="#d9d0bc" stroke-width="3"/><circle cx="50" cy="54" r="18" fill="#ffb81f" stroke="#f09a0b" stroke-width="2.5"/>`);

    // mango lassi
    const mangoWedge = S(`<path d="M8 66 Q50 4 92 66 Q50 48 8 66Z" fill="#ffb829" stroke="#e58a0b" stroke-width="4" stroke-linejoin="round"/>
      <path d="M24 56 Q50 26 76 56" fill="none" stroke="#ffe08a" stroke-width="4" stroke-linecap="round"/>
      <path d="M50 30 Q60 10 78 12 Q72 30 50 30Z" fill="#58b84a" stroke="#3f9d2a" stroke-width="2.5" stroke-linejoin="round"/>`, '0 0 100 74');

    // dosa
    const dosaArt = (c, lace) => S(`<circle cx="50" cy="50" r="47" fill="${c}" stroke="${sh(c, -0.18)}" stroke-width="2.5"/>
      ${spread(30, 229, 41, (x, y, rot, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${1.5 + (i % 3) * 0.9}" fill="none" stroke="${lace}" stroke-width="1.5" opacity=".8"/>`)}
      <path d="M22 36 Q30 20 50 15" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".4"/>`);
    const dosaRoll = S(`<rect x="6" y="6" width="182" height="48" rx="22" fill="#dfa04a" stroke="#a5651f" stroke-width="3"/>
      ${[[28, 20, 10, 4.5], [52, 41, 8, 4], [80, 19, 11, 4.5], [108, 40, 9, 4], [134, 20, 10, 4], [160, 41, 8, 3.5], [70, 30, 5, 3], [150, 31, 5, 3]].map(e => `<ellipse cx="${e[0]}" cy="${e[1]}" rx="${e[2]}" ry="${e[3]}" fill="#b8722a" opacity=".5"/>`).join('')}
      ${[[40, 30], [96, 28], [120, 26], [176, 26], [62, 20], [142, 40]].map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${1.8 + (i % 2)}" fill="none" stroke="#9a5a1e" stroke-width="1.4" opacity=".8"/>`).join('')}
      <path d="M22 14 H150" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>
      <ellipse cx="187" cy="30" rx="10" ry="24" fill="#eab35a" stroke="#a5651f" stroke-width="3"/><path d="M187 16 Q197 30 187 44 Q180 30 187 22" fill="none" stroke="#a5651f" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="187" cy="31" rx="4" ry="9" fill="#f2c64a"/>`, '0 0 200 60');
    const coconutChutney = cup('#f5f0de', spread(8, 253, 20, dot(['#3f9d2a', '#3b2416'], 2)));
    const sambar = cup('#d9772b', spread(5, 255, 18, dice(['#ff9a3c', '#f0493a'], 6)) + spread(3, 257, 18, leaf(['#3f9d2a'], 0.4)));
    const tomatoChutney = cup('#d8432b', spread(6, 259, 18, dot(['#f06a4f'], 2.4)));

    // gulab jamun
    const jamun = ball('#7d3514');
    const JAMUN_AT = [[32, 34], [68, 34], [50, 56], [31, 74], [69, 74]];

    // pandesal
    const pandesalArt = (c, crumbs) => S(`<ellipse cx="50" cy="54" rx="42" ry="34" fill="${c}" stroke="${sh(c, -0.32)}" stroke-width="3.5"/>
      ${crumbs ? spread(22, 265, 30, (x, y, rot, i) => `<circle cx="${x.toFixed(1)}" cy="${(54 + (y - 50) * 0.72).toFixed(1)}" r="${1.5 + (i % 3) * 0.6}" fill="${['#f3d9a0', '#9a5a1e', '#fbe7c0'][i % 3]}"/>`) : ''}
      <path d="M24 46 Q32 30 54 27" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".4"/>`);
    const pandesalDone = pandesalArt('#d48b38', true);

    // champorado
    const tablea = S(`${[72, 55, 38].map(y => `<path d="M16 ${y} V${y + 9} A34 11 0 0 0 84 ${y + 9} V${y}Z" fill="#4a2512" stroke="#2e160a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="${y}" rx="34" ry="11" fill="#6b3a1f" stroke="#2e160a" stroke-width="3"/><ellipse cx="50" cy="${y}" rx="18" ry="5" fill="none" stroke="#8a5534" stroke-width="2.5"/>`).join('')}`);
    let spiral = 'M50 50';
    for (let t = 0.4; t < 4.6 * Math.PI; t += 0.25) spiral += ` L${(50 + Math.cos(t) * 2.6 * t).toFixed(1)} ${(50 + Math.sin(t) * 2.6 * t).toFixed(1)}`;
    const milkSpiral = `<path d="${spiral}" fill="none" stroke="#fffdf2" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>`;
    const champGrains = spread(30, 271, 40, grain('#7b4a2c'));

    Object.assign(V, {
      // Indian pantry
      masala: { s: 'shake', n: 'spices', h: shaker('#ffe1c2', '#d9480f', ['#e8590c', '#c2410c', '#f59f00', '#8a3a12']), d: { as: 'specksRed', at: 'center', w: 80 } },
      turmeric: { s: 'shake', n: 'turmeric', h: shaker('#fff3c4', '#e8a000', ['#f2b705', '#e8a000', '#ffcf33']), d: { as: 'turmericSpecks', at: 'center', w: 80 } },
      turmericSpecks: { h: specks(['#f2b705', '#e8a000', '#ffcf33'], 22) },
      lentils: { s: 'poof', n: 'lentils', h: S(inner(sack('#f2d2a2', '')) + spread(10, 273, 11, (x, y, rot, i) => lentil(x, y + 14, rot, i))), d: { as: 'lentilPile' } },
      lentilPile: { h: S(spread(26, 275, 30, lentil)) },

      // butter chicken
      bcSauce: { h: fill('#d9462b', 0.72, spread(6, 5, 34, dot(['#c2371f', '#f06a4f'], 4))) },
      bcCream: { h: drizzle('#fffaf0', 0.95) },
      butterChicken: { n: 'butter chicken', h: butterChicken },
      butterChickenBowl: { h: butterChickenBowl },

      // naan
      naan: { s: 'thud', n: 'naan', h: naanDone, r: naanArt('#f7ecd2', false) },
      naanButter: { h: puddle('#ffe36b', 0.55) },
      naanCard: { h: S(putc(naanDone, 36, 50, 0.72, -32) + putc(naanDone, 62, 52, 0.72, 26) + spread(9, 277, 26, leaf(['#3f9d2a', '#58b84a'], 0.45))) },

      // samosas
      samosaMix: { s: 'splat', n: 'filling', h: blob('#efc24a', spread(9, 217, 30, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#6ccb4b" stroke="#3f9d2a" stroke-width="1.5"/>`) + spread(8, 219, 32, dot(['#d98e1a', '#b5470f'], 2.4))) },
      samosa: { s: 'thud', n: 'samosa', h: samosaDone, r: samosaArt('#f6e6c2') },
      mintChutney: { h: mintChutney },
      samosaPlate: { h: S(put(samosaDone, 6, 8, 0.5, -6) + put(samosaDone, 46, 4, 0.5, 8) + put(samosaDone, 20, 44, 0.5, 2) + put(mintChutney, 62, 56, 0.36)) },

      // dal
      dalCook: { h: fill('#f2c230', 0.96, spread(26, 235, 40, lentil) + spread(5, 237, 30, dice(['#f0493a', '#ff6b5b'], 8)) + spread(4, 239, 30, arcs('#b983c9', '#f6eafa'))) },
      dal: { n: 'dal', h: dalSmooth() },
      dalBowl: { h: dalSmooth(leaves(7, 243, 30, 0.6)) },

      // biryani
      biryaniRice: { n: 'rice', h: S(`<circle cx="50" cy="50" r="46" fill="#fffaf0" stroke="#e6dcc6" stroke-width="2.5"/>${spread(50, 245, 42, grain('#efe6d2'))}`) },
      biryani: { n: 'biryani', h: biryani },
      biryaniOnions: { s: 'shake', n: 'crispy onions', h: S(spread(18, 227, 32, crisp)) },
      biryaniPlate: { h: S(put(biryani, 6, 6, 0.88) + put(eggCut, 56, 46, 0.32) + put(eggCut, 22, 54, 0.28) + spread(7, 279, 30, crisp)) },

      // mango lassi
      lassiMango: { h: L(`${[10, 48, 86, 124, 162].map((x, i) => `<rect x="${x}" y="${6 + (i % 2) * 3}" width="30" height="28" rx="9" fill="#ffb829" stroke="#e58a0b" stroke-width="3"/><rect x="${x + 6}" y="${11 + (i % 2) * 3}" width="12" height="5" rx="2.5" fill="#ffe08a"/>`).join('')}`, 40), ar: 0.2, sink: 0.06 },
      lassiYogurt: { h: L('<path d="M6 16 Q28 2 52 10 T100 8 T148 10 T194 14 L194 50 Q194 54 190 54 H10 Q6 54 6 50Z" fill="#fffdf8" stroke="#e6dfcc" stroke-width="3" stroke-linejoin="round"/>', 58), ar: 0.29, sink: 0.1 },
      lassiMixed: { h: S(`<rect x="4" y="4" width="92" height="118" rx="10" fill="#ffcc4d" stroke="#eaa21e" stroke-width="3"/>
        <path d="M16 34 Q40 16 60 38 T84 50 M14 84 Q36 66 56 88 T86 98" stroke="#fff3c4" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>
        <g fill="#ff9f1c">${[[26, 60], [68, 72], [40, 104], [72, 26]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3"/>`).join('')}</g>`, '0 0 100 126'), ar: 1.26 },
      lassiTop: { h: mangoWedge, ar: 0.74 },
      lassiGlass: { h: S(`<path d="M60 4 L50 40" stroke="#ff8fb3" stroke-width="6" stroke-linecap="round"/>
        <path d="M28 34 H72 L66 90 Q65 96 59 96 H41 Q35 96 34 90Z" fill="#ffcc4d" stroke="#e8a01c" stroke-width="3" stroke-linejoin="round"/>
        <path d="M29 35 H71 L70 43 Q50 49 30 43Z" fill="#fff3c4" opacity=".9"/><path d="M36 50 L39 86" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>${put(mangoWedge, 52, 16, 0.34)}`) },

      // dosa
      dosaCrepe: { n: 'dosa', h: dosaArt('#e8b45a', '#b9752a'), r: dosaArt('#f8f2e2', '#e6dcc4') },
      dosaPotato: { s: 'splat', n: 'potato', h: bowlOf('#f2c64a'), d: { as: 'dosaFilling' } },
      dosaFilling: { h: blob('#f2c64a', spread(10, 247, 30, dot(['#3b2416'], 2)) + spread(5, 249, 28, leaf(['#3f9d2a'], 0.5)) + spread(4, 251, 26, arcs('#b983c9', '#f6eafa'))) },
      dosaRoll: { n: 'dosa', h: dosaRoll, ar: 0.3 },
      coconutChutney: { s: 'splat', n: 'coconut chutney', h: coconutChutney },
      sambar: { s: 'splat', n: 'sambar', h: sambar },
      tomatoChutney: { s: 'splat', n: 'tomato chutney', h: tomatoChutney },
      dosaPlate: { h: S(`<g transform="translate(50 38) rotate(-10) scale(.47) translate(-100 -30)">${inner(dosaRoll)}</g>` + put(coconutChutney, 12, 56, 0.36) + put(sambar, 52, 58, 0.36)) },

      // gulab jamun
      jamunBall: { s: 'thud', n: 'dough', h: jamun, r: ball('#f6e6c4') },
      jamunSyrup: { s: 'pour', n: 'syrup', h: jar('#f0b13a', '#e8590c', '🍯'), d: { as: 'jamunSyrupFill', at: 'fill' } },
      jamunSyrupFill: { h: fill('#f2b441', 0.88) },
      gulabJamun: { h: fillPic('#f2b441', JAMUN_AT.map(p => put(jamun, p[0] - 14, p[1] - 14, 0.28)).join('') + spread(8, 263, 36, dot(['#8fcf58'], 2.4))) },

      // Filipino: pandesal
      pandesal: { s: 'thud', n: 'dough', h: pandesalDone, r: pandesalArt('#f0d8a6', false) },
      pandesalCrumbs: { h: S(spread(80, 267, 46, (x, y, rot, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${0.9 + (i % 3) * 0.45}" fill="${['#e0a85a', '#b9772e', '#f3d9a0'][i % 3]}"/>`)) },
      pandesalBasket: { h: S(put(pandesalDone, 4, 34, 0.5) + put(pandesalDone, 46, 38, 0.5) + put(pandesalDone, 24, 8, 0.5)) },

      // Filipino: champorado
      champChoc: { s: 'thud', n: 'chocolate', h: tablea, d: { as: 'champChocMelt' } },
      champChocMelt: { h: puddle('#4a2512', 0.9) },
      champCook: { h: fill('#6e3b1e', 0.95, spread(44, 269, 40, grain('#94643f'))) },
      champFill: { h: fill('#64351b', 0.98, champGrains) },
      champMilk: { h: S(milkSpiral) },
      champoradoBowl: { h: fillPic('#64351b', champGrains + milkSpiral) },
    });
  }

  /* ---------- pots, pans, plates ----------
     box = [left%, top%, size%] of the square where food goes */
  const A = (inner) => `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" overflow="visible">${inner}</svg>`;
  function flames(cx, cy, r) {
    let o = '';
    for (let i = 0; i < 12; i++) {
      o += `<g transform="rotate(${i * 30 + 8} ${cx} ${cy})"><g class="fl" style="animation-delay:${-(i % 5) * 0.13}s;transform-origin:${cx}px ${cy - r + 4}px">
        <path d="M${cx - 20} ${cy - r + 8} Q${cx} ${cy - r - 62} ${cx + 20} ${cy - r + 8}Z" fill="#ff8a1f"/><path d="M${cx - 11} ${cy - r + 8} Q${cx} ${cy - r - 34} ${cx + 11} ${cy - r + 8}Z" fill="#ffd84a"/></g></g>`;
    }
    return `<g class="flames">${o}</g>`;
  }
  const burner = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="#2a2e36"/><circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="none" stroke="#565d6b" stroke-width="5"/>${flames(cx, cy, r)}`;
  function bowlArt(c) {
    return A(`<circle cx="150" cy="158" r="140" fill="#000" opacity=".12"/><circle cx="150" cy="148" r="140" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="4"/>
      <circle cx="150" cy="148" r="114" fill="${sh(c, 0.72)}" stroke="${sh(c, -0.12)}" stroke-width="3"/>
      <path d="M40 96 Q70 36 138 20" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".45"/>`);
  }
  const VESSEL = {
    bowl: { art: bowlArt('#5cb8ff'), box: [14, 13.3, 72], round: true },
    bowl2: { art: bowlArt('#ff7a59'), box: [14, 13.3, 72], round: true },
    pot: {
      art: A(`${burner(150, 148, 128)}<rect x="-6" y="128" width="50" height="40" rx="14" fill="#4b5563"/><rect x="256" y="128" width="50" height="40" rx="14" fill="#4b5563"/>
        <circle cx="150" cy="148" r="128" fill="#c3ccd6" stroke="#8792a0" stroke-width="4"/><circle cx="150" cy="148" r="108" fill="#e9eef3" stroke="#aab4c0" stroke-width="3"/>
        <path d="M50 96 Q76 44 134 30" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".6"/>`),
      box: [15.4, 14.7, 69.2], round: true, stove: true,
    },
    pan: {
      art: A(`${burner(140, 140, 122)}<path d="M226 226 L288 288" stroke="#23262d" stroke-width="34" stroke-linecap="round"/><path d="M240 240 L284 284" stroke="#3b404a" stroke-width="14" stroke-linecap="round"/>
        <circle cx="140" cy="140" r="124" fill="#343944" stroke="#1f2228" stroke-width="4"/><circle cx="140" cy="140" r="106" fill="#59606e" stroke="#444a56" stroke-width="3"/>
        <path d="M44 100 Q66 48 122 32" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".25"/>`),
      box: [12.4, 12.4, 68.6], round: true, stove: true,
    },
    board: {
      art: A(`<rect x="18" y="34" width="264" height="252" rx="34" fill="#000" opacity=".12"/><rect x="18" y="24" width="264" height="252" rx="34" fill="#e3ac6c" stroke="#b97d3f" stroke-width="4"/>
        <g stroke="#cf9450" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"><path d="M40 90 Q150 76 260 92"/><path d="M40 150 Q150 164 260 148"/><path d="M40 212 Q150 198 260 214"/></g>
        <circle cx="150" cy="46" r="9" fill="#b97d3f"/>`),
      box: [12, 12, 76], round: false,
    },
    sheet: {
      art: A(`<rect x="12" y="32" width="276" height="256" rx="30" fill="#000" opacity=".12"/><rect x="12" y="22" width="276" height="256" rx="30" fill="#aab3bd" stroke="#7d8793" stroke-width="4"/>
        <rect x="30" y="40" width="240" height="220" rx="18" fill="#f3ecdf" stroke="#d6ccb9" stroke-width="3"/>
        <path d="M30 70 Q60 50 100 44" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".6"/>`),
      box: [12, 12, 76], round: false,
    },
    plate: {
      art: A(`<circle cx="150" cy="158" r="142" fill="#000" opacity=".12"/><circle cx="150" cy="150" r="142" fill="#fff" stroke="#d9d2c5" stroke-width="4"/>
        <circle cx="150" cy="150" r="127" fill="none" stroke="#5cb8ff" stroke-width="7"/><circle cx="150" cy="150" r="104" fill="#fbf8f2" stroke="#ebe4d8" stroke-width="3"/>`),
      box: [13, 13, 74], round: true,
    },
    side: {
      art: A(`<ellipse cx="150" cy="282" rx="140" ry="12" fill="#000" opacity=".12"/><path d="M6 262 H294 Q286 286 240 286 H60 Q14 286 6 262Z" fill="#fff" stroke="#d9d2c5" stroke-width="4" stroke-linejoin="round"/>
        <path d="M20 270 H280" stroke="#5cb8ff" stroke-width="6" stroke-linecap="round"/>`),
      box: [10, 7, 80], round: false, side: true,
    },
    tin: {
      art: A(`<rect x="8" y="52" width="284" height="214" rx="26" fill="#000" opacity=".12"/><rect x="8" y="42" width="284" height="214" rx="26" fill="#aab3bd" stroke="#7d8793" stroke-width="4"/>
        ${[102, 196].map(y => [62, 150, 238].map(x => `<circle cx="${x}" cy="${y}" r="40" fill="#8792a0"/><circle cx="${x}" cy="${y}" r="35" fill="#ff8fb3" stroke="#e0527f" stroke-width="3" stroke-dasharray="6 5"/><circle cx="${x}" cy="${y}" r="27" fill="#ffc2d6"/>`).join('')).join('')}`),
      box: [0, 0, 100], round: false,
      slots: [[20.7, 34], [50, 34], [79.3, 34], [20.7, 65.3], [50, 65.3], [79.3, 65.3]],
    },
    pie: {
      art: A(`<circle cx="150" cy="158" r="142" fill="#000" opacity=".12"/><circle cx="150" cy="150" r="142" fill="#ef6f5e" stroke="#c44b3c" stroke-width="4"/>
        <circle cx="150" cy="150" r="122" fill="#f9f1e4" stroke="#e3d7c2" stroke-width="3"/><path d="M40 98 Q68 40 134 22" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".45"/>`),
      box: [10.5, 10.5, 79], round: true,
    },
    iron: {
      art: A(`<rect x="126" y="250" width="48" height="50" rx="14" fill="#23262d"/><rect x="24" y="34" width="252" height="252" rx="46" fill="#000" opacity=".12"/>
        <rect x="24" y="24" width="252" height="252" rx="46" fill="#3f4551" stroke="#23262d" stroke-width="4"/><rect x="48" y="48" width="204" height="204" rx="26" fill="#6b7280" stroke="#565d6b" stroke-width="3"/>
        <g stroke="#565d6b" stroke-width="5">${[1, 2, 3].map(i => `<path d="M${48 + i * 51} 52 V248"/><path d="M52 ${48 + i * 51} H248"/>`).join('')}</g>
        <rect class="glow" x="48" y="48" width="204" height="204" rx="26" fill="#ff7a1f"/>
        <circle class="lamp" cx="252" cy="36" r="9" fill="#7a2a2a" stroke="#23262d" stroke-width="3"/>`),
      box: [17.5, 17.5, 65], round: false, heat: 'iron',
    },
  };

  // a tall glass seen from the side (halo-halo); `front` is drawn over the food
  VESSEL.glass = {
    art: A(`<ellipse cx="150" cy="270" rx="78" ry="9" fill="#000" opacity=".12"/>
      <path d="M82 112 H218 L210 252 Q209 264 198 264 H102 Q91 264 90 252Z" fill="#e6f5ff" stroke="#9fd0ee" stroke-width="4" stroke-linejoin="round" opacity=".92"/>`),
    front: A(`<path d="M82 112 H218 L210 252 Q209 264 198 264 H102 Q91 264 90 252Z" fill="none" stroke="#9fd0ee" stroke-width="4" stroke-linejoin="round"/>
      <path d="M98 128 L102 240" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>`),
    box: [10, 7, 80], round: false, side: true,
  };

  // the kitchen sink, seen from above (washing hands before cooking)
  VESSEL.sink = {
    art: A(`<rect x="14" y="74" width="272" height="214" rx="40" fill="#000" opacity=".12"/>
      <rect x="14" y="64" width="272" height="214" rx="40" fill="#dfe7ee" stroke="#a9b6c3" stroke-width="4"/>
      <rect x="38" y="90" width="224" height="166" rx="30" fill="#f6fbfe" stroke="#c3ced9" stroke-width="3"/>
      <circle cx="150" cy="232" r="10" fill="#9aa7b5"/>
      <circle cx="92" cy="50" r="17" fill="#5cb8ff" stroke="#3b8fd0" stroke-width="4"/><circle cx="208" cy="50" r="17" fill="#ff7a6e" stroke="#d6483d" stroke-width="4"/>
      <rect x="136" y="20" width="28" height="92" rx="14" fill="#c3ccd6" stroke="#8792a0" stroke-width="4"/>
      <path d="M144 32 V96" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`),
    box: [21, 36, 58], round: false,
  };

  // a bamboo steamer on the stove, seen from above (dumplings)
  VESSEL.steamer = {
    art: A(`${burner(150, 148, 128)}<circle cx="150" cy="148" r="130" fill="#c98f47" stroke="#8f6126" stroke-width="4"/><circle cx="150" cy="148" r="112" fill="#f3dfae" stroke="#b9853a" stroke-width="3"/>
      <g stroke="#dcc083" stroke-width="5" stroke-linecap="round">${[-80, -48, -16, 16, 48, 80].map(d => { const h = Math.sqrt(112 * 112 - d * d) - 6; return `<path d="M${(150 - h).toFixed(0)} ${148 + d} H${(150 + h).toFixed(0)}"/>`; }).join('')}</g>
      <path d="M46 96 Q72 42 132 26" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".4"/>`),
    box: [15.4, 14.7, 69.2], round: true, stove: true,
  };
  // a lunch box with three parts, seen from above (bento)
  VESSEL.bento = {
    art: A(`<rect x="10" y="34" width="280" height="250" rx="30" fill="#000" opacity=".12"/><rect x="10" y="24" width="280" height="250" rx="30" fill="#c0392b" stroke="#8f2318" stroke-width="4"/>
      <g fill="#2b2320" stroke="#8f2318" stroke-width="3"><rect x="26" y="40" width="130" height="218" rx="18"/><rect x="166" y="40" width="108" height="104" rx="18"/><rect x="166" y="154" width="108" height="104" rx="18"/></g>
      <path d="M30 60 Q52 40 90 34" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".25"/>`),
    box: [0, 0, 100], round: false,
  };
  // a little stand that holds an ice cream cone, seen from the side; `front` is drawn over the cone
  VESSEL.stand = {
    art: A(`<ellipse cx="150" cy="284" rx="92" ry="10" fill="#000" opacity=".12"/><path d="M92 276 H208 Q214 276 214 270 Q214 262 204 262 H96 Q86 262 86 270 Q86 276 92 276Z" fill="#7cc7ff" stroke="#3b8fd0" stroke-width="4"/>
      <rect x="120" y="222" width="60" height="44" rx="8" fill="#5cb8ff" stroke="#3b8fd0" stroke-width="4"/>`),
    front: A(`<path d="M112 214 H188 L180 246 Q179 252 172 252 H128 Q121 252 120 246Z" fill="#7cc7ff" stroke="#3b8fd0" stroke-width="4" stroke-linejoin="round"/>
      <path d="M124 224 L128 242" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`),
    box: [10, 7, 80], round: false, side: true,
  };
  // a tray of four ice pop moulds, seen from above
  VESSEL.molds = {
    art: A(`<rect x="14" y="48" width="272" height="226" rx="28" fill="#000" opacity=".12"/><rect x="14" y="38" width="272" height="226" rx="28" fill="#8fd0f7" stroke="#3b8fd0" stroke-width="4"/>
      ${[60, 120, 180, 240].map(x => `<rect x="${x - 25}" y="70" width="50" height="160" rx="20" fill="#3b8fd0"/><rect x="${x - 21}" y="74" width="42" height="152" rx="17" fill="#e6f5ff" stroke="#bfe1fb" stroke-width="2"/>`).join('')}
      <path d="M30 62 Q60 46 110 44" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/>`),
    box: [0, 0, 100], round: false,
    slots: [[20, 50], [40, 50], [60, 50], [80, 50]],
  };
  // a deep baking dish with handles, seen from above (lasagna)
  VESSEL.dish = {
    art: A(`<rect x="18" y="34" width="264" height="252" rx="36" fill="#000" opacity=".12"/>
      <rect x="0" y="112" width="40" height="76" rx="16" fill="#e8743f" stroke="#b4532a" stroke-width="4"/><rect x="260" y="112" width="40" height="76" rx="16" fill="#e8743f" stroke="#b4532a" stroke-width="4"/>
      <rect x="18" y="24" width="264" height="252" rx="36" fill="#e8743f" stroke="#b4532a" stroke-width="4"/>
      <rect x="36" y="42" width="228" height="216" rx="22" fill="#fdf1e2" stroke="#e7cdb0" stroke-width="3"/>
      <path d="M40 76 Q62 52 108 46" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".6"/>`),
    box: [13, 14, 74], round: false,
  };
  {
    // a pineapple cut in half and hollowed out, seen from above (pineapple fried rice)
    const leafy = (d) => `<path d="${d}" fill="#3f9d3a" stroke="#2c7a28" stroke-width="4" stroke-linejoin="round"/>`;
    const dia = [];
    for (let i = 0; i < 30; i++) { const a = i * 6.2832 / 30; dia.push(`<path transform="translate(${(150 + Math.cos(a) * 118).toFixed(1)} ${(186 + Math.sin(a) * 104).toFixed(1)}) rotate(${(a * 57.3 + 90).toFixed(0)})" d="M0 -7 L6 0 L0 7 L-6 0Z"/>`); }
    VESSEL.pineappleBoat = {
      art: A(`<ellipse cx="150" cy="196" rx="134" ry="112" fill="#000" opacity=".12"/>
        ${leafy('M150 80 L112 4 L138 72Z')}${leafy('M150 80 L188 4 L162 72Z')}${leafy('M150 82 L150 -6 L166 66 L134 66Z')}${leafy('M146 86 L72 30 L126 86Z')}${leafy('M154 86 L228 30 L174 86Z')}
        <ellipse cx="150" cy="186" rx="134" ry="118" fill="#c98a2e" stroke="#8f5a16" stroke-width="4"/>
        <g fill="#a26a1c" stroke="#8f5a16" stroke-width="1.5">${dia.join('')}</g>
        <ellipse cx="150" cy="186" rx="106" ry="92" fill="#ffe066" stroke="#e6b422" stroke-width="4"/>
        <ellipse cx="150" cy="190" rx="92" ry="78" fill="#fff1a8"/>
        <path d="M70 160 Q88 118 136 106" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".6"/>`),
      box: [23, 36, 54], round: true,
    };
    // half a coconut shell used as a bowl (coconut ice cream)
    const fib = [];
    for (let i = 0; i < 40; i++) { const a = i * 6.2832 / 40 + 0.05; fib.push(`<path d="M${(150 + Math.cos(a) * 124).toFixed(1)} ${(150 + Math.sin(a) * 124).toFixed(1)} L${(150 + Math.cos(a + 0.06) * 138).toFixed(1)} ${(150 + Math.sin(a + 0.06) * 138).toFixed(1)}"/>`); }
    VESSEL.coconutShell = {
      art: A(`<circle cx="150" cy="158" r="142" fill="#000" opacity=".12"/><circle cx="150" cy="150" r="142" fill="#7a4a28" stroke="#4f2e17" stroke-width="4"/>
        <g stroke="#a06a3c" stroke-width="3.5" stroke-linecap="round">${fib.join('')}</g>
        <circle cx="150" cy="150" r="118" fill="#fffaf0" stroke="#e0d2b0" stroke-width="3"/><circle cx="150" cy="150" r="104" fill="#e9dabb"/>
        <path d="M58 104 Q82 58 134 44" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".6"/>`),
      box: [15, 15, 70], round: true,
    };
    // a tin of six fluted tart cups (egg tarts)
    const flute = (x, y) => Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `<circle cx="${(x + Math.cos(a) * 34).toFixed(1)}" cy="${(y + Math.sin(a) * 34).toFixed(1)}" r="6.5"/>`; }).join('');
    VESSEL.tartTin = {
      art: A(`<rect x="8" y="52" width="284" height="214" rx="26" fill="#000" opacity=".12"/><rect x="8" y="42" width="284" height="214" rx="26" fill="#aab3bd" stroke="#7d8793" stroke-width="4"/>
        ${[102, 196].map(y => [62, 150, 238].map(x => `<circle cx="${x}" cy="${y}" r="41" fill="#7d8793"/><g fill="#c3ccd6" stroke="#8792a0" stroke-width="2">${flute(x, y)}</g><circle cx="${x}" cy="${y}" r="33" fill="#c3ccd6"/><circle cx="${x}" cy="${y}" r="26" fill="#dfe5ec"/>`).join('')).join('')}
        <path d="M28 66 Q58 50 104 48" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".45"/>`),
      box: [0, 0, 100], round: false,
      slots: [[20.7, 34], [50, 34], [79.3, 34], [20.7, 65.3], [50, 65.3], [79.3, 65.3]],
    };
  }

  // the freezer: built like the oven (same door, glow and lamp) so the bake step can use either
  const FREEZER = `<svg viewBox="0 0 300 250" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    <rect x="22" y="196" width="26" height="16" rx="5" fill="#8fb4cc"/><rect x="252" y="196" width="26" height="16" rx="5" fill="#8fb4cc"/>
    <rect x="8" y="6" width="284" height="198" rx="22" fill="#e6f5ff" stroke="#9fd0ee" stroke-width="4"/>
    <rect x="22" y="16" width="256" height="30" rx="12" fill="#bfe1fb"/>
    <text x="50" y="32" dy=".36em" font-size="20" text-anchor="middle">❄️</text><rect x="118" y="22" width="64" height="18" rx="6" fill="#3b6f96"/><circle class="lamp" cx="204" cy="31" r="5" fill="#5b6b7a"/>
    <rect x="30" y="56" width="240" height="140" rx="14" fill="#1d3b5c"/>
    <rect class="glow" x="30" y="56" width="240" height="140" rx="14" fill="#9fdcff"/>
    <g stroke="#6c8fb0" stroke-width="3" stroke-linecap="round"><path d="M40 128 H260"/><path d="M40 164 H260"/></g>
    <g class="door">
      <rect x="24" y="52" width="252" height="146" rx="16" fill="#f4fbff" stroke="#9fd0ee" stroke-width="4"/>
      <rect x="110" y="96" width="80" height="64" rx="12" fill="#1d3b5c" opacity=".8"/><rect class="glow win" x="110" y="96" width="80" height="64" rx="12" fill="#bfe9ff"/>
      <text x="150" y="128" dy=".36em" font-size="40" text-anchor="middle">❄️</text>
      <rect x="64" y="60" width="172" height="12" rx="6" fill="#fff" stroke="#bfd6e6" stroke-width="2"/>
    </g></svg>`;

  const OVEN = `<svg viewBox="0 0 300 250" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    <rect x="22" y="196" width="26" height="16" rx="5" fill="#2d8f7b"/><rect x="252" y="196" width="26" height="16" rx="5" fill="#2d8f7b"/>
    <rect x="8" y="6" width="284" height="198" rx="22" fill="#3dccb0" stroke="#2d9f89" stroke-width="4"/>
    <rect x="22" y="16" width="256" height="30" rx="12" fill="#2aa890"/>
    <g fill="#fff" stroke="#d9d2c5" stroke-width="2"><circle cx="48" cy="31" r="9"/><circle cx="78" cy="31" r="9"/><circle cx="252" cy="31" r="9"/></g>
    <g stroke="#ff5a4e" stroke-width="3" stroke-linecap="round"><path d="M48 31 V24"/><path d="M78 31 L83 26"/><path d="M252 31 V24"/></g>
    <rect x="118" y="22" width="64" height="18" rx="6" fill="#1d3d36"/><circle class="lamp" cx="204" cy="31" r="5" fill="#7a2a2a"/>
    <rect x="30" y="56" width="240" height="140" rx="14" fill="#3a2a22"/>
    <rect class="glow" x="30" y="56" width="240" height="140" rx="14" fill="#ff8a1f"/>
    <g stroke="#7a675c" stroke-width="3" stroke-linecap="round"><path d="M40 128 H260"/><path d="M40 164 H260"/></g>
    <g class="door">
      <rect x="24" y="52" width="252" height="146" rx="16" fill="#35b89e" stroke="#2d9f89" stroke-width="4"/>
      <rect x="52" y="82" width="196" height="92" rx="12" fill="#2b1d18" opacity=".86"/><rect class="glow win" x="52" y="82" width="196" height="92" rx="12" fill="#ffb347"/>
      <path d="M66 98 L96 92" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>
      <rect x="64" y="60" width="172" height="12" rx="6" fill="#fff" stroke="#d9d2c5" stroke-width="2"/>
    </g></svg>`;

  const ICON = S(`<rect width="100" height="100" rx="22" fill="#ffc93c"/><circle cx="50" cy="52" r="42" fill="#fff6e4"/><g transform="translate(9 10) scale(.82)">${chef.replace(/<\/?svg[^>]*>/g, '')}</g>`);

  /* ---------- the smaller kitchen steps: tools, washed / peeled / half-made food ---------- */
  {
    const wood = '#e0a868', woodD = '#b97d3f', steel = '#cfd6de', steelD = '#8792a0';
    const handle = (x0, y0, x1, y1, w) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${woodD}" stroke-width="${w || 12}" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${wood}" stroke-width="${(w || 12) - 5}" stroke-linecap="round"/>`;
    const shine = (d, w) => `<path d="${d}" stroke="#fff" stroke-width="${w || 4}" stroke-linecap="round" fill="none" opacity=".55"/>`;
    const dish = (c, extra) => S(`<circle cx="50" cy="53" r="46" fill="#000" opacity=".1"/><circle cx="50" cy="50" r="46" fill="#fff" stroke="#d9d2c5" stroke-width="3"/><circle cx="50" cy="50" r="36" fill="${c}" stroke="${sh(c, -0.18)}" stroke-width="2.5"/>${extra || ''}`);
    const towelArt = (stripe) => `<path d="M12 22 Q50 6 88 22 Q98 52 90 84 Q50 98 10 84 Q2 52 12 22Z" fill="#fff" stroke="#d5dde6" stroke-width="2.5" stroke-linejoin="round"/>
      <g fill="none" stroke="${stripe}" stroke-width="5" stroke-linecap="round"><path d="M12 36 Q50 22 88 36"/><path d="M10 72 Q50 86 90 72"/><path d="M28 19 Q20 52 27 86"/><path d="M72 19 Q80 52 73 86"/></g>`;
    const oval = (c, extra) => S(`<path d="M50 10 C76 8 90 28 89 52 C90 78 72 92 50 90 C26 92 10 76 11 50 C10 26 26 10 50 10Z" fill="${c}" stroke="${sh(c, -0.2)}" stroke-width="3"/>${shine('M26 38 Q34 22 52 21', 5)}${extra || ''}`);
    const pineHalf = (inside) => S(`<path d="M50 30 Q30 4 22 6 Q34 14 36 26 Q26 14 16 18 Q32 24 40 34 H60 Q68 24 84 18 Q74 14 64 26 Q66 14 78 6 Q70 4 50 30Z" fill="#4caf50" stroke="#2f7d34" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="50" cy="63" rx="33" ry="33" fill="#c98a2e" stroke="#94611a" stroke-width="3"/><ellipse cx="50" cy="63" rx="25" ry="26" fill="${inside}" stroke="${sh(inside, -0.15)}" stroke-width="2.5"/>`);
    const avo = (mid) => S(`<path d="M50 6 C66 6 70 28 78 44 C92 72 74 95 50 95 C26 95 8 72 22 44 C30 28 34 6 50 6Z" fill="#4d7a33" stroke="#35591f" stroke-width="3"/>
      <path d="M50 14 C62 14 64 32 71 47 C82 70 70 87 50 87 C30 87 18 70 29 47 C36 32 38 14 50 14Z" fill="#dcec9c"/>${mid}`);
    const bun = (c) => S(`<circle cx="50" cy="50" r="45" fill="#d98f3e" stroke="#a8641f" stroke-width="3"/><circle cx="50" cy="50" r="38" fill="${c}"/>${spread(9, 31, 28, dot([sh(c, -0.12)], 2.6))}`);
    const drops = (c) => spread(12, 77, 38, (x, y) => `<path d="M${x.toFixed(1)} ${(y - 6).toFixed(1)} q5 7 0 10 q-5 -3 0 -10Z" fill="${c}" stroke="#4fa3dd" stroke-width="1"/>`);

    Object.assign(V, {
      /* tools */
      peeler: { n: 'peeler', h: S(`${handle(52, 54, 82, 86, 15)}<path d="M20 34 Q18 14 38 18 L58 38 Q62 58 42 56Z" fill="none" stroke="${steelD}" stroke-width="8" stroke-linejoin="round"/><path d="M26 46 L48 24" stroke="${steel}" stroke-width="9" stroke-linecap="round"/><path d="M29 43 L45 27" stroke="#5d6875" stroke-width="2.5" stroke-linecap="round"/>`) },
      grater: { n: 'grater', h: S(`<path d="M34 16 Q34 5 50 5 Q66 5 66 16" fill="none" stroke="#e0527f" stroke-width="8" stroke-linecap="round"/><path d="M30 17 H70 L82 92 H18Z" fill="${steel}" stroke="${steelD}" stroke-width="3.5" stroke-linejoin="round"/>
        <g fill="#6b7685">${[30, 43, 56, 69, 82].map((y, j) => Array.from({ length: 3 + (j > 1 ? 1 : 0) }, (_, i) => { const n = 3 + (j > 1 ? 1 : 0); return `<path d="M${50 + (i - (n - 1) / 2) * 13 - 4} ${y} a4 4 0 0 1 8 0Z"/>`; }).join('')).join('')}</g>`) },
      faucet: { n: 'water', h: S(`<rect x="8" y="26" width="16" height="26" rx="5" fill="${steel}" stroke="${steelD}" stroke-width="3"/><path d="M22 32 H58 Q78 32 78 54 H60 Q60 47 54 47 H22Z" fill="${steel}" stroke="${steelD}" stroke-width="3" stroke-linejoin="round"/><path d="M42 32 V18" stroke="${steelD}" stroke-width="7"/><path d="M28 15 H56" stroke="#5cb8ff" stroke-width="11" stroke-linecap="round"/><path d="M69 62 q9 13 0 19 q-9 -6 0 -19Z M58 80 q6 9 0 13 q-6 -4 0 -13Z M81 80 q6 9 0 13 q-6 -4 0 -13Z" fill="#5cb8ff" stroke="#3b8fd0" stroke-width="1.5"/>`) },
      towel: { n: 'towel', h: S(towelArt('#ff8fb3')) },
      towelTop: { h: S(towelArt('#ff8fb3')) },
      clock: { n: 'timer', h: S(`<circle cx="50" cy="54" r="38" fill="#fff" stroke="#ff5a4e" stroke-width="8"/><path d="M42 8 H58" stroke="#ff5a4e" stroke-width="9" stroke-linecap="round"/><g stroke="#4a3526" stroke-width="4" stroke-linecap="round"><path d="M50 26 V30"/><path d="M50 78 V82"/><path d="M22 54 H26"/><path d="M74 54 H78"/></g><g class="hands-of-clock"><path d="M50 54 V34" stroke="#4a3526" stroke-width="6" stroke-linecap="round"/></g><circle cx="50" cy="54" r="5" fill="#ff5a4e"/>`) },
      fan: { n: 'fan', h: S(`<path d="M50 88 L8 40 Q26 10 50 10 Q74 10 92 40Z" fill="#5cb8ff" stroke="#3b8fd0" stroke-width="3" stroke-linejoin="round"/><g stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".85"><path d="M50 84 L22 30"/><path d="M50 84 L40 17"/><path d="M50 84 L60 17"/><path d="M50 84 L78 30"/></g><path d="M50 78 V94" stroke="${woodD}" stroke-width="10" stroke-linecap="round"/>`) },
      potTile: { n: 'pot', h: S(`<rect x="2" y="44" width="16" height="12" rx="5" fill="#4b5563"/><rect x="82" y="44" width="16" height="12" rx="5" fill="#4b5563"/><path d="M14 36 H86 V74 Q86 88 72 88 H28 Q14 88 14 74Z" fill="#c3ccd6" stroke="${steelD}" stroke-width="3.5"/><ellipse cx="50" cy="36" rx="36" ry="11" fill="#8fd0f7" stroke="${steelD}" stroke-width="3.5"/>${shine('M24 54 V72', 5)}<path d="M36 20 q-6 -7 0 -14 M52 20 q-6 -7 0 -14 M68 20 q-6 -7 0 -14" fill="none" stroke="#b9c3cf" stroke-width="4" stroke-linecap="round"/>`) },
      masher: { n: 'masher', h: S(`${handle(62, 40, 86, 12, 13)}<path d="M62 40 L44 58" stroke="${steelD}" stroke-width="7" stroke-linecap="round"/><path d="M14 56 Q24 46 28 58 T42 66 T48 80 Q42 92 32 84 T22 72 T14 56Z" fill="none" stroke="${steelD}" stroke-width="7" stroke-linejoin="round"/>`) },
      pestle: { n: 'masher', h: S(`${handle(46, 50, 82, 12, 16)}<path d="M8 46 H78 Q76 90 43 90 Q10 90 8 46Z" fill="#9aa3ad" stroke="#69737e" stroke-width="3.5" stroke-linejoin="round"/>${shine('M20 58 Q24 74 36 80', 5)}`) },
      fork: { n: 'fork', h: S(`<path d="M50 54 L84 88" stroke="${steelD}" stroke-width="11" stroke-linecap="round"/><path d="M50 54 L84 88" stroke="${steel}" stroke-width="5" stroke-linecap="round"/><g stroke="${steelD}" stroke-width="6" stroke-linecap="round" fill="none"><path d="M12 32 L32 52 Q44 62 52 54 Q62 44 52 32 L32 12"/><path d="M20 20 L46 46"/></g>`) },
      brush: { n: 'brush', h: S(`${handle(52, 52, 86, 86, 13)}<path d="M38 52 L52 38 L60 46 L46 60Z" fill="${steel}" stroke="${steelD}" stroke-width="3"/><path d="M38 52 L52 38 Q34 10 12 12 Q10 34 38 52Z" fill="#ffd98a" stroke="#d9a441" stroke-width="3" stroke-linejoin="round"/>`) },
      whisk: { n: 'whisk', h: S(`${handle(58, 58, 86, 86, 13)}<g fill="none" stroke="${steelD}" stroke-width="4"><path d="M56 56 C20 50 2 20 14 14 C20 2 50 20 56 56Z"/><path d="M56 56 C34 48 10 24 14 14 C24 10 48 34 56 56Z"/><path d="M56 56 L14 14"/></g>`) },
      blender: { n: 'blender', h: S(`<path d="M50 50 L76 14" stroke="#e0527f" stroke-width="26" stroke-linecap="round"/><path d="M58 32 L70 15" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/><path d="M30 76 L48 52" stroke="${steelD}" stroke-width="12" stroke-linecap="round"/><path d="M12 72 Q16 56 32 60 Q46 68 40 88 Q24 92 12 72Z" fill="${steel}" stroke="${steelD}" stroke-width="3.5" stroke-linejoin="round"/>`) },
      sieve: { n: 'strainer', h: S(`${handle(64, 64, 88, 88, 11)}<circle cx="40" cy="40" r="32" fill="#eef3f7" stroke="${steelD}" stroke-width="6"/><g stroke="#aab4c0" stroke-width="2">${[-20, -10, 0, 10, 20].map(d => { const h = Math.sqrt(28 * 28 - d * d); return `<path d="M${40 + d} ${40 - h} V${40 + h}"/><path d="M${40 - h} ${40 + d} H${40 + h}"/>`; }).join('')}</g>`) },
      cutter: { n: 'cutter', h: S(`<circle cx="50" cy="50" r="38" fill="none" stroke="#c4473c" stroke-width="13"/><circle cx="50" cy="50" r="38" fill="none" stroke="#ff7a6e" stroke-width="8"/><circle cx="50" cy="50" r="13" fill="none" stroke="#c4473c" stroke-width="9"/><circle cx="50" cy="50" r="13" fill="none" stroke="#ff7a6e" stroke-width="5"/><path d="M14 50 H37 M63 50 H86" stroke="#ff7a6e" stroke-width="6"/>`) },
      pencil: { n: 'pencil', h: S(`<path d="M10 90 L18 64 L70 12 Q78 6 86 14 Q94 22 88 30 L36 82Z" fill="#ffc93c" stroke="#d99a12" stroke-width="3" stroke-linejoin="round"/><path d="M10 90 L18 64 L36 82Z" fill="#ffe9c4" stroke="#d99a12" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 90 L13 80 L20 87Z" fill="#4a3526"/><path d="M70 12 Q78 6 86 14 Q94 22 88 30 L80 38 L62 20Z" fill="#ff8fb3" stroke="#d95f8b" stroke-width="3"/>`) },
      potLid: { h: S(`<circle cx="50" cy="50" r="47" fill="#dfe7ee" stroke="${steelD}" stroke-width="2.5"/><circle cx="50" cy="50" r="38" fill="#cfe6f5" opacity=".9"/><circle cx="50" cy="50" r="9" fill="#4b5563" stroke="#2d333c" stroke-width="2.5"/>${shine('M20 38 Q28 20 48 17', 4)}`) },
      ironLid: { h: S(`<rect x="3" y="3" width="94" height="94" rx="17" fill="#4d5563" stroke="#23262d" stroke-width="2.5"/><rect x="13" y="13" width="74" height="74" rx="10" fill="#5f6878"/><rect x="33" y="84" width="34" height="9" rx="4.5" fill="#23262d"/>${shine('M20 34 Q22 20 36 19', 4)}`) },

      /* little bowls to dip food in */
      dipFlour: { s: 'poof', n: 'flour', h: dish('#fbf6ea', shine('M32 42 Q38 30 52 30', 5)) },
      dipStarch: { s: 'poof', n: 'cornstarch', h: dish('#ffffff') },
      dipEgg: { s: 'splat', n: 'egg', h: dish('#ffd84a', shine('M30 44 Q36 30 52 29', 5)) },
      dipCrumb: { s: 'poof', n: 'crumbs', h: dish('#e8b770', spread(26, 61, 30, dot(['#b97d3f', '#f6d9a4'], 2.6))) },
      dipBatter: { s: 'splat', n: 'batter', h: dish('#f6dc9a', shine('M30 44 Q36 30 52 29', 5)) },

      /* peeled food (skin: the colour of the strips that come off) */
      carrotPeeled: { n: 'carrot', h: S(`<path d="M78 12 Q94 14 90 32 Q70 66 14 90 Q8 92 10 86 Q34 30 66 12 Q72 9 78 12Z" fill="#ffa14a" stroke="#e07a1c" stroke-width="3" stroke-linejoin="round"/><g stroke="#e8862c" stroke-width="3" stroke-linecap="round"><path d="M60 28 L70 38"/><path d="M42 48 L50 56"/><path d="M28 68 L34 73"/></g>${shine('M34 54 Q48 32 68 21', 4)}`) },
      potatoPeeled: { s: 'thud', n: 'potato', h: oval('#fbe7a4') },
      applePeeled: { s: 'thud', n: 'apple', h: S(`<path d="M50 28 C62 14 90 20 88 50 C86 80 66 94 50 86 C34 94 14 80 12 50 C10 20 38 14 50 28Z" fill="#fff3cd" stroke="#e2cd8c" stroke-width="3"/><path d="M50 28 Q50 14 58 8" stroke="#8a5a2c" stroke-width="5" stroke-linecap="round" fill="none"/>${shine('M24 46 Q26 32 38 30', 5)}`) },
      bananaPeeled: { n: 'banana', h: S(`<path d="M16 26 Q12 18 20 16 Q28 16 30 26 Q42 62 84 66 Q94 68 90 76 Q82 88 58 84 Q22 74 16 26Z" fill="#fff3c4" stroke="#e4cf86" stroke-width="3" stroke-linejoin="round"/>${shine('M26 40 Q36 66 62 74', 4)}`) },
      mangoPeeled: { s: 'thud', n: 'mango', h: oval('#ffb829') },
      cornHusk: { s: 'thud', n: 'corn', skin: '#8cc152', h: S(`<path d="M50 4 C70 18 80 52 62 90 H38 C20 52 30 18 50 4Z" fill="#8cc152" stroke="#5e8f2e" stroke-width="3" stroke-linejoin="round"/><path d="M50 10 V88 M40 26 Q34 58 44 88 M60 26 Q66 58 56 88" fill="none" stroke="#6aa336" stroke-width="3" stroke-linecap="round"/><path d="M50 8 Q42 -2 34 4 M50 8 Q50 -4 54 -2 M50 8 Q60 -2 66 4" fill="none" stroke="#e0b050" stroke-width="3" stroke-linecap="round"/><path d="M44 88 L42 98 H58 L56 88Z" fill="#a9cf74" stroke="#5e8f2e" stroke-width="2.5"/>`) },
      shrimpPeeled: { n: 'shrimp', h: S(`<path d="M80 30 Q56 4 30 22 Q8 42 24 70 Q36 86 56 84" fill="none" stroke="#e98a78" stroke-width="25" stroke-linecap="round"/><path d="M80 30 Q56 4 30 22 Q8 42 24 70 Q36 86 56 84" fill="none" stroke="#ffc9b8" stroke-width="19" stroke-linecap="round"/><g stroke="#f09c88" stroke-width="3.5" stroke-linecap="round"><path d="M58 9 L56 26"/><path d="M34 17 L42 31"/><path d="M15 40 L31 43"/><path d="M20 66 L34 59"/></g><path d="M58 78 L84 68 L80 84 L88 96 L58 92Z" fill="#ff7a59" stroke="#d6513a" stroke-width="3" stroke-linejoin="round"/>`) },
      eggPeeled: { s: 'plop', n: 'egg', h: S(`<path d="M50 8 C72 8 86 40 86 60 C86 82 70 94 50 94 C30 94 14 82 14 60 C14 40 28 8 50 8Z" fill="#fffefa" stroke="#e2ddd0" stroke-width="3"/><path d="M28 48 Q32 28 46 20" stroke="#e9f3fa" stroke-width="7" stroke-linecap="round" fill="none"/>`) },
      garlicBits: { n: 'garlic', h: S(spread(18, 91, 32, dice(['#fff6dc', '#f3e6bd'], 9))) },
      chickenPieces: { s: 'thud', n: 'chicken', ...(() => { const f = (c) => S([[30, 30, 0], [68, 28, 40], [50, 52, 80], [26, 70, 20], [72, 70, -30]].map(([x, y, r]) => `<g ${at(x, y, r)}><path d="M-17 -8 Q-4 -18 13 -12 Q22 0 12 13 Q-6 19 -17 9 Q-21 0 -17 -8Z" fill="${c}" stroke="${sh(c, -0.18)}" stroke-width="2.5"/><path d="M-9 -4 Q0 -10 7 -7" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".5"/></g>`).join('')); return { h: f('#f3dcae'), r: f('#f7b9b0') }; })() },

      /* half-made food */
      yeast: { s: 'shake', n: 'yeast', h: sack('#e8a87c', '🫧'), d: { as: 'specksBrown', at: 'center', w: 60 } },
      cornstarch: { s: 'poof', n: 'cornstarch', h: sack('#ffe07a', '🌽'), d: { as: 'milkPuddle' } },
      whippedEggs: { s: 'splat', n: 'egg whites', h: blob('#fffefb', swirl('#dfe6ee')), d: { w: 44 } },
      doughSheet: { h: S('<rect x="5" y="8" width="90" height="84" rx="16" fill="#f3e3bd" stroke="#dcc48e" stroke-width="2.5"/><path d="M16 30 Q18 18 34 17" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>') },
      sushiRoll: { h: L('<rect x="4" y="8" width="192" height="50" rx="20" fill="#1f3b2d" stroke="#12261c" stroke-width="3"/><ellipse cx="180" cy="33" rx="15" ry="24" fill="#fff" stroke="#12261c" stroke-width="3"/><circle cx="180" cy="28" r="6" fill="#ff8a65"/><circle cx="180" cy="39" r="6" fill="#8cc152"/><path d="M22 20 H140" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".25"/>', 66) },
      avocadoHalf: { h: avo('<circle cx="50" cy="62" r="16" fill="#8a5a34" stroke="#643d1f" stroke-width="3"/><path d="M42 58 Q45 51 52 51" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".5"/>') },
      avocadoPitless: { n: 'avocado', h: avo('<circle cx="50" cy="62" r="16" fill="#c3d97c" stroke="#a9c25e" stroke-width="3"/>') },
      pineappleHalf: { h: pineHalf('#ffd84a') },
      pineappleShell: { h: pineHalf('#a8701f') },
      iceCubes: { s: 'pop', n: 'ice', h: S([[30, 32, -12], [68, 30, 14], [48, 66, 5]].map(([x, y, r]) => `<g ${at(x, y, r)}><rect x="-17" y="-17" width="34" height="34" rx="8" fill="#d8f0ff" stroke="#8fc5e8" stroke-width="3"/><path d="M-9 -2 V-9 H-2" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/></g>`).join('')) },
      crushedIce: { h: S(spread(30, 53, 38, dice(['#e6f6ff', '#cfeaff', '#ffffff'], 12))) },
      beanPaste: { s: 'splat', n: 'sweet beans', h: S('<circle cx="50" cy="50" r="40" fill="#7a2f3a" stroke="#541c26" stroke-width="3.5"/><path d="M28 42 Q34 26 50 25" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".35"/>') },
      wetEdge: { h: S('<circle cx="50" cy="50" r="42" fill="none" stroke="#7cc7ff" stroke-width="6" stroke-dasharray="10 9" stroke-linecap="round" opacity=".9"/>') },
      wetEdgeSq: { h: S('<rect x="9" y="9" width="82" height="82" rx="8" fill="none" stroke="#7cc7ff" stroke-width="6" stroke-dasharray="10 9" stroke-linecap="round" opacity=".9"/>') },
      waterDrops: { h: S(''), r: S(drops('#a9dcfb')) },
      eggGlaze: { h: S(''), r: S(`<g fill="none" stroke="#ffd34d" stroke-width="6" stroke-linecap="round" opacity=".5"><path d="M22 34 Q42 22 62 32"/><path d="M34 54 Q56 42 80 54"/><path d="M24 74 Q46 62 66 74"/></g>`) },
      pokeHoles: { h: S(''), r: S(`<g fill="#3d2410">${[[-9, -6], [0, -9], [9, -6], [-6, 4], [4, 4]].map(p => `<circle cx="${50 + p[0]}" cy="${50 + p[1]}" r="2.6"/>`).join('')}</g>`) },
      bunToast: { s: 'thud', n: 'bun', h: bun('#e9b566'), r: bun('#fff0cc') },
      sauceMix: { h: blob('#f2a65a', swirl('#d9843a')) },
      padThaiMix: { h: blob('#b5652a', swirl('#8f4a18')) },
      ssMix: { h: blob('#f0533a', swirl('#c93a24')) },
      curryMash: { h: blob('#7fb64a', swirl('#5e8f2e') + spread(14, 19, 32, dot(['#4d7a33', '#c9e29a'], 3))) },
      peanutMix: { h: blob('#c98f52', swirl('#a06c34')) },
      spicyButter: { s: 'splat', n: 'butter and spices', h: bowlOf('#f0a030'), d: { as: 'spicyButterSwirl', at: 'center', w: 74 } },
      spicyButterSwirl: { h: S(`<path d="M50 50 Q64 42 62 58 Q56 74 38 66 Q22 52 34 34 Q52 16 72 32 Q90 52 74 76" fill="none" stroke="#f0a030" stroke-width="7" stroke-linecap="round" opacity=".85"/>${spread(14, 47, 34, dot(['#c2410c', '#8a4510'], 2.6))}`) },
      creamBag: { s: 'squirt', n: 'cream', h: pipingBag('#fff6e0') },
      eclairCream: { h: L('<path d="M8 28 Q20 16 32 28 T56 28 T80 28 T104 28 T128 28 T152 28 T176 28 T192 28" fill="none" stroke="#fff6e0" stroke-width="20" stroke-linecap="round"/>', 52) },
      paperBlank: { h: S('<g transform="rotate(-14 50 50)"><rect x="6" y="36" width="88" height="28" rx="3" fill="#fff" stroke="#cfc8b8" stroke-width="2.5"/></g>') },
      paperCup: { s: 'pop', n: 'paper cups', h: S('<circle cx="50" cy="50" r="44" fill="#ff8fb3" stroke="#e0527f" stroke-width="4" stroke-dasharray="8 6"/><circle cx="50" cy="50" r="33" fill="#ffc2d6"/>') },
      kcBaby: { s: 'pop', n: 'baby', h: E('👶') },
    });
    ['carrot:#ff8c2e', 'potato:#b98146', 'apple:#e8433a', 'banana:#ffd93b', 'mango:#e9702c', 'shrimp:#ff7a59', 'egg:#f3e2cd', 'avocado:#4d7a33'].forEach(x => { const [k, c] = x.split(':'); V[k].skin = c; });
    Object.assign(V.cheeseShreds, { n: 'cheese' });
    Object.assign(V.enchilada, { n: 'enchilada' });
    ['jalapenoSlices:jalapeño', 'steakStrips:steak', 'sausageCoins:sausage', 'onigiri:rice', 'friedRice:rice', 'mangoCubes:mango', 'peanutBits:peanuts', 'whip:whipped cream', 'riceMound:rice', 'ramenNoodles:noodles', 'donut:donut', 'beignet:beignet'].forEach(x => { const [k, n] = x.split(':'); if (!V[k].n) V[k].n = n; });

    // a colander in the sink: washing food and pouring off the hot water
    VESSEL.colander = {
      art: A(`<rect x="4" y="14" width="292" height="280" rx="44" fill="#dfe7ee" stroke="#a9b6c3" stroke-width="4"/><rect x="18" y="28" width="264" height="252" rx="36" fill="#f6fbfe" stroke="#c3ced9" stroke-width="3"/>
        <rect x="2" y="136" width="40" height="34" rx="14" fill="#d6483d"/><rect x="258" y="136" width="40" height="34" rx="14" fill="#d6483d"/>
        <circle cx="150" cy="153" r="122" fill="#ff7a6e" stroke="#d6483d" stroke-width="4"/><circle cx="150" cy="153" r="104" fill="#ffd9d2" stroke="#e8877a" stroke-width="3"/>
        <g fill="#e8a196">${[[22, 6], [46, 11], [70, 16], [92, 22]].map(([r, n]) => Array.from({ length: n }, (_, i) => `<circle cx="${(150 + Math.cos(i * 6.2832 / n) * r).toFixed(1)}" cy="${(153 + Math.sin(i * 6.2832 / n) * r).toFixed(1)}" r="4.4"/>`).join('')).join('')}</g>`),
      box: [17, 18, 66], round: true,
    };
    // the cupcake tin before the paper cups go in
    VESSEL.tinBare = {
      art: A(`<rect x="8" y="52" width="284" height="214" rx="26" fill="#000" opacity=".12"/><rect x="8" y="42" width="284" height="214" rx="26" fill="#aab3bd" stroke="#7d8793" stroke-width="4"/>
        ${[102, 196].map(y => [62, 150, 238].map(x => `<circle cx="${x}" cy="${y}" r="40" fill="#8792a0"/><circle cx="${x}" cy="${y}" r="33" fill="#77828f"/>`).join('')).join('')}`),
      box: [0, 0, 100], round: false, slots: VESSEL.tin.slots,
    };
  }

  /* ---------- vegetarian and vegan dishes ---------- */
  {
    const can = (c, ch) => S(`<rect x="20" y="14" width="60" height="74" rx="8" fill="#cfd6de" stroke="#8792a0" stroke-width="3"/><rect x="20" y="28" width="60" height="46" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="3"/><ellipse cx="50" cy="15" rx="30" ry="7" fill="#e9eef3" stroke="#8792a0" stroke-width="3"/>${label(ch, 50, 51, 27)}`);
    const pea = (r) => (x, y, rot) => `<g ${at(x, y, rot)}><circle r="${r}" fill="#eccb86" stroke="#c39a4c" stroke-width="1.4"/><path d="M${-r * 0.5} ${-r * 0.1} Q0 ${-r * 0.7} ${r * 0.5} ${-r * 0.1}" fill="none" stroke="#c39a4c" stroke-width="1.3" stroke-linecap="round"/></g>`;
    const black = bean('#40304a');
    const floret = (k) => (x, y, rot) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot % 60 - 30}) scale(${k})"><path d="M-4 2 L-3 13 H3 L4 2Z" fill="#a9d574" stroke="#6f9a3a" stroke-width="1.5"/><g fill="#3f9d3a" stroke="#2b7528" stroke-width="1.6"><circle cx="-7" cy="0" r="6"/><circle cx="7" cy="0" r="6"/><circle cx="0" cy="-5" r="7.5"/></g></g>`;
    const fetaDice = dice(['#ffffff', '#f7f4ea'], 12);
    const greekBits = spread(8, 397, 38, coin('#8fd06a', '#dff2c4', 11)) + spread(8, 399, 36, dice(['#f0493a', '#ff6b5b'], 15)) + spread(6, 401, 36, arcs('#b983c9', '#f6eafa')) + spread(5, 407, 34, arcs('#3f9d2a', '#8fd06a')) + spread(6, 403, 34, dot(['#2e2a2a'], 6));
    const oat = (x, y, rot, i) => `<ellipse ${at(x, y, rot)} rx="4.6" ry="3" fill="${['#f0dcae', '#e2c78c', '#f7e8c4'][i % 3]}" stroke="#c4a05c" stroke-width=".9"/>`;
    const raisin = (x, y, rot) => `<ellipse ${at(x, y, rot)} rx="4.6" ry="3.4" fill="#5a3246" stroke="#3b1d2d" stroke-width="1"/>`;
    const sq = (c, extra) => S(`<rect x="3" y="3" width="94" height="92" rx="12" fill="${c}" stroke="${sh(c, -0.2)}" stroke-width="2.5"/>${extra}`);
    const plateWrap = (extra) => S(`<circle cx="50" cy="50" r="47" fill="#fff" stroke="#d9d2c5" stroke-width="2.5"/><circle cx="50" cy="50" r="41" fill="none" stroke="#5cb8ff" stroke-width="2.5"/>${extra}`);
    const bowlWrap = (extra) => S(`<circle cx="50" cy="50" r="47" fill="#ff7a59" stroke="#d6513a" stroke-width="3"/><circle cx="50" cy="50" r="38" fill="#ffd9cc"/>${extra}`);
    const ball = (c, c2, seed) => S(`<circle cx="50" cy="50" r="41" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="4"/>${spread(16, seed, 31, dot([c2, sh(c, -0.18), sh(c, 0.25)], 3.4))}<path d="M24 40 Q30 24 46 20" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".4"/>`);

    // beans and chickpeas
    const chickpeaPile = S(spread(13, 301, 32, pea(7.5))), blackPile = S(spread(11, 303, 30, black));
    const hummusTop = `<path d="M50 50 Q60 44 58 56 Q52 66 40 60 Q30 48 42 36 Q58 26 70 42 Q78 62 60 74" fill="none" stroke="#c9a662" stroke-width="4" stroke-linecap="round"/><path d="M50 50 Q60 44 58 56 Q52 66 40 60" fill="none" stroke="#e0a21f" stroke-width="4" stroke-linecap="round" opacity=".75"/>${spread(9, 305, 24, dot(['#d9502e'], 1.9))}`;
    const hummusServe = S(`<circle cx="50" cy="50" r="46" fill="#5cb8ff" stroke="#3a8fd6" stroke-width="3"/><circle cx="50" cy="50" r="37" fill="#ecd3a0" stroke="#cfae6d" stroke-width="2.5"/>${hummusTop}`);
    const carrotSticks = S(spread(7, 307, 26, stick('#ff9a3c', 34, 8))), cukes = S(spread(7, 133, 26, stick('#6cc04a', 34, 8)));
    const falafel = ball('#9a6a2f', '#7aa04a', 309), falafelRaw = ball('#c9c07a', '#7aa04a', 309);
    const pita = (c) => S(`<circle cx="50" cy="50" r="46" fill="${c}" stroke="${sh(c, -0.22)}" stroke-width="3"/>${spread(9, 311, 34, (x, y, rot) => `<ellipse ${at(x, y, rot)} rx="6" ry="4" fill="${sh(c, -0.18)}" opacity=".6"/>`)}<path d="M20 38 Q28 20 48 15" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".45"/>`);
    const tahiniZig = S('<path d="M14 30 Q30 18 36 40 T56 44 T72 56 T88 70" fill="none" stroke="#c9b184" stroke-width="9" stroke-linecap="round"/><path d="M14 30 Q30 18 36 40 T56 44 T72 56 T88 70" fill="none" stroke="#fff6df" stroke-width="6" stroke-linecap="round"/>');

    // curry, stir-fry, shakshuka, soup, risotto
    const stirBits = spread(5, 313, 30, floret(1)) + spread(6, 315, 32, dice(['#eec57a', '#e3b05a'], 13)) + spread(5, 317, 30, sticks(['#f0493a', '#ffb02e'], 22, 6)) + spread(4, 319, 28, coin('#ff8c2e', '#ffb066', 6));
    const curryBits = spread(13, 321, 36, pea(6)) + spread(5, 323, 32, leaf(['#3c9a3a', '#2f8a35'], 0.8)) + spread(4, 325, 28, dice(['#f0493a'], 8));
    const egg = inner(eggIn('#ffffff', 1));
    const shakBits = spread(7, 327, 38, sticks(['#ff8a5c', '#7cc46a'], 18, 5));
    const soupBits = spread(6, 329, 34, floret(0.8)) + spread(5, 331, 32, dice(['#ff9a3c'], 7));
    const risottoArt = blob('#f3e4bd', spread(28, 333, 35, grain('#fffaf0')) + put(S(spread(5, 335, 27, (x, y, rot) => `<path ${at(x, y, rot)} d="M-9 3 Q-9 -8 0 -8 Q9 -8 9 3 H3 V9 H-3 V3Z" fill="#d9b98f" stroke="#9c7748" stroke-width="1.8" stroke-linejoin="round"/>`)), 0, 0, 1));

    // peppers seen from above: a cup with a wavy rim
    const cup = 'M50 7 C62 1 76 8 79 20 C93 26 98 42 91 53 C95 69 85 82 71 83 C61 96 41 97 32 86 C17 86 6 73 10 58 C1 44 7 28 21 23 C25 9 39 2 50 7Z';
    const cupArt = (mid) => S(`<path d="${cup}" fill="#ef4a3a" stroke="#b92a1d" stroke-width="3.5"/><path d="${cup}" transform="translate(11 11) scale(.78)" fill="#a52518"/>${mid}<path d="M17 34 Q21 26 30 25" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/>`);
    const stuffing = spread(18, 337, 27, grain('#fffdf6')) + spread(6, 339, 25, black) + spread(5, 341, 25, dice(['#ff6b5b', '#ffd84a'], 8));
    const stuffDisc = S(`<circle cx="50" cy="50" r="44" fill="#e8c98a" stroke="#c39a4c" stroke-width="3"/>${spread(20, 337, 36, grain('#fffdf6')) + spread(7, 339, 33, black) + spread(6, 341, 33, dice(['#ff6b5b', '#ffd84a'], 10))}`);

    // eggplant bake, veggie burger
    const crisp = (c) => S(`<circle cx="50" cy="50" r="44" fill="${c}" stroke="#5b2f7a" stroke-width="5"/>${spread(20, 343, 35, dot([sh(c, -0.2), sh(c, 0.35)], 2.8))}`);
    const vegPatty = (c) => S(`<circle cx="50" cy="50" r="44" fill="${c}" stroke="${sh(c, -0.3)}" stroke-width="3"/>${spread(7, 345, 32, black)}${spread(7, 347, 34, dice(['#ffd84a', '#7cc46a', '#ff9a3c'], 7))}`);
    const vegPattySide = L(`<rect x="6" y="4" width="188" height="34" rx="16" fill="#8a6236" stroke="#5f4020" stroke-width="3"/>${[24, 56, 90, 124, 160].map((x, i) => `<ellipse cx="${x}" cy="${15 + (i % 2) * 10}" rx="7" ry="4.4" fill="#40304a"/><rect x="${x + 13}" y="${22 - (i % 2) * 10}" width="7" height="7" rx="2" fill="${['#ffd84a', '#7cc46a', '#ff9a3c'][i % 3]}"/>`).join('')}`, 42);
    const avoSide = L(`${[6, 56, 106, 150].map(x => `<path d="M${x} 20 Q${x + 20} -4 ${x + 44} 18 Q${x + 22} 12 ${x} 20Z" fill="#cfe58a" stroke="#6f9a3a" stroke-width="3" stroke-linejoin="round"/>`).join('')}`, 26);
    const bakeTop = sq('#ffd24d', `${[[28, 28], [70, 28], [28, 70], [70, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="18" fill="#f2b632" opacity=".8"/>`).join('')}${spread(8, 349, 40, dot(['#e2553a', '#d98f1f'], 3.4))}${spread(4, 351, 26, leaf(['#3f9d2a'], 0.6))}`);

    // breakfast things
    const spreadPath = 'M26 32 C22 22 30 18 38 22 C44 15 58 15 64 22 C74 18 80 26 74 34 L74 76 Q72 84 62 80 Q50 86 38 81 Q26 84 26 74Z';
    const avoSpread = S(`<path d="${spreadPath}" fill="#a9cf5a" stroke="#7da635" stroke-width="3" stroke-linejoin="round"/>${spread(9, 353, 22, dot(['#cfe58a', '#8bb53f'], 3))}`);
    const smoothie = (extra) => S(`<circle cx="50" cy="50" r="50" fill="#b86fd0"/><path d="M24 36 Q36 18 58 22 M70 74 Q58 84 42 80" fill="none" stroke="#dba6ea" stroke-width="5" stroke-linecap="round"/>${extra || ''}`);
    const granolaBits = spread(24, 355, 36, oat) + spread(5, 357, 30, raisin);
    const granolaLayer = L(`<path d="M8 12 Q20 2 36 9 Q54 0 72 8 Q92 0 110 8 Q130 1 148 8 Q168 2 192 12 V34 Q192 40 186 40 H14 Q8 40 8 34Z" fill="#d9a855" stroke="#a97a30" stroke-width="3" stroke-linejoin="round"/>${Array.from({ length: 22 }, (_, i) => `<ellipse cx="${18 + i * 7.8}" cy="${16 + (i * 7) % 18}" rx="5.4" ry="3.4" fill="${['#f7e8c4', '#ecd29a', '#c08a3a'][i % 3]}" transform="rotate(${i * 37} ${18 + i * 7.8} ${16 + (i * 7) % 18})"/>`).join('')}`, 44);
    const berry = inner(E('🍓')), blue = inner(E('🫐')), ban = coin('#fff0b0', '#f7e08a', 9);
    const oatBall = (c) => S(`<circle cx="50" cy="50" r="42" fill="${c}" stroke="${sh(c, -0.25)}" stroke-width="4"/>${spread(16, 359, 32, oat)}${spread(4, 361, 24, raisin)}`);
    const tacoBlack = L(`${inner(V.tacoBeef.h).replace(/#7b4a2d/gi, '#5a4256')}${[26, 54, 84, 116, 146, 172].map((x, i) => `<ellipse cx="${x}" cy="${i % 2 ? 26 : 40}" rx="10" ry="6.5" fill="#40304a" stroke="#241a2c" stroke-width="2" transform="rotate(${i * 40 - 60} ${x} ${i % 2 ? 26 : 40})"/>`).join('')}`, 70);
    const side = (svg, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${inner(svg)}</g>`;

    Object.assign(V, {
      chickpeas: { s: 'splat', n: 'chickpeas', h: can('#f2b84b', '🫘').replace(/<text[\s\S]*?<\/text>/, `<g transform="translate(29 30) scale(.42)">${spread(6, 301, 28, pea(11))}</g>`), d: { as: 'chickpeaPile' } },
      chickpeaPile: { n: 'chickpeas', h: chickpeaPile },
      blackBeans: { s: 'splat', n: 'black beans', h: can('#7a5a92', '🫘').replace(/<text[\s\S]*?<\/text>/, `<g transform="translate(29 30) scale(.42)">${spread(6, 303, 28, bean('#40304a'))}</g>`), d: { as: 'blackBeanPile' } },
      blackBeanPile: { n: 'black beans', h: blackPile },
      tahini: { s: 'splat', n: 'tahini', h: jar('#ecd9ae', '#8a6236', '🫙'), d: { as: 'tahiniZig' } },
      pbDollop: { h: dollop('#c98f52') },
      tahiniZig: { h: tahiniZig },
      carrotSticks: { n: 'carrot', h: carrotSticks },
      hummusMix: { h: blob('#ecd3a0', swirl('#c9a662')) },
      hummusServe: { s: 'thud', n: 'hummus', h: hummusServe },
      hummusPlate: { h: plateWrap(put(hummusServe, 25, 25, 0.5) + put(carrotSticks, 4, 8, 0.36, -10) + put(cukes, 60, 8, 0.36, 10) + put(cukes, 4, 58, 0.36) + put(carrotSticks, 60, 58, 0.36)) },
      falafelMix: { h: blob('#c9c07a', spread(12, 363, 32, dot(['#7aa04a', '#eccb86', '#a89a52'], 3.4))) },
      falafel: { s: 'thud', n: 'falafel', h: falafel, r: falafelRaw },
      pita: { s: 'thud', n: 'pita', h: pita('#eccf93') },
      falafelPita: { h: S(put(pita('#eccf93'), 2, 2, 0.96) + put(V.lettuceBits.h, 18, 18, 0.62) + put(falafel, 22, 24, 0.3) + put(falafel, 50, 26, 0.3) + put(falafel, 35, 50, 0.3) + put(V.tomatoBits.h, 40, 44, 0.42) + put(tahiniZig, 18, 20, 0.64)) },
      tofuCrisp: { n: 'tofu', h: S(spread(8, 211, 28, dice(['#eec57a', '#e3b05a'], 14))), r: V.tofuCubes.h },
      broccoliBits: { n: 'broccoli', h: S(spread(6, 365, 27, floret(1.15))) },
      stirFry: { s: 'splat', n: 'tofu and veggies', h: blob('#c98a3c', stirBits) },
      stirFryPlate: { h: plateWrap(put(V.riceMound.h, 8, 22, 0.52) + put(blob('#c98a3c', stirBits), 38, 24, 0.56)) },
      chickCurry: { h: fill('#e8a33a', 1, curryBits) },
      chickCurryBowl: { h: bowlWrap(put(S(`<circle cx="50" cy="50" r="50" fill="#e8a33a"/>${curryBits}`), 14, 14, 0.72) + put(V.riceMound.h, 30, 30, 0.4)) },
      tacoBeans: { h: tacoBlack, ar: 0.35 },
      beanTacos: { h: S(side(tacoBlack, 11, 20, 0.39) + side(V.tacoLettuce.h, 8, 14, 0.42) + side(V.tacoTomato.h, 11, 17, 0.39) + side(V.tacoShell.h, 4, 34, 0.46) + put(V.limeWedge.h, 64, 70, 0.3)) },
      avoMash: { h: blob('#a9cf5a', swirl('#7da635') + spread(10, 353, 32, dot(['#cfe58a', '#8bb53f'], 4))) },
      avoSpread: { s: 'splat', n: 'avocado', h: avoSpread },
      avoToast: { h: S(put(V.slice.h, 0, 0, 1) + put(avoSpread, 0, 0, 1) + put(V.capreseTomato.h, 32, 26, 0.24) + put(V.capreseTomato.h, 48, 50, 0.24)) },
      smoothieMix: { h: smoothie() },
      smoothieBowl: { h: bowlWrap(put(smoothie(), 14, 14, 0.72) + put(S(berry), 24, 26, 0.22) + put(S(berry), 40, 18, 0.22) + put(S(blue), 56, 28, 0.2) + put(S(blue), 62, 44, 0.2) + ban(34, 60, 0) + ban(48, 68, 0) + put(S(granolaBits), 40, 40, 0.24)) },
      oats: { s: 'poof', n: 'oats', h: sack('#d9b06a', '🌾'), d: { as: 'oatPile' } },
      oatPile: { h: S(spread(26, 367, 34, oat)) },
      raisins: { s: 'shake', n: 'raisins', h: box('#8e4a7a', '🍇'), d: { as: 'raisinBits' } },
      raisinBits: { h: S(spread(10, 369, 30, raisin)) },
      oatDough: { h: blob('#d2a45c', spread(26, 371, 36, oat) + spread(8, 373, 32, raisin)) },
      oatBite: { s: 'thud', n: 'oat bites', h: oatBall('#cf9f55') },
      oatBites: { h: plateWrap([[28, 32], [52, 24], [66, 46], [40, 50], [22, 56], [52, 66]].map(([x, y]) => put(oatBall('#cf9f55'), x - 13, y - 11, 0.28)).join('')) },
      granola: { s: 'crunch', n: 'granola', h: sack('#c98a3c', '🥣'), d: { as: 'granolaBits' } },
      granolaBits: { h: S(granolaBits) },
      granolaLayer: { h: granolaLayer, ar: 0.22, sink: 0.12 },
      granolaMix: { h: blob('#c98f42', spread(30, 375, 37, oat) + spread(8, 377, 32, dot(['#8a5a2b'], 3.6))), r: blob('#ecd9ae', spread(30, 375, 37, oat) + spread(8, 377, 32, dot(['#d9a85a'], 3.6))) },
      parfait: { h: S(`<path d="M24 12 H76 L70 84 Q69 92 61 92 H39 Q31 92 30 84Z" fill="#eaf7ff" stroke="#8fc5e8" stroke-width="3" stroke-linejoin="round"/><path d="M31 74 H69 L68 84 Q67 89 61 89 H39 Q33 89 32 84Z" fill="#fffdf8"/><path d="M30 60 H70 L69 74 H31Z" fill="#f0493a"/><path d="M29 48 H71 L70 60 H30Z" fill="#d9a855"/><path d="M28 28 H72 L71 48 H29Z" fill="#fffdf8"/>${[36, 46, 56, 64].map(x => `<circle cx="${x}" cy="67" r="1.6" fill="#ffe08a"/><ellipse cx="${x}" cy="54" rx="3.4" ry="2.2" fill="#f7e8c4"/>`).join('')}${put(S(berry), 30, 6, 0.28)}${put(S(blue), 50, 10, 0.22)}`) },

      vegMash: { h: blob('#a9814a', spread(9, 379, 32, black) + spread(9, 381, 34, dice(['#ffd84a', '#7cc46a', '#ff9a3c'], 7))) },
      vegPatty: { s: 'thud', n: 'veggie burger', h: vegPatty('#8a6236'), r: vegPatty('#b98f57') },
      vegPattySide: { h: vegPattySide, ar: 0.21, sink: 0.12 },
      avoSide: { h: avoSide, ar: 0.13, sink: 0.1 },
      vegBurger: { h: S(side(bunBottom, 6, 70, 0.44) + side(vegPattySide, 6, 55, 0.44) + side(V.tomatoSide.h, 9, 46, 0.41) + side(V.lettuceSide.h, 5, 37, 0.45) + side(bunTop, 6, 6, 0.44)) },
      shakshuka: { h: S(`<circle cx="50" cy="50" r="47" fill="#3b4250" stroke="#252a34" stroke-width="3"/><circle cx="50" cy="50" r="40" fill="#dd4a30"/><g transform="translate(50 50) scale(.8) translate(-50 -50)">${shakBits}</g>${put(S(egg), 18, 20, 0.34)}${put(S(egg), 50, 26, 0.34)}${put(S(egg), 30, 50, 0.34)}${spread(6, 383, 30, leaf(['#3f9d2a'], 0.5))}`) },
      pepperSeeds: { n: 'pepper', h: cupArt(`<circle cx="50" cy="50" r="17" fill="#f7e2b0" stroke="#d9b56a" stroke-width="2"/>${spread(12, 385, 15, dot(['#fffbe8'], 3))}`) },
      pepperCup: { s: 'thud', n: 'red pepper', h: cupArt('') },
      stuffing: { s: 'splat', n: 'filling', h: stuffDisc },
      stuffMix: { h: blob('#e8c98a', spread(26, 387, 36, grain('#fffdf6')) + spread(8, 389, 33, black) + spread(8, 391, 34, dice(['#ff6b5b', '#ffd84a'], 9))) },
      stuffedPeppers: { h: plateWrap([[7, 18], [49, 18], [28, 50]].map(([x, y]) => put(cupArt(stuffing), x, y, 0.44) + put(cheeseMelt, x + 11, y + 11, 0.22)).join('')) },
      brocSoupFill: { h: fill('#f3dc94', 1, soupBits) },
      brocSoup: { h: fill('#f5c451', 1, soupBits) },
      brocSoupBowl: { h: bowlWrap(put(S(`<circle cx="50" cy="50" r="50" fill="#f5c451"/>${soupBits}`), 14, 14, 0.72)) },
      vegBroth: { s: 'pour', n: 'veggie broth', h: V.chickenBroth.h.replace(/🐔|🐓|🐥|🍗/g, '🥕'), d: { as: 'broth', at: 'fill' } },
      risotto: { h: risottoArt },
      risottoBowl: { h: bowlWrap(put(risottoArt, 13, 13, 0.74) + spread(3, 393, 12, leaf(['#3f9d2a'], 0.5))) },
      feta: { s: 'thud', n: 'feta cheese', h: S('<path d="M12 40 L58 22 L90 36 L44 56Z" fill="#fff" stroke="#d3ccb8" stroke-width="3" stroke-linejoin="round"/><path d="M12 40 L44 56 V82 L12 64Z" fill="#f3efe2" stroke="#d3ccb8" stroke-width="3" stroke-linejoin="round"/><path d="M44 56 L90 36 V60 L44 82Z" fill="#e8e2cf" stroke="#d3ccb8" stroke-width="3" stroke-linejoin="round"/><g fill="#d3ccb8"><circle cx="42" cy="38" r="2.4"/><circle cx="60" cy="34" r="2"/><circle cx="26" cy="58" r="2.4"/><circle cx="66" cy="58" r="2.4"/></g>') },
      fetaCubes: { n: 'feta cheese', h: S(spread(7, 395, 28, fetaDice)) },
      greekMix: { h: S(greekBits) },
      greekSalad: { h: bowlWrap(put(S(greekBits + spread(6, 405, 28, fetaDice)), 6, 6, 0.88)) },
      eggplantCrisp: { s: 'thud', n: 'eggplant', h: crisp('#dc9a3c'), r: crisp('#f1e2bd') },
      eggplantBake: { h: S(`<rect x="3" y="10" width="94" height="82" rx="14" fill="#e2703a" stroke="#b34f22" stroke-width="3"/>${put(bakeTop, 11, 15, 0.78)}`) },
    });
  }

  window.ART = { V, VESSEL, OVEN, FREEZER, chef, E, S, ICON };
})();
