// O mesmo relógio comanda a mastigação desenhada e os estalos reais da noz.
function estadoEsquilo(t) {
  const fase = (((t * 1.25) % 5.5) + 5.5) % 5.5;
  const pulso = Math.floor((t * 20 - Math.PI / 2) / (2 * Math.PI));
  const instante = (pulso * 2 * Math.PI + Math.PI / 2) / 20;
  return { fase, pulso, desdePico: t - instante };
}

// Little Buddy • animações dos universos.
const WorldScene = (() => {
  const layered = true;
  const $ = (s) => document.getElementById(s),
    canvas = $('world-art'),
    ctx = canvas.getContext('2d', { alpha: layered }),
    C = ctx;
  let seed = 733;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    R = Array.from({ length: 420 }, () => [rand(), rand(), rand(), rand(), rand()]),
    { sin, cos, PI, abs, pow } = Math,
    tau = 2 * PI;
  const pics = ['Nubi', 'Mizu', 'Mori', 'Drackar'].map((n) => {
    let i = new Image();
    i.src = asset(n + '.webp');
    return i;
  });
  // w identifica o mundo (0 Nubi, 1 Mizu, 2 Mori, 3 Drackar). t conta segundos.
  const disponiveis = new Set();
  let w = 0,
    t = 0,
    paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
    prev = 0,
    left = 0,
    topY = 0,
    scale = 1,
    ready = false;
  let larguraCSS,
    alturaCSS,
    ajustarCena = true;
  let limiteCalculadora, placaMori, limiteBuddy;
  function resize() {
    // Leia os limites da interface só quando a janela ou o mundo mudar.
    limiteCalculadora = document.querySelector('.calc').getBoundingClientRect().left;
    limiteBuddy = document.querySelector('.buddy').getBoundingClientRect();
    placaMori = document.querySelector('.pedestal').getBoundingClientRect();
    const d = Math.min(1.5, devicePixelRatio, 1600 / Math.max(innerWidth, innerHeight));
    larguraCSS = canvas.clientWidth;
    alturaCSS = canvas.clientHeight;
    const largura = Math.floor(larguraCSS * d);
    const altura = Math.floor(alturaCSS * d);
    if (canvas.width !== largura) canvas.width = largura;
    if (canvas.height !== altura) canvas.height = altura;
    ajustarCena = true;
  }
  resize();
  window.addEventListener('resize', () => {
    resize();
    if (ready && enabled) render();
  });
  const mod = (x, y) => ((x % y) + y) % y;
  function line(x, y, a, b, col, r) {
    C.beginPath();
    C.moveTo(x, y);
    C.lineTo(a, b);
    C.strokeStyle = col;
    C.lineWidth = r;
    C.stroke();
  }
  function oval(x, y, a, b, col, rot = 0) {
    C.beginPath();
    C.ellipse(x, y, a, b, rot, 0, tau);
    C.fillStyle = col;
    C.fill();
  }
  function glow(x, y, r, col, alpha = 1) {
    const g = C.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + '00');
    C.save();
    C.globalAlpha *= alpha;
    C.fillStyle = g;
    C.fillRect(x - r, y - r, 2 * r, 2 * r);
    C.restore();
  }
  function star(x, y, r, col) {
    C.beginPath();
    C.moveTo(x, y - r);
    for (let i = 1; i <= 8; i++) {
      let a = (i * PI) / 4 - PI / 2,
        l = i % 2 ? r * 0.21 : r;
      C.lineTo(x + l * cos(a) * 0.76, y + l * sin(a));
    }
    C.fillStyle = col;
    C.fill();
  }
  function curve(col, r, pts) {
    C.beginPath();
    C.moveTo(...pts.slice(0, 2));
    C.bezierCurveTo(...pts.slice(2));
    C.strokeStyle = col;
    C.lineWidth = r;
    C.stroke();
  }
  function rays(x, col) {
    C.save();
    C.globalCompositeOperation = 'screen';
    for (let i = 0; i < 13; i++) {
      let z = x + i * 36 + 18 * sin(t * 0.52 + i),
        d = sin(i * 32) * 300 - 180 + 45 * sin(t * 0.35 + i),
        s = 15 + 35 * (1 + cos(i));
      let g = C.createLinearGradient(z, 0, z + d, 560);
      g.addColorStop(0, col);
      g.addColorStop(1, '#fff0');
      C.fillStyle = g;
      C.globalAlpha = 0.08 + 0.065 * sin(t + i);
      C.beginPath();
      C.moveTo(z, 0);
      C.lineTo(z + s * 0.28, 0);
      C.lineTo(z + d + s, 560);
      C.lineTo(z + d - 45, 560);
      C.fill();
    }
    C.restore();
  }
  const smooth = (x) => {
      x = Math.max(0, Math.min(1, x));
      return x * x * (3 - 2 * x);
    },
    gate = (x, a, b, c, d) => smooth((x - a) / (b - a)) - smooth((x - c) / (d - c));
  function at(x, y, r = 0, s = 1, h = s) {
    C.save();
    C.translate(x, y);
    C.rotate(r);
    C.scale(s, h);
  }
  function end() {
    C.restore();
  }
  function grad(x, y, u, v, ...cols) {
    const g = C.createLinearGradient(x, y, u, v);
    cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
    return g;
  }
  // Os mesmos contornos são usados em quadros sucessivos. Limite para curvas variáveis.
  const contornos = new Map();
  function shape(d, f, l, r = 1) {
    let p = contornos.get(d);
    if (!p) {
      p = new Path2D(d);
      if (contornos.size < 256) contornos.set(d, p);
    }
    if (f) {
      C.fillStyle = f;
      C.fill(p);
    }
    if (l) {
      C.strokeStyle = l;
      C.lineWidth = r;
      C.stroke(p);
    }
    return p;
  }
  function eye(x, y, r, close, iris, dir = 1) {
    at(x, y, 0, r / 6, r / 6);
    oval(0, 0, 7, 7, '#ffedcf80');
    if (close > 0.9) curve('#2a1d32', 1.6, [-5, 0, -2, 3, 3, 3, 6, 0]);
    else {
      C.scale(1, 1 - close);
      oval(0, 0, 6, 6.2, '#19142b');
      oval(0, 0.4, 5, 5, iris);
      oval(dir, -0.6, 3.8, 4.3, '#140f23');
      oval(2, -2, 1.8, 1.8, 'white');
      oval(-2.2, 2, 0.76, 0.76, '#fff8cf');
      curve('#29233c', 1.5, [-7, -4, -4, -3, -2, -10, 5, -4]);
    }
    end();
  }
  const blink = (q) => pow(Math.max(0, cos(q * 2.42)), 132);

  // Animais e movimentos articulados
  function fox(x, y, k, s, delay) {
    let a = t * 1.23 - delay,
      m = mod(a, 8),
      look = gate(m, 1.15, 2.55, 5.25, 6.7),
      nod = gate(m, 3, 3.34, 3.42, 3.83),
      breath = sin(a * 2.6);
    at(x, y, 0, k * s, s);
    oval(-8, 1, 88, 9, '#30497668');
    oval(-6, 0, 52, 5, '#2c3e7090');
    const fur = grad(-42, -80, 24, -56, '#819ee0', '#d1e5ff', '#fffdf2'),
      rim = '#f5feff';
    at(-28, -16, 0.19 * sin(a * 1.73) - 0.1);
    shape(
      'M6 12 Q-37 21 -64 6 C-99 -14 -73 -42 -103 -68 Q-83 -67 -68 -52 L-74 -63 Q-34 -54 -36 -30 L-29 -39 Q-23 -11 6 -8Z',
      grad(-60, -57, -77, 3, '#fffef4', '#bad6ff', '#7996d1', '#daeaff'),
      rim,
      1.4,
    );
    for (let j = 0; j < 16; j++)
      curve('#f3fbff80', 0.8, [
        -7,
        j * 0.65,
        -79,
        -1 - j,
        -40 - j * 3,
        -52,
        -96 + j,
        -62 + j * 0.9,
      ]);
    end();
    at(0, 0, 0, 1, 1 + 0.019 * breath);
    shape(
      'M-46 -6 C-62 -38 -20 -62 -15 -92 L14 -100 C13 -68 49 -46 22 -12 Q10 3 -46 -6Z',
      fur,
      rim,
    );
    oval(-25, -22, 26, 22, grad(-50, -31, -4, -8, '#9eb4eb', '#faffff'));
    oval(-13, -4, 24, 6, '#d4e3ff');
    for (let j of [7, 27]) {
      at(j, -2);
      shape(
        'M-7 -41 Q-8 -26 -5 -6 Q-7 3 12 2 Q16 -4 7 -6 L9 -42Z',
        grad(-8, 0, 12, 0, '#8da9df', '#fcf7ef'),
      );
      end();
    }
    shape(
      'M-16 -90 Q-15 -69 -25 -55L-17 -58L-20 -42L-12 -47Q-8 -34 3 -27L3 -34L17 -26L16 -33L30 -28L26 -38L37 -39L29 -51L35 -48L21 -89Z',
      grad(3, -92, 2, -31, '#8caadc', '#e6f6ff', '#fff7db'),
      rim,
      0.9,
    );
    for (let j = 0; j < 15; j++)
      curve('#eefaff99', 1, [
        -12 + j * 2,
        -70,
        -11 + j * 2,
        -62,
        -14 + j * 3,
        -55,
        -19 + j * 3,
        -45 + 7 * sin(j),
      ]);
    at(
      3,
      -87,
      (k === 1 ? 0.24 : -0.21) * look - 0.58 * (1 - look) + 0.047 * sin(a * 2) + nod * 0.14,
    );
    const ear = (x, ang, back) => {
      at(x, -17, ang);
      shape('M-10 2 Q-16 -9 -10 -33 Q-7 -37 2 -23Q11 -12 10 1Z', back ? '#9db9e5' : fur, rim, 1.25);
      shape(
        'M-6 -4 Q-11 -14 -8 -28 Q3 -16 5 -7 L1 -9 L1 -4Z',
        grad(0, -27, 0, 0, '#a590c8', '#f3c6d3'),
      );
      end();
    };
    ear(14, 0.63 + 0.16 * sin(a * 4), true);
    for (let j of [-1, 1]) {
      at(j * 5, -21, j * 0.23, j * 0.75, 0.78);
      C.shadowBlur = 7;
      C.shadowColor = '#72eeff';
      for (let p of [
        [0, 1, 4, -26, 25, -30, 30, -52],
        [8, -20, 9, -32, 4, -34, 8, -44],
        [19, -32, 36, -31, 38, -38, 44, -43],
        [25, -39, 22, -44, 21, -47, 24, -54],
      ]) {
        curve('#d3fbff', 2.1, p);
        star(p[6], p[7], 3, 'white');
      }
      end();
    }
    shape(
      'M-22 -12 C-14 -33 16 -31 24 -13 Q28 -4 43 -4 Q43 10 16 16 L-7 22L-4 17L-21 20L-17 13L-29 11L-22 5L-29 1Z',
      grad(-19, 14, 12, -14, '#93b1ec', '#daeaff', '#fff9e9'),
      rim,
      1.2,
    );
    ear(-14, -0.54 + 0.32 * pow(Math.max(0, sin(a * 5)), 12), false);
    shape('M-16 6 Q2 11 15 2 L40 -3Q38 11 16 16L0 17L4 14Z', '#fffcf2');
    oval(41, -3, 4.7, 3.3, '#20203a', -0.19);
    oval(42, -4, 1.7, 0.7, 'white');
    curve('#756388', 1, [22, 6, 27, 8, 35, 5, 40, 1]);
    const cicloVoz = Math.floor(t / 9.6);
    const faseVoz = mod(t, 9.6);
    if ((cicloVoz % 2 === 0) === (k === 1)) {
      const abre = gate(faseVoz, 2.79, 3.2, 3.86, 4.24) * (0.45 + 0.55 * abs(sin(t * 8)));
      if (abre > 0.06) oval(30, 6, 5.8 * abre, 2.9 * abre, '#60516c', -0.18);
    }
    eye(12, -6, 5.1, blink(a + 0.6), '#147aaa');
    for (let j = 0; j < 3; j++) oval(-1 - j * 4, 1 - (j % 2) * 3, 1.2, 1.1, '#fff');
    end();
    end();
    end();
  }
  function squirrel() {
    let m = estadoEsquilo(t).fase,
      eat = gate(m, 0.3, 1.1, 3.55, 4.12),
      bite = eat * (0.5 + 0.5 * sin(t * 20)),
      sniff = sin(t * 4);
    at(183, 498, 0, 1.18);
    oval(-6, 2, 75, 8, '#3b1a068c');
    let red = grad(-35, -80, 12, -53, '#632108', '#b54412', '#fc922c'),
      cream = grad(0, -61, 17, -15, '#f7b363', '#fff1c1', '#dc9048');
    at(-23, -19, -0.095 + 0.1 * sin(t * 2.45) + 0.08 * (1 - eat));
    const plume = shape(
      'M5 3 C-41 27 -101 -20 -82 -85 C-72 -123 -21 -127 -12 -93 Q-4 -64 -42 -61 C-25 -79 -43 -90 -51 -73 C-64 -46 -25 -16 2 -25 Z',
      grad(-78, -107, -45, -6, '#ffbb58', '#dc671a', '#9a390e', '#74300c'),
      '#ffd079',
      1.1,
    );
    C.clip(plume);

    glow(-62, -92, 54, '#ffd668', 0.37);
    curve('#ffde8e88', 1.3, [-79, -87, -70, -110, -45, -117, -32, -108]);
    end();
    oval(-8, -41, 31, 44, red, 0.25);
    oval(10, -42, 18, 35, cream, 0.15);
    oval(-21, -22, 25, 22, grad(-46, -32, -9, -10, '#822f08', '#eb8225', '#a7440b'));
    oval(-4, -4, 26, 6, '#ac460e');
    for (let j = 0; j < 3; j++) line(13, -7 + 2 * j, 20, -5 + 2 * j, '#6c290d', 1);
    let nx = 40 - 1 * eat,
      ny = -38 - eat * 16 + bite * 2;
    curve('#873912', 11, [6, -57, 15, -31, nx + 11, ny + 14, nx + 8, ny]);
    at(8, -86 + eat * 7 + 2 * bite, 0.41 * eat - 0.17 + 0.065 * bite + 0.04 * sniff);
    for (let x of [-15, 8]) {
      at(x, -16, -0.27 + 0.1 * sin(t * 7 + x));
      shape('M-7 6 Q-13 -5 -8 -27 L-4 -20 L-1 -26 Q13 -11 7 5Z', red, '#ffbd62');
      oval(-1, -7, 4, 10, '#7c2c13');
      end();
    }
    shape(
      'M-26 4 Q-30 -25 0 -25 Q16 -25 24 -9 L35 1 Q34 19 2 23 Q-24 24 -26 4',
      grad(-21, 13, 11, -17, '#8a2b07', '#dc6311', '#ffad42'),
      '#f7b253',
    );
    oval(13, 11 + bite, 19, 10, cream, -0.15);
    oval(33, 1, 4, 2.9, '#38201a');
    eye(10, -5, 7.3, blink(t + 0.52), '#914420');
    curve('#753017', 1.5, [20, 10 + bite, 24, 12 + 3 * bite, 30, 8, 32, 4]);
    for (let j = 0; j < 3; j++) line(24, 6, 47, 3 + j * 5, '#ffe9c4bb', 0.55);
    end();
    at(nx, ny, 0.38 * sin(t * 2));
    oval(0, 0, 11, 14, grad(-11, -6, 10, 2, '#84430c', '#faca72', '#ad560b'));
    for (let j = -2; j <= 2; j++)
      curve('#824215', 0.85, [j * 3, -9, j * 3 + 4, -5, j * 3 - 1, 0, j * 3, 7]);
    oval(0, 8, 12, 6, '#703913');
    curve('#5b2806', 2, [0, 12, 0, 15, 3, 15, 4, 17]);
    end();
    curve('#bc550e', 12, [-3, -52, 7, -23, nx - 14, ny + 5, nx - 6, ny + 4]);
    for (let j = 0; j < 3; j++)
      curve('#ffb05a', 2, [
        nx - 11,
        ny + 5 + j * 2,
        nx - 9,
        ny + j * 2,
        nx - 5,
        ny + j * 2,
        nx - 2,
        ny + 1 + j * 2,
      ]);
    for (let j = 0; j < 4; j++) {
      let f = mod(t * 1.75 + j * 0.25, 1);
      if (eat > 0.8) oval(nx + 7 + 16 * f, ny - 8 + 52 * f * f, 1.3, 1.8, '#ffe29a');
    }
    end();
  }
  function turtle() {
    const q = t * 2.85,
      u = t * 0.4 - 0.86,
      sw = sin(q),
      face = 1,
      x =
        (canvas.width < canvas.height
          ? 640 +
            433 * sin(t * 0.28 - 1.13) +
            450 * Math.sign(sin(t * 0.28 - 1.13)) * pow(abs(sin(t * 0.28 - 1.13)), 14)
          : mod(t * 111 + 1005, 1650) - 185) +
        8 * sin(q),
      y = 173 + 53 * sin(u * 2 + 0.7) + 6 * sin(q);
    at(x, y, 0.1 * cos(u * 2) - 0.06 * sw, 0.92 + 0.13 * sin(u));
    if (canvas.width < canvas.height) C.scale(cos(t * 0.28 - 1.13) > 0 ? 1 : -1, 1);
    const skin = grad(-12, -16, 5, 21, '#2f7962', '#9ea94f', '#fff3ae'),
      edge = '#f4da88';
    function fin(x, y, r, back, far) {
      at(x, y, r, far ? 0.68 : 1, far ? 0.61 : 1);
      const d = 'M-15 -5 C14 -11 28 14 14 47 Q-5 85 -49 93 Q-58 91 -43 75 C-24 50 -24 36 -23 25Z';
      const p = shape(d, grad(-33, 60, 18, 62, '#265f54', '#529176', '#c1c67f'), edge, 2);
      C.clip(p);
      for (let j = 0; j < 44; j++) {
        let [a, b, c] = R[j];
        oval(a * 74 - 54, 90 * b, 3 + 4 * c, 5 + c * 3, '#174b42ad', 0.43);
      }
      end();
    }
    // As nadadeiras distantes ficam abaixo da linha do casco.
    function traseira(x, y, angulo, tamanho) {
      at(x, y, angulo, tamanho);
      const p = shape(
        'M5 -8Q-14 -14 -43 4C-65 18 -55 24 -35 21Q-5 18 5 6Z',
        grad(-38, 4, 1, 18, '#2a665a', '#87ab74', '#e3cd87'),
        edge,
        1.55,
      );
      C.clip(p);
      for (let j = 0; j < 15; j++) {
        const [a, b] = R[j];
        oval(-50 + 48 * a, 22 * b - 5, 3.7, 2.7, '#285f52ad', -0.3);
      }
      end();
    }
    traseira(-74, 6, 0.16 + 0.09 * sw, 0.8);
    fin(56, 7, -0.64 + 0.26 * sin(q + 0.54), false, true);
    traseira(-68, 13, -0.35 + 0.19 * sin(q + 0.8), 1);
    at(60, 1, -0.19 + 0.09 * sin(q + 0.44));
    shape('M-11 -19 Q16 -10 36 -21 Q65 -25 65 1 Q56 14 38 12 L-10 23Z', skin, edge);
    oval(42, -4, 25, 17, skin);
    for (let i = 0; i < 13; i++) {
      const [a, b] = R[i];
      oval(18 + a * 34, -16 + 23 * b, 3.5, 2.3, '#325e39');
    }
    eye(49, -8, 6, blink(t + 0.18), '#987b25');
    oval(64, -5, 1.3, 1, '#132822');
    curve('#344832', 1.4, [41, 4, 47, 9, 57, 5, 66, 1]);
    end();
    shape('M-99 6 Q-22 74 78 7Z', grad(0, 5, 0, 38, '#734b20', '#efc765', '#f8ebaf'), edge);
    const shell = shape(
      'M-101 6 C-83 -55 -3 -81 56 -37 Q72 -23 80 7 Q-11 35 -101 6Z',
      grad(-35, -56, 4, 21, '#eab64f', '#86701a', '#494c22', '#264937'),
      edge,
      2.3,
    );
    C.save();
    C.clip(shell);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 7; i++) {
        let x = -118 + i * 42 + (j % 2) * 20,
          y = -57 + 32 * j;
        at(x, y, -0.12);
        shape(
          'M-20 -10 L0 -20 L20 -10 L20 10 L0 20 L-20 10Z',
          grad(0, -14, 10, 18, '#c79c43', '#796124', '#39452a'),
          '#f0d27e',
          1.6,
        );
        for (let a = 0; a < 12; a++)
          line(0, 1, 17 * cos(a * 0.524), 16 * sin(a * 0.524), '#ffc34a55', 1.3);
        end();
      }
    curve('#fff6b276', 6, [-97, -9, -44, -69, 16, -56, 43, -43]);
    end();
    fin(44, 15, 0.14 + 0.53 * sin(q) + 0.1 * sin(q * 2), false, false);
    end();
  }
  // Desenho em perfil. O cabelo, as quatro asas, os braços e a saia têm pivôs próprios.
  function vagalumes() {
    for (let [a, b, c, d] of R.slice(65, 135)) {
      let x = 1280 * a + 30 * sin(t * 0.81 + b * 14),
        y = 720 * b + 18 * cos(t * 0.93 + a * 34),
        q = 0.5 + 0.5 * sin(t * 2 + c * 40);
      glow(x, y, 4 + q * 13, '#ffb751', 0.46 * q);
      oval(x, y, 1.65 * q, 1.65 * q, '#fffcc7');
    }
  }
  function fish(x, y, s, k, col, phase) {
    C.save();
    C.translate(x, y);
    C.scale(k * s, s);
    C.rotate(0.1 * sin(phase * 0.3));
    const q = sin(phase);
    C.beginPath();
    C.moveTo(-12, 0);
    C.lineTo(-27 + 4 * q, -10 + 3 * q);
    C.quadraticCurveTo(-24, 0, -27 + 4 * q, 10 + 3 * q);
    C.closePath();
    C.fillStyle = col;
    C.fill();
    oval(-3, -6, 9, 3.6, col, 0.26);
    let g = C.createLinearGradient(0, -9, 0, 9);
    g.addColorStop(0, '#fcffcf');
    g.addColorStop(0.35, col);
    g.addColorStop(1, '#125890');
    oval(0, 0, 17, 8.5, g);
    oval(-2, 2, 7, 2.5, '#ffedb388', -0.26 + 0.27 * q);
    oval(10, -1, 2.6, 2.6, 'white');
    oval(11, -1, 1.8, 1.8, '#112443');
    C.restore();
  }
  function jelly(x, y, s) {
    C.save();
    C.translate(x, y);
    C.scale(s, s);
    glow(0, 0, 68, '#ff82ea', 0.36);
    for (let j = -4; j <= 4; j++) {
      let z = j * 5;
      curve('#ffe2ffcf', j % 2 ? 1 : 2, [
        z,
        0,
        z + 23 * sin(t * 3 + j),
        35,
        z - 20 * cos(t * 2 + j),
        49,
        z + 16 * sin(t * 2 + j),
        91 - abs(z) * 2,
      ]);
    }
    let f = 1 + 0.15 * sin(t * 3);
    C.scale(f, 1 / f);
    C.beginPath();
    C.arc(0, 0, 30, PI, tau);
    C.quadraticCurveTo(0, 13, -30, 0);
    let g = C.createLinearGradient(0, -30, 0, 6);
    g.addColorStop(0, '#fff7e4');
    g.addColorStop(0.5, '#fc81d5cc');
    g.addColorStop(1, '#db56b855');
    C.fillStyle = g;
    C.fill();
    C.strokeStyle = '#ffe9fa';
    C.stroke();
    for (let j = -2; j <= 2; j++) oval(j * 10, 1, 4, 3, '#ffebee');
    C.restore();
  }
  function ocean() {
    for (let j = 0; j < 3; j++) {
      let q = t + j * 1.8;
      jelly(
        1015 + j * 79 + 32 * sin(q * 0.58),
        110 + j * 19 + 30 * sin(q * 0.9) + 6 * cos(t * 3),
        0.57 + j * 0.24,
      );
    }

    for (let j = 0; j < 3; j++) {
      let k = j === 1 ? -1 : 1;
      for (let i = 0; i < 12; i++) {
        if (j === 1 && i < 5) {
          let u = mod(t - 2.1 - i * 0.38, 19);
          if (u < 13.4) {
            let s = 0.14 + 0.76 * smooth(u / 3.7),
              x = 1001 - 86 * u + 8 * sin(u * 1.7),
              y = 289 + smooth(u / 3) * (42 + 21 * sin(u * 1.8 + i * 0.52) + i * 9);
            C.save();
            C.globalAlpha = smooth(u / 0.4);
            fish(x, y, s, -1, ['#ffb538', '#fb7894', '#39e6e0'][i % 3], t * 9 + i);
            C.restore();
          }
          continue;
        }
        let [a, b, c] = R[16 * j + i],
          x = mod(k * (t * (83 + j * 23) + 45 * i + 11 * a) + j * 465 + 385, 1470) - 95,
          y =
            175 +
            j * 139 +
            40 * ((i % 3) - 1) +
            18 * (b - 0.5) +
            21 * sin(t * 1.02 + j + i * 0.19) +
            6 * sin(t * 3 + a * 8);
        fish(x, y, 0.36 + 0.46 * c + j * 0.22, k, ['#ffb31e', '#13e2ed', '#ff7047'][j], t * 9 + i);
      }
    }
    for (let [a, b, c, d] of R.slice(0, 59)) {
      let x = 1280 * a + 9 * cos(4 * b + t * 1.17),
        y = 752 - mod(800 * d + t * (45 + 70 * c), 810),
        r = 1 + 8 * b * b;
      C.strokeStyle = '#dbffffaa';
      C.lineWidth = 0.9;
      C.beginPath();
      C.arc(x, y, r, 0, tau);
      C.stroke();
      oval(x - r * 0.32, y - r * 0.45, r * 0.24, r * 0.16, '#fff', -0.48);
    }
  }
  function forest() {
    for (let [a, b, c, d] of R.slice(0, 76)) {
      let x = 1280 * a + 40 * cos(1.07 * t + c * 45),
        y = 720 * b + 24 * sin(t * 1.25 + c * 33),
        q = pow(0.5 + 0.5 * sin(t * 2 + d * 66), 2);
      if ((x - 159) ** 2 + (y - 283) ** 2 < 48 ** 2) continue;
      glow(x, y, 21 * q + 1, '#dfff42', 0.71);
      oval(x, y, 2.7 * q, 2.7 * q, '#fffeb5');
    }
  }
  function ice() {
    for (let [a, b, c, d] of R.slice(0, 290)) {
      let x =
          mod(
            1360 * a + 19 * sin(t * 0.82 + c * 23) + t * (24 + 22 * c) + 8 * cos(t * 1.12 + b * 6),
            1360,
          ) - 40,
        y = mod(780 * b + t * (22 + 60 * c), 780) - 30,
        r = 0.6 + 3.1 * c * c;
      if (d > 0.94) {
        for (let j = 0; j < 3; j++) {
          let dx = cos(t + (j * PI) / 3) * r * 2.4,
            dy = sin(t + (j * PI) / 3) * r * 2.4;
          line(x - dx, y - dy, x + dx, y + dy, '#effaffdf', 1.35);
        }
      } else oval(x, y, r, r, '#fffC');
    }
  }
  // Coordenadas dos galhos da pintura, da base à ponta. A rigidez cai com a distância da raiz.
  const rigs = [
    [
      [110, 72, 107, 165, 58, 8],
      [248, 31, 254, 171, 90, 10],
      [394, 42, 395, 105, 35, 5],
      [429, 86, 441, 176, 54, 9],
      [507, 172, 512, 237, 36, 6],
      [539, 221, 545, 266, 25, 5],
      [493, 0, 550, 85, 58, 7],
      [1088, 305, 1110, 129, 154, 10],
      [872, 381, 912, 273, 98, 7],
      [781, 532, 755, 367, 63, 7],
      [817, 478, 893, 412, 63, 9],
      [290, 714, 223, 591, 80, 7],
      [465, 720, 505, 620, 79, 9],
      [40, 495, 91, 555, 58, 7],
      [951, 513, 1034, 428, 91, 7],
    ],
    [
      [26, 413, 62, 177, 91, 15],
      [40, 393, 151, 223, 77, 13],
      [99, 398, 233, 277, 68, 12],
      [107, 407, 225, 367, 40, 6],
      [52, 116, 95, 30, 81, 7],
      [287, 504, 273, 420, 58, 5],
      [400, 595, 426, 502, 75, 15],
      [495, 677, 535, 595, 92, 17],
      [336, 669, 354, 590, 58, 11],
      [194, 729, 180, 657, 46, 7],
      [1097, 642, 1060, 555, 54, 8],
      [1122, 622, 1119, 520, 38, 6],
      [1215, 562, 1161, 464, 42, 7],
      [1268, 528, 1220, 404, 57, 8],
      [1248, 627, 1264, 559, 56, 7],
      [485, 170, 485, 107, 43, 4],
      [545, 215, 617, 225, 28, 3],
      [584, 530, 515, 444, 36, 4],
      [1133, 676, 1062, 650, 33, 4],
      [994, 708, 957, 648, 44, 6],
      [467, 249, 463, 324, 27, 6],
      [568, 257, 582, 334, 27, 6],
    ],
    [
      [40, 14, 84, 67, 54, 7],
      [5, 100, 52, 157, 57, 7],
      [183, 0, 284, 38, 48, 8],
      [847, 7, 851, 152, 51, 12],
      [1048, 12, 1050, 226, 59, 14],
      [1089, 23, 1091, 98, 34, 5],
      [574, 128, 583, 207, 24, 5],
      [650, 31, 655, 113, 20, 4],
      [242, 146, 209, 222, 42, 4],
      [339, 187, 361, 123, 61, 5],
      [234, 234, 241, 336, 25, 3],
      [30, 467, 90, 355, 48, 9],
      [20, 461, 97, 421, 29, 5],
      [153, 461, 189, 402, 41, 5],
      [19, 688, 35, 552, 35, 7],
      [94, 688, 125, 555, 48, 6],
      [356, 566, 404, 469, 27, 6],
      [394, 631, 455, 517, 37, 8],
      [453, 630, 527, 531, 42, 9],
      [510, 607, 578, 581, 19, 4],
      [1205, 371, 1182, 280, 31, 6],
      [665, 333, 624, 240, 45, 6],
      [682, 331, 747, 308, 41, 6],
      [1173, 646, 1236, 547, 48, 8],
      [1214, 707, 1250, 627, 50, 7],
      [550, 681, 572, 618, 34, 6],
      [823, 394, 818, 451, 16, 3],
    ],
    [
      [62, 105, 152, 181, 49, 8],
      [131, 42, 213, 102, 37, 8],
      [140, 38, 256, 68, 28, 7],
      [216, 1, 310, 23, 27, 6],
      [8, 237, 54, 316, 27, 6],
      [77, 430, 80, 226, 40, 6],
      [143, 442, 139, 296, 42, 6],
      [164, 266, 166, 197, 18, 2.8],
      [1146, 436, 1145, 298, 43, 8],
      [1253, 427, 1251, 187, 65, 12],
      [1222, 414, 1222, 261, 33, 6],
      [1180, 406, 1180, 325, 20, 4],
      [977, 407, 978, 347, 24, 3],
      [948, 420, 947, 358, 15, 3],
      [1201, 693, 1175, 555, 42, 10],
      [1240, 656, 1235, 518, 42, 9],
      [1105, 685, 1131, 629, 32, 5],
      [259, 681, 294, 599, 44, 7],
      [200, 634, 240, 567, 35, 7],
      [51, 664, 51, 552, 45, 6],
      [346, 531, 366, 493, 24, 4],
    ],
  ];
  // Os recortes têm o seu próprio material, e só esta segunda passagem recebe vento.
  rigs[1].push(
    [245, 0, 297, 48, 61, 8],
    [388, 0, 435, 67, 48, 10],
    [105, 10, 138, 113, 47, 8],
    [415, 455, 450, 525, 54, 12],
    [534, 488, 546, 548, 48, 12],
    [1143, 679, 1149, 557, 55, 15],
    [1036, 687, 1038, 556, 55, 13],
    [674, 567, 676, 508, 37, 9],
  );
  rigs[2].push(
    [311, 178, 350, 119, 51, 7],
    [419, 171, 446, 203, 29, 6],
    [172, 163, 203, 124, 41, 5],
    [260, 201, 237, 156, 47, 5],
    [1229, 225, 1203, 302, 49, 9],
    [1280, 362, 1226, 304, 49, 12],
    [679, 385, 711, 307, 49, 8],
    [758, 407, 765, 355, 33, 5],
    [269, 214, 282, 286, 25, 3],
    [451, 243, 459, 309, 24, 3],
    [1103, 696, 1161, 611, 43, 8],
  );
  rigs[3].push(
    [70, 118, 91, 177, 32, 7],
    [116, 71, 196, 110, 47, 7],
    [379, 566, 355, 485, 39, 7],
    [91, 720, 127, 587, 67, 7],
    [1143, 712, 1164, 534, 61, 7],
  );

  // Separação das plantas e do fundo
  function separate(id) {
    const W = 1280,
      H = 720,
      N = W * H,
      canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const c = canvas.getContext('2d', { willReadFrequently: true });
    c.drawImage(pics[id], 0, 0, W, H);
    const base = c.getImageData(0, 0, W, H),
      obj = c.getImageData(0, 0, W, H),
      d = base.data,
      o = obj.data;
    const fg = new Uint8Array(N);
    const polygon = (p, rule) => {
      c.clearRect(0, 0, W, H);
      c.fillStyle = 'white';
      c.fill(new Path2D(p));
      let mask = c.getImageData(0, 0, W, H).data;
      for (let i = 0; i < N; i++)
        if (
          mask[i * 4 + 3] > 110 &&
          (!rule || rule(d[4 * i], d[4 * i + 1], d[4 * i + 2], i % W, (i / W) | 0))
        )
          fg[i] = 1;
    };
    if (id === 0) {
      polygon(
        'M48 159L85 93H127L160 152L113 182Z M172 166L193 122L206 60L254 42L309 71L357 113L316 157L264 202Z M355 107L383 61L402 60L430 102L393 119Z M372 179L423 105L458 105L491 185L435 196Z M477 235L510 192L533 192L556 236L514 250Z M513 267L541 238L565 267L542 277Z M882 191L903 133L981 134L973 79L1040 64L1080 0H1252L1247 65L1280 43V161L1222 162L1234 202L1119 205L1029 246L1035 204Z M792 287L845 210L959 204L1014 221L961 313L837 345Z',
        (r, g, b) => (r > g * 1.21 && r > 130) || (r > 232 && g > 153),
      );
      polygon(
        'M418 0H588L577 115L515 71L461 88Z M702 575L737 341L823 374L798 477L918 386L981 457L868 500L819 588Z M0 405L122 489L243 528L259 622L504 551L607 655L495 720H223L97 547L0 529Z M926 453L1028 400L1103 463L965 522Z',
        (r, g, b) => g > r * 1.04 && g > b * 0.99,
      );
    }
    if (id === 1) {
      polygon(
        'M70 0H451L472 85L419 71L350 38L313 60L251 48L184 103L124 153L78 86Z',
        (r, g, b) => g > r * 0.9 && g > b * 1.16 && g > 60,
      );
      polygon(
        'M983 511L1078 490L1158 517L1280 508L1280 720H989Z M279 501L337 477L477 476L483 558L600 584L607 692L345 683Z',
        (r, g, b) => (r > g * 1.17 && r > 105) || (r > b * 1.55 && g > 75),
      );
      polygon(
        'M0 0L158 0L121 182L202 185L204 235L294 253L272 401L208 418L121 422L0 467Z M212 401L367 380L395 475L482 494L511 561L609 608L543 690L258 691L272 572L306 507L262 488Z M987 489L1093 496L1124 432L1279 376L1280 647L1051 622Z M428 173L475 94L572 86L575 187L686 242L677 289L553 223Z M486 414L564 421L644 523L570 548Z',
        (r, g, b) => (r > g * 1.16 && r > 73) || (r > g * 1.05 && b > g * 1.42 && r > 84),
      );
      polygon(
        'M419 254H610L585 359L556 329L530 264L488 367L447 338Z',
        (r, g, b) => g > r * 1.2 && b < g * 1.06,
      );
    }
    if (id === 2) {
      polygon(
        'M146 118L214 98L303 100L346 106L390 134L455 175L478 222L441 229L405 182L356 178L325 158L279 190L235 198L188 217L148 183Z M621 316L679 276L743 279L770 331L739 366L682 363L631 365Z M1167 273L1233 259L1280 268V367L1218 358L1173 324Z M965 642L1049 599L1135 536L1257 538L1280 720H1172L1075 686Z',
        (r, g, b) => g > 90 && g > r * 0.91 && g > b * 1.7,
      );
      polygon(
        'M279 229L285 229L290 246L301 251L294 282L281 296L272 282L263 251L273 246Z M456 262L462 262L467 272L476 278L471 304L459 316L448 304L442 278L451 272Z',
      );
      polygon(
        'M0 0H357L341 71L190 52L98 33L91 176L43 194L0 161Z',
        (r, g, b) => r > g * 1.16 && r > 100 && b < g * 0.82,
      );
      polygon(
        'M822 0H909L893 83L870 122L862 168L847 158Z M988 0H1127L1108 115L1074 145L1084 262L1045 245L1040 144L1020 104Z M573 112L607 114L587 238L571 192Z',
        (r, g, b) => r < 109 && b < 65 && g < 138,
      );
      polygon(
        'M0 330L70 320L111 398L220 382L245 433L166 480L0 490Z M59 690L0 699L0 524L159 546L188 665Z M322 500L408 447L426 501L531 526L600 589L514 632L393 633L365 547Z M558 620L604 604L602 677L557 681Z M602 233L671 217L779 296L747 355L672 343Z M1134 265L1236 235L1197 358L1148 367Z M1149 546L1280 526V713L1175 705L1115 644Z M311 100L419 115L412 179L308 193Z',
        (r, g, b) => g > 94 && g > r * 0.895 && g > b * 1.73 && r > 76,
      );
    }
    if (id === 3) {
      polygon(
        'M50 114L97 118L191 150L183 196L136 178L139 212L108 180L83 211L87 159Z M135 13L311 0L340 64L254 32L289 100L231 77L218 133L183 81L147 67Z M0 221L79 311L57 336L0 279Z',
        (r, g, b) => r > 119 && g > 149 && b > 193,
      );
      const fir = (x, y, h, r) => {
        let p = 'M' + x + ' ' + y;
        for (const k of [1, -1]) {
          for (let j = 0; j < 8; j++) {
            let f = k === 1 ? j : 7 - j,
              yy = y + h * (0.12 + f * 0.116),
              width = r * (0.19 + f * 0.115);
            let a = [x + k * width * 0.47, yy - h * 0.112],
              b = [x + k * width, yy],
              e = [x + k * width * 0.57, yy - h * 0.029];
            if (k === -1) [a, e] = [e, a];
            for (let pt of [a, b, e]) p += 'L' + pt.join(' ');
          }
          if (k === 1) p += 'L' + x + ' ' + (y + h * 0.915);
        }
        return p + 'Z';
      };
      polygon(
        [
          [1254, 166, 267, 70],
          [1145, 287, 156, 45],
          [1222, 245, 171, 43],
          [1182, 308, 102, 24],
          [978, 337, 72, 19],
          [948, 358, 62, 16],
          [79, 197, 236, 42],
          [142, 273, 178, 43],
          [166, 188, 86, 16],
        ]
          .map((p) => fir(...p))
          .join(''),
      );
      polygon(
        'M1100 676L1112 574L1198 531L1247 488L1280 520L1279 650Z M218 648L244 544L344 621L299 674Z M0 618L38 507L101 573L78 631Z M323 518L366 473L431 501L393 539Z',
        (r, g, b) => r > 175 && g > 171 && b > 148,
      );
    }
    // Reconstroi a estreita faixa descoberta pelos contornos a partir das cores vizinhas.
    // A textura das áreas que nunca estiveram cobertas não é modificada.
    const distance = new Uint8Array(N),
      queue = new Int32Array(N);
    let count = 0;
    for (let i = 0; i < N; i++) {
      o[4 * i + 3] = fg[i] * 255;
      if (!fg[i]) continue;
      distance[i] = 255;
      if (!(fg[i - 1] && fg[i + 1] && fg[i - W] && fg[i + W])) {
        distance[i] = 1;
        queue[count++] = i;
      }
    }
    for (let j = 0; j < count; j++) {
      const i = queue[j],
        h = distance[i];
      let r = 0,
        g = 0,
        b = 0,
        k = 0;
      for (const n of [i - W, i + W, i - 1, i + 1, i - W - 1, i - W + 1, i + W - 1, i + W + 1]) {
        if (n < 0 || n >= N || Math.abs((n % W) - (i % W)) > 1) continue;
        if (distance[n] < h) {
          r += d[4 * n];
          g += d[4 * n + 1];
          b += d[4 * n + 2];
          k++;
        }
        if (distance[n] === 255) {
          distance[n] = h + 1;
          queue[count++] = n;
        }
      }
      if (k) {
        d[4 * i] = r / k;
        d[4 * i + 1] = g / k;
        d[4 * i + 2] = b / k;
      }
    }
    return [base, masks(id), obj];
  }

  // Canais iguais aos do Bosque. Vermelho é o leito e verde é água em queda.
  // As ilhas, o musgo, as raízes e as pedras ficam fora destas áreas.

  // Máscaras de água e alternativa para Canvas 2D
  function leitoNubi(m) {
    const remansos = [
      'M568 442L610 438L633 433L699 435L729 440L786 442L817 450L782 453L744 450L714 455L706 462L753 470L789 482L784 490L747 481L696 475L661 466L637 458L616 451L572 448Z',
      'M756 462Q773 455 809 455L876 455L853 462L831 466L789 464Z',
      'M788 499L827 497L857 502L915 507L965 517L996 529L964 530L923 520L874 515L849 521L817 509L786 514Z',
      'M915 527L969 530L1012 541L1055 550L1088 564L1050 574L985 554L945 547Z',
      'M858 613L943 602L984 597L1030 603L1061 616Q1034 632 987 635L962 638L926 648L948 660L921 667L861 659L827 661L790 666L752 665L782 657L835 649L866 632Z',
      'M617 701Q662 692 681 693L721 678L756 681L790 673L812 678L775 689L749 705L691 718H633Z',
    ];
    const quedas = [
      'M559 274L605 278L623 283L643 296L654 318L663 360L668 408L674 428L620 429L605 399L596 339L579 298Z',
      'M566 296L578 302L588 332L595 382L593 398L585 397L581 371L577 332Z',
      'M522 304L537 308L546 337L532 334L530 317Z',
      'M688 363L706 361L694 392L687 427L675 428L680 388Z',
      'M780 473L836 475L847 474L831 494L808 490L797 480Z',
      'M739 498L766 498L789 515L768 518Z',
      'M926 551L955 555L977 573L995 570L980 594L962 599L951 576Z',
      'M980 594L1003 579L1017 581L1006 595Z',
      'M818 686L851 688L839 702L823 717L789 714Z',
    ];
    for (const [caminhos, cor] of [
      [remansos, '#f00'],
      [quedas, '#0f0'],
    ]) {
      m.fillStyle = cor;
      for (const d of caminhos) m.fill(new Path2D(d));
    }
    // Uma segunda verificação impede que detalhes quentes da margem entrem no mapa.
    const regiao = m.getImageData(500, 260, 600, 460);
    const pixels = jardim.fundo.getContext('2d').getImageData(500, 260, 600, 460).data;
    for (let i = 0; i < pixels.length; i += 4) {
      if (!regiao.data[i + 3]) continue;
      const r = pixels[i],
        g = pixels[i + 1],
        b = pixels[i + 2];
      if (b < r + 3 || b < g - 12 || b < 94 || g < r - 12 || regiao.data[i + 3] < 248)
        regiao.data.fill(0, i, i + 4);
    }
    m.putImageData(regiao, 500, 260);
  }

  // Navegadores sem WebGL usam as mesmas máscaras, com amostragem bilinear
  // apenas nos pixels ativos. Fora do leito a camada é transparente.
  let rio2D;
  function prepararRio() {
    const x = 500,
      y = 260,
      w = 600,
      h = 460;
    const tela = document.createElement('canvas');
    tela.width = w;
    tela.height = h;
    const g = tela.getContext('2d');
    const mapa = masks(0).getContext('2d').getImageData(x, y, w, h).data;
    const art = jardim.fundo.getContext('2d').getImageData(x, y, w, h).data;
    const quadro = g.createImageData(w, h);
    const ativos = [];
    for (let i = 0; i < w * h; i++) {
      const k = i * 4;
      if (mapa[k + 3] === 0) continue;
      const canal = mapa[k + 1] ? 1 : 0;
      let borda = 0;
      for (let r = 1; r <= 4; r++) {
        if (i % w < r || i % w >= w - r || i < w * r || i >= w * (h - r)) break;
        if ([i - r, i + r, i - r * w, i + r * w].some((j) => mapa[4 * j + canal] < 250)) break;
        borda++;
      }
      if (!borda) continue;
      quadro.data[k + 3] = Math.round(255 * smooth(borda / 4));
      ativos.push(i);
    }
    return { g, tela, art, mapa, quadro, ativos: new Uint32Array(ativos), x, y, w };
  }
  function rioSemWebGL() {
    rio2D ??= prepararRio();
    const { g, tela, art, mapa, quadro, ativos, x, y, w } = rio2D;
    const dst = quadro.data;
    // Todas as quatro amostras precisam pertencer ao mesmo curso de água.
    function amostra(i, canal, dx, dy, peso, luz) {
      const k = i * 4,
        ix = Math.floor(dx),
        iy = Math.floor(dy),
        a = dx - ix,
        b = dy - iy;
      const q = k + 4 * (ix + iy * w),
        r = q + 4 * w;
      if (!mapa[q + canal] || !mapa[q + 4 + canal] || !mapa[r + canal] || !mapa[r + 4 + canal])
        peso = 0;
      for (let c = 0; c < 3; c++) {
        const cor = peso
          ? ((1 - a) * art[q + c] + a * art[q + 4 + c]) * (1 - b) +
            ((1 - a) * art[r + c] + a * art[r + 4 + c]) * b
          : art[k + c];
        dst[k + c] = art[k + c] + peso * (cor - art[k + c]) + luz;
      }
    }
    for (let n = 0; n < ativos.length; n++) {
      const i = ativos[n],
        px = x + (i % w),
        py = y + Math.floor(i / w);
      if (mapa[i * 4 + 1]) {
        const X = px - 0.19 * py;
        const u = mod(2.7 * t + 0.22 * sin(0.39 * X), 1);
        const v = u < 0.5 ? u : u - 1;
        const dy = -v * (12 + 1.4 * sin(0.32 * X));
        const luz =
          9 * sin(0.32 * py + 0.47 * X - t * 17 + sin(X * 0.36)) +
          5 * cos(0.61 * py - t * 23 + sin(X * 0.7));
        amostra(i, 1, 0.16 * dy, dy, 0.8 * (1 - 2 * abs(v)), luz);
      } else {
        const qx = px + (py > 600 ? 31 : -31) * t,
          qy = py - t * 7;
        const onda = sin(qx * 0.032 + qy * 0.064 + t * 0.6) + 0.58 * sin(qy * 0.19 - t * 0.9);
        const a = sin(qy * 0.31 + qx * 0.043 + onda - t * 1.36),
          b = sin(qy * 0.62 - qx * 0.067 + 0.92 * onda + t * 1.73);
        const d = sin(qy * 0.17 + qx * 0.078 + t * 0.74 + onda * 0.72),
          s = 0.48 * a + 0.29 * b + 0.23 * d;
        const corrente = sin(qx * 0.15 + onda + qy * 0.06);
        amostra(
          i,
          0,
          0.94 * d + 0.49 * b + corrente,
          1.36 * s + 0.32 * corrente,
          0.91,
          8 * s + 32 * pow(Math.max(0, s), 6),
        );
      }
    }
    g.putImageData(quadro, 0, 0);
    C.drawImage(tela, x, y);
  }

  function masks(i) {
    const c = document.createElement('canvas');
    c.width = 1280;
    c.height = 720;
    const m = c.getContext('2d', { willReadFrequently: true });
    if (i === 0) leitoNubi(m);
    function path(p, col = '#f00') {
      m.fillStyle = col;
      m.fill(new Path2D(p));
    }
    function hole(x, y, a, b) {
      m.beginPath();
      m.ellipse(x, y, a, b, 0, 0, tau);
      m.fillStyle = 'black';
      m.fill();
    }
    if (i === 2) {
      path(
        'M664 572L691 570L738 583L796 596L852 600L915 607L937 610L951 630L1038 649L1105 677L1126 708L1085 718L1036 695L965 687L916 660L877 654L830 665L776 660L753 632L692 620L660 614L676 598L629 593Z',
      );
      path(
        'M753 524L814 516L900 514L927 519L894 541L815 540Z M832 460L889 462L919 465L898 480L851 480Z M946 352L992 349L1008 355L978 358Z',
      );
      path(
        'M807 549Q836 554 853 547L891 547L906 551L896 579L892 590L855 585L808 577L793 575Z M841 483L901 486L892 502L851 498Z M931 313L962 313L951 343L922 341Z M977 364L1018 366L1005 379L965 382Z M666 540L676 537L684 559L670 560Z',
        '#00ff00',
      );
    }
    if (i === 1)
      path(
        'M426 0H1074L1046 51L914 63L810 117L668 86L592 65L511 32Z M800 507L890 460L961 440L1018 436L1079 468L1020 501L953 551L997 602L895 637L768 653L596 617L741 584L796 570Z',
        '#0000ff',
      );
    return c;
  }
  const glcanvas = document.createElement('canvas'),
    gl = glcanvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      preserveDrawingBuffer: true,
    });
  let detail,
    program,
    tex,
    mt,
    meshId = -1,
    indices,
    vo;
  if (layered && gl) {
    canvas.before(glcanvas);
    glcanvas.className = 'world-gl';
    glcanvas.style.cssText =
      'position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0;pointer-events:none';
    glcanvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      glcanvas.style.visibility = 'hidden';
      FlorestaFadas.invalidar();
      if (ready && enabled) render();
    });
    glcanvas.addEventListener('webglcontextrestored', () => {
      program = null;
      meshId = -1;
      if (ready && enabled) render();
    });
  }

  // Programa gráfico e malha do cenário
  function compile(type, src) {
    let shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  let clockLocation, passLocation;
  function init() {
    glcanvas.width = 1280;
    glcanvas.height = 720;
    program = gl.createProgram();
    compile(
      gl.VERTEX_SHADER,
      `#version 300 es
precision highp float;
layout(location=0) in vec2 xy;
layout(location=1) in vec4 branch;
layout(location=2) in vec3 stem;
out vec2 uv;
out vec3 surface;
out float flex;
uniform float clock;
uniform highp int world;uniform highp int pass;
void main(){
vec2 p=xy; if(pass==0){uv=xy/vec2(1280.,720.);surface=vec3(xy,0.);flex=0.;gl_Position=vec4(xy.x/640.-1.,1.-xy.y/360.,0.,1.);return;}
uv=xy/vec2(1280.,720.);
float wind=clock*(world==1?1.75:2.28)-xy.x*.007;
float pulse=sin(wind)*.64+.31*sin(wind*.57+clock*.33)+.19*sin(wind*2.2);
float gust=sin(clock*3.0-xy.x*.018+xy.y*.011);
vec3 rel=vec3(p-branch.xy,stem.z);
float angle=.86*branch.z*(pulse*(.84+.21*sin(clock*.93-xy.x*.003))+.16*gust);
float ca=cos(angle),sa=sin(angle);
vec3 v=vec3(ca*rel.x-sa*rel.y,sa*rel.x+ca*rel.y,rel.z);
float tilt=.74*branch.w*(.65*cos(wind*.8)+.23*sin(clock*2.63-stem.x*3.2));
v.yz=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*v.yz;
p+=v.xy-rel.xy;
p.x+=.92*stem.y*(.74*gust+.25*sin(clock*3.+xy.x*.053+xy.y*.05));
surface=vec3(p,v.z);
flex=stem.y;
gl_Position=vec4(p.x/640.-1.,1.-p.y/360.,-v.z*.002,1.);
}`,
    );
    compile(
      gl.FRAGMENT_SHADER,
      `#version 300 es
precision highp float;
in vec2 uv;
in vec3 surface;
in float flex;
uniform sampler2D art;uniform sampler2D pieces;
uniform sampler2D zone;
uniform float clock;
uniform highp int world;uniform highp int pass;
out vec4 outColor;
void main(){
vec2 dim=vec2(1280.,720.),p=uv*dim;
if(pass==1){
 vec4 piece=texture(pieces,uv);
 if(piece.a<.005)discard;
 vec3 n=normalize(cross(dFdy(surface),dFdx(surface)));
 outColor=vec4(piece.rgb*(1.+min(flex,.9)*clamp(.15*n.x+.11*n.y,-.075,.075)),piece.a);return;}
vec3 mask=texture(zone,uv).rgb;
float t=clock;
vec3 c=texture(art,uv).rgb;
vec3 norm=normalize(cross(dFdy(surface),dFdx(surface)));
c*=1.+min(flex,.9)*clamp(.22*norm.x+.16*norm.y,-.12,.12);
if(world==3){
 float sky=smoothstep(450.,720.,p.x)*(1.-smoothstep(154.,220.,p.y));
 float band=sin(p.x*.017+t*1.25+sin(p.y*.024+t*.45)*2.);
 c+=sky*smoothstep(.12,.47,c.g-c.r)*(.12*band+.06*sin(.051*p.x-.86*t))*vec3(.25,1.,.8);
}
if(dot(mask,mask)>0.){
 vec3 soft=mask*smoothstep(vec3(.32),vec3(.99),textureLod(zone,uv,world==0&&mask.g>0.?1.0:2.2).rgb);
 if(mask.r>0.){
 bool brook=world==2||world==0;
 vec2 q=p-(brook?vec2(31.,7.):vec2(13.,1.8))*t;
 if(world==0 && p.y>600.) q.x=p.x+31.*t;
 float swirl=sin(q.x*.032+q.y*.064+t*.6)+.58*sin(q.y*.19-t*.9);
 float a=sin(q.y*.31+q.x*.043+swirl-t*1.36);
 float b=sin(q.y*.62-q.x*.067+.92*swirl+t*1.73);
 float d=sin(q.y*.17+q.x*.078+t*.74+swirl*.72);
 float slope=.48*a+.29*b+.23*d;
 vec2 bend=vec2(.94*d+.49*b,1.36*slope);
 if(brook)bend+=vec2(1.,.32)*sin(q.x*.15+swirl+q.y*.06);
 vec2 pos=uv+soft.r*bend/dim;
 float shine=pow(max(slope,0.),6.)*(.58+.42*sin(.047*q.x+swirl));
 c=mix(c,texture(art,pos).rgb,soft.r*texture(zone,pos).r*.91)+soft.r*(shine*.24+slope*.036)*vec3(.94,1.,.99);
 }
 if(mask.g>0.){
 float x=p.x+(world==0?-.19:.26)*p.y;
 float speed=1.95+.31*sin(.32*x)+.24*cos(.57*x);
 float u=fract(t*2.7+.27*sin(.39*x));
 vec2 slide=vec2(world==0?.16:-.13,1.)*(world==0?7.:10.)*speed/dim;
 vec2 v=uv-slide*(u-.5),z=uv-slide*(fract(u+.5)-.5);
 vec3 f=mix(c,texture(art,v).rgb,texture(zone,v).g),g=mix(c,texture(art,z).rgb,texture(zone,z).g);
 float mist=.055*sin(.32*p.y+.47*x-t*17.+sin(x*.36))+.04*cos(.61*p.y-t*23.+sin(x*.7));
 c=mix(c,mix(f,g,abs(u*2.-1.))+mist,soft.g*.82);
 }
 if(mask.b>0.){
 float x=p.x*.042+t*1.27,y=p.y*.092-t*1.0;
 float caustic=sin(x+sin(y+t))+cos(y+cos(x*.74-t))+.43*sin(2.3*x-y+t*2.);
 float ray=pow(max(0.,1.-abs(caustic)*.9),4.);
 c+=soft.b*vec3(.47,.94,1.)*(.084*ray+.03*sin(x+y));
 }
}
outColor=vec4(c,1.);
}`,
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    clockLocation = gl.getUniformLocation(program, 'clock');
    passLocation = gl.getUniformLocation(program, 'pass');
    ajustarCena = true;
    gl.viewport(0, 0, 1280, 720);
    detail = gl.createTexture();
    tex = gl.createTexture();
    mt = gl.createTexture();
    vo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vo);
    [2, 4, 3].forEach((n, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, [0, 8, 24][i]);
    });
    const ix = [];
    for (let y = 0; y < 180; y++)
      for (let x = 0; x < 320; x++) {
        let j = y * 321 + x;
        ix.push(j, j + 321, j + 1, j + 1, j + 321, j + 322);
      }
    indices = ix.length;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  }
  // Cada vértice tem duas coordenadas e sete valores que controlam o movimento.
  // Calcule a direção de cada ramo uma vez, fora do laço dos vértices.
  const malhas = new Map();
  function criarMalha(id) {
    const vert = new Float32Array(321 * 181 * 9);
    const bone = new Float64Array(7);
    const ramos = (id === 0 ? [] : rigs[id]).map(([u, v, a, b, r, L]) => {
      const dx = a - u,
        dy = b - v,
        len = Math.hypot(dx, dy);
      return {
        u,
        v,
        a,
        b,
        r,
        dx,
        dy,
        len,
        alcanceX: r + Math.abs(dx),
        alcanceY: r + Math.abs(dy),
        vento: ((dy > 0 ? -1 : 1) * L) / len,
      };
    });
    let offset = 0;
    for (let y = 0; y <= 720; y += 4)
      for (let x = 0; x <= 1280; x += 4) {
        let best = 0;
        bone.fill(0);
        bone[0] = x;
        bone[1] = y;
        for (const ramo of ramos) {
          if (Math.abs(x - ramo.a) > ramo.alcanceX || Math.abs(y - ramo.b) > ramo.alcanceY)
            continue;
          const { u, v, dx, dy, len, r, vento } = ramo;
          const q = ((x - u) * dx + (y - v) * dy) / (len * len);
          if (q <= 0 || q > 1 + r / len) continue;
          const dist = Math.hypot(x - u - dx * Math.min(1, q), y - v - dy * Math.min(1, q)) / r;
          if (dist >= 1) continue;
          const weight = smooth(1 - dist) * smooth(q);
          if (weight > 0) {
            let importance = weight * weight * weight,
              ratio = importance / (best + importance);
            best += importance;
            const z = [u, v, vento * weight, 0.15 * weight, q, weight * 1.21, 12 * weight];
            for (let j = 0; j < 7; j++) bone[j] += (z[j] - bone[j]) * ratio;
          }
        }
        if (id === 2) {
          const lock = (x0, y0, x1, y1) => smooth(Math.max(x0 - x, x - x1, y0 - y, y - y1, 0) / 19);
          let f = lock(50, 485, 280, 526) * lock(786, 386, 937, 432);
          for (let k = 2; k < 7; k++) bone[k] *= f;
        }
        vert[offset++] = x;
        vert[offset++] = y;
        vert.set(bone, offset);
        offset += bone.length;
      }
    return vert;
  }

  function loadMesh(id) {
    // Guarda só as duas malhas mais recentes, sem duplicar texturas.
    const vertices = malhas.get(id) || criarMalha(id);
    malhas.delete(id);
    if (malhas.size >= 2) malhas.delete(malhas.keys().next().value);
    malhas.set(id, vertices);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    const plates =
      id === 0 ? [jardim.fundo, masks(0), document.createElement('canvas')] : separate(id);
    [tex, mt, detail].forEach((texture, j) => {
      gl.activeTexture(gl.TEXTURE0 + j);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plates[j]);
      for (let key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        j === 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
      );
      if (j === 1) gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1i(gl.getUniformLocation(program, ['art', 'zone', 'pieces'][j]), j);
    });
    gl.uniform1i(gl.getUniformLocation(program, 'world'), id);
    meshId = id;
  }
  // Cada planta tem contorno e ponto de apoio próprios na pintura de 1280 × 720.
  // O ângulo é em radianos. A extremidade livre percorre no máximo poucos pixels.
  const plantas = [
    // Glicínias: contornos locais e seleção de cor impedem mover o tronco atrás.
    [
      354,
      0,
      0.046,
      'M301 0H422L428 55L402 64L395 109L383 145L376 176L362 168L358 134L346 108L307 84Z',
      'flor',
    ],
    [
      553,
      0,
      0.044,
      'M518 0H627L632 54L614 90L599 123L588 153L582 177L579 213L568 222L557 182L546 162L533 143L521 106L510 75Z',
      'flor',
    ],
    [482, 0, 0.04, 'M458 0H505L505 34L496 57L490 111L480 119L471 96L477 51Z', 'flor'],
    [656, 126, 0.04, 'M642 125L670 126L667 149L659 181L653 208L641 199L635 177Z', 'flor'],
    [
      733,
      108,
      0.044,
      'M700 109L762 115L763 142L748 168L740 191L724 212L717 187L710 165L699 135Z',
      'flor',
    ],
    [
      1064,
      0,
      0.052,
      'M1031 0H1115L1123 53L1090 88L1075 140L1063 158L1051 123L1044 94L1026 64Z',
      'flor',
    ],
    [
      1193,
      0,
      0.042,
      'M1140 0H1252L1267 64L1237 94L1216 128L1209 180L1190 218L1176 202L1178 166L1161 137L1146 97L1134 53Z',
      'flor',
    ],
    [34, 0, 0.038, 'M0 0H131L126 24L94 46L83 64L59 59L56 31L35 54L16 39L0 42Z', 'verde'],
    [486, 0, 0.048, 'M431 0H536L530 29L505 52L486 22L480 63L462 21L448 47L430 31Z', 'verde'],
    [
      1096,
      0,
      0.045,
      'M1030 0H1160L1168 41L1149 72L1138 108L1109 71L1096 43L1080 53L1069 28Z',
      'verde',
    ],
    [
      6,
      435,
      0.064,
      'M0 371Q36 369 67 388Q114 391 115 432L100 418L64 409L25 434L0 456Z',
      'samambaia',
    ],
    [
      12,
      518,
      0.061,
      'M0 440L30 450Q55 420 111 438Q169 461 158 500Q148 467 119 479L97 484L72 506L49 519H0Z',
      'samambaia',
    ],
    [
      154,
      720,
      0.062,
      'M123 663L160 639Q184 601 231 594Q294 584 298 620Q288 599 256 607L220 628L195 675L177 720H141Z',
      'samambaia',
    ],
    [
      214,
      720,
      0.059,
      'M201 698L218 665Q249 624 311 639Q388 649 395 700Q373 666 337 676L285 684L244 717L211 720Z',
      'samambaia',
    ],
    [
      1218,
      720,
      0.059,
      'M1143 720L1097 681L1057 665L1025 669L1018 691Q1015 650 1084 629Q1158 605 1207 673L1233 720Z',
      'samambaia',
    ],
    [
      1268,
      666,
      0.059,
      'M1105 622Q1097 588 1150 568Q1225 549 1267 648L1279 682L1244 674L1190 624Q1121 587 1105 622Z',
      'samambaia',
    ],
    [1279, 629, 0.055, 'M1201 550Q1220 507 1280 539V625L1250 604L1234 569Z', 'samambaia'],
    // Flores entre as samambaias. Cada haste termina onde desaparece na folhagem.
    [
      325,
      644,
      0.098,
      'M323 644L320 621Q297 622 306 611L312 609Q302 594 318 601Q330 592 334 605Q341 617 322 620L326 644Z',
      'haste',
    ],
    [
      352,
      652,
      0.105,
      'M350 652L350 643Q328 646 336 632Q323 615 343 621Q352 605 359 620Q373 613 369 629Q377 638 364 638Q361 649 353 643V652Z',
      'haste',
    ],
    [
      383,
      678,
      0.111,
      'M382 677L389 657Q371 658 376 646L382 645Q370 629 390 638Q401 630 401 641Q413 639 407 649Q412 662 393 658L385 679Z',
      'haste',
    ],
    [361, 650, 0.103, 'M360 650L375 623Q363 614 374 612L384 616L390 629L378 624L363 650Z', 'haste'],
    [
      412,
      719,
      0.082,
      'M411 719L416 703L402 700L408 681L417 687L421 665L410 661L422 640L433 663L424 667L420 687L430 690L423 704L418 703L414 719Z',
      'haste',
    ],
    [
      438,
      717,
      0.073,
      'M436 717L444 687L426 681L439 667L445 670L451 649L460 638L455 668L449 669L455 686L447 688L440 717Z',
      'espiga',
    ],
    [
      982,
      720,
      0.102,
      'M980 720L984 708Q959 702 974 692Q974 671 986 683Q1002 675 1001 690Q1013 704 987 708L984 720Z',
      'haste',
    ],
    [
      1016,
      720,
      0.11,
      'M997 720Q993 702 1007 704Q1014 681 1026 701Q1044 698 1035 714L1032 720Z',
      'haste',
    ],
    [
      946,
      720,
      0.106,
      'M945 720L948 712L933 708L942 694L951 699L958 697L964 708L950 714L948 720Z',
      'haste',
    ],
    [421, 618, 0.082, 'M418 618L420 593L404 590L409 572L427 570L436 587L423 592L422 618Z', 'rosa'],
    [445, 625, 0.086, 'M442 625L443 605L429 601L441 588L456 596L447 607L446 625Z', 'rosa'],
    [553, 638, 0.074, 'M532 617L543 607L554 609L568 612L561 625L550 628Z', 'margarida'],
    [481, 613, 0.083, 'M462 577L482 565L506 574L492 598L470 600Z', 'margarida'],
    [569, 488, 0.082, 'M529 454L537 444L558 441L572 463L559 477L537 470Z', 'rosa'],
    [
      1243,
      523,
      0.065,
      'M1161 519L1169 496L1195 491L1211 457L1246 440L1280 446V517L1247 512L1224 523L1206 511L1181 532Z',
      'lilas',
    ],
    [
      97,
      666,
      0.06,
      'M8 575L28 540L56 554L65 544L90 550L116 573L97 588L74 585L68 606L32 607Z',
      'lilas',
    ],
    [
      105,
      713,
      0.062,
      'M78 635L92 611L120 609L140 628L134 649L115 660L137 677L109 699L85 686L84 662Z',
      'lilas',
    ],
    [156, 0, 0.065, 'M108 0H205L199 24L181 20L165 44L151 25L141 54L132 30Z', 'verde'],
    [622, 0, 0.052, 'M599 0H666L682 25L657 25L660 84L634 61L632 36L609 29Z', 'verde'],
    [884, 79, 0.05, 'M865 56Q916 90 971 91L988 117L955 108L945 128L920 99L889 92Z', 'verde'],
    [766, 65, 0.065, 'M758 72L784 61L807 73L794 114L776 137L771 117Z', 'verde'],
    [740, 319, 0.063, 'M723 317Q737 253 795 273L793 287L767 299L762 319Z', 'verde'],
    [881, 398, 0.074, 'M858 383L843 342Q866 319 882 361L909 335L932 350L896 372L897 396Z', 'verde'],
    [1025, 0, 0.063, 'M980 0H1045L1046 45L1032 65L1018 111L1014 64L988 49Z', 'flor'],
    [25, 494, 0.047, 'M0 499L0 445Q19 457 29 483L39 478L68 481L14 509Z', 'verde'],
    [452, 693, 0.071, 'M419 700Q426 649 484 655L521 677L484 686L458 710Z', 'verde'],
  ];
  let jardim;
  function separarJardim() {
    const criar = (w, h) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c.getContext('2d', { willReadFrequently: true });
    };
    const base = criar(1280, 720);
    base.drawImage(pics[0], 0, 0, 1280, 720);
    const partes = plantas.map(([x, y, amplitude, d, tipo], i) => {
      const raio = i < 10 ? 228 : y >= 540 && amplitude >= 0.07 ? 96 : 204;
      const cx = Math.max(0, x - raio),
        cy = Math.max(0, y - raio);
      const w = Math.min(1280 - cx, raio * 2),
        h = Math.min(720 - cy, raio * 2);
      const g = criar(w, h);
      g.save();
      g.translate(-cx, -cy);
      g.clip(new Path2D(d));
      g.drawImage(pics[0], 0, 0, 1280, 720);
      g.restore();
      // Preenche apenas a faixa oculta que pode aparecer atrás da borda móvel.
      const dados = g.getImageData(0, 0, w, h);
      const recorte = dados.data;
      for (let k = 0; k < recorte.length; k += 4) {
        const r = recorte[k],
          v = recorte[k + 1],
          b = recorte[k + 2];
        // Só o vegetal em primeiro plano se separa do fundo da floresta.
        if (!recorte[k + 3]) continue;
        let peso;
        if (tipo === 'haste') {
          const petala = smooth((r - v - 9) / 18) * smooth((b - v + 24) / 28);
          const dourado = smooth((r - b - 39) / 26) * smooth((v - 81) / 30);
          peso = Math.max(petala, dourado);
        } else if (tipo === 'samambaia')
          peso =
            smooth((Math.min(r, v) - b - 24) / 24) *
            smooth((v - r + 31) / 23) *
            smooth((v - 70) / 36);
        else if (tipo === 'lilas' || tipo === 'espiga')
          peso = smooth((b - v - 12) / 20) * smooth((b - r + 32) / 24);
        else if (tipo === 'margarida')
          peso = smooth((Math.min(r, v) - 175) / 34) * smooth((b - 105) / 40);
        else if (tipo === 'rosa') peso = smooth((r - v - 24) / 28) * smooth((b - v + 8) / 24);
        else if (tipo === 'flor')
          peso = smooth((r - v - 13) / 15) * smooth((b - v - 19) / 15) * smooth((r - 103) / 28);
        else peso = smooth((v - b - 25) / 22) * smooth((v - r + 9) / 15) * smooth((v - 67) / 32);
        recorte[k + 3] = Math.round(recorte[k + 3] * peso);
      }
      g.putImageData(dados, 0, 0);
      const fundo = base.getImageData(cx, cy, w, h);
      const fila = new Int32Array(w * h);
      const dist = new Uint8Array(w * h);
      let fim = 0;
      for (let k = 0; k < dist.length; k++) {
        if (recorte[k * 4 + 3] > 100) dist[k] = 255;
        else fila[fim++] = k;
      }
      for (let j = 0; j < fim; j++) {
        const k = fila[j];
        if (dist[k] >= 11) break;
        for (const n of [k - w, k + w, k - 1, k + 1]) {
          if (dist[n] !== 255 || Math.abs((n % w) - (k % w)) > 1) continue;
          dist[n] = dist[k] + 1;
          fila[fim++] = n;
          fundo.data.copyWithin(4 * n, 4 * k, 4 * k + 3);
        }
      }
      base.putImageData(fundo, cx, cy);
      let l = w,
        r = 0,
        u = h,
        b = 0;
      for (let k = 0; k < w * h; k++)
        if (recorte[k * 4 + 3] > 0) {
          const X = k % w,
            Y = (k / w) | 0;
          l = Math.min(l, X);
          r = Math.max(r, X);
          u = Math.min(u, Y);
          b = Math.max(b, Y);
        }
      const parte = criar(Math.max(1, r - l + 1), Math.max(1, b - u + 1));
      parte.drawImage(g.canvas, -l, -u);
      const alcance = Math.max(
        1,
        Math.hypot(
          Math.max(abs(cx + l - x), abs(cx + r - x)),
          Math.max(abs(cy + u - y), abs(cy + b - y)),
        ),
      );
      return { imagem: parte.canvas, x, y, cx: cx + l, cy: cy + u, amplitude, alcance, tipo };
    });
    return { fundo: base.canvas, partes };
  }

  // Balanço de cada planta em torno da raiz
  function jardimLocal() {
    // O vento passa da esquerda para a direita. A raiz permanece no lugar.
    for (const p of jardim.partes) {
      const fase = p.x * 0.005 + p.y * 0.0017;
      const onda = 1.74 * t - fase;
      const brisa =
        (0.86 + 0.14 * sin(0.76 * t - fase)) *
        (0.78 * sin(onda) + 0.15 * sin(2.66 * t - fase * 1.6) + 0.07 * sin(3.9 * t + p.x * 0.13));
      const pendente = p.y < 200;
      const limite = p.tipo === 'samambaia' ? 10.2 : pendente ? 12 : 6.8;
      const angulo = Math.min(p.amplitude * 1.36, limite / p.alcance) * brisa;
      at(p.x, p.y);
      // As flores pendentes e as hastes flexionam em sentidos opostos.
      if (p.tipo === 'samambaia') C.rotate(angulo);
      else C.transform(1, 0, pendente ? angulo : -angulo, 1, 0, 0);
      C.drawImage(p.imagem, p.cx - p.x, p.cy - p.y);
      end();
    }
  }

  // As cortinas se abrem uma vez, em momentos diferentes, dentro das molduras.
  function cortina(x, y, rx, ry, atraso) {
    const abertura = smooth((t - atraso) / 3.2);
    at(x, y, 0, rx, ry);
    C.beginPath();
    C.ellipse(0, 0, 1, 1, 0, 0, tau);
    C.clip();
    C.globalAlpha = 0.83;
    for (const lado of [-1, 1]) {
      at(0, 0, 0, lado, 1);
      const a = 0.08 + 0.58 * abertura;
      const ponta = a + 0.06 * sin(t * 1.73 + lado + x);
      C.beginPath();
      C.moveTo(a * 0.58, -1);
      C.bezierCurveTo(a, -0.55, a + 0.17, 0.12, ponta + 0.1, 0.34);
      C.quadraticCurveTo(ponta, 0.73, ponta, 1);
      C.lineTo(1, 1);
      C.lineTo(1, -1);
      C.closePath();
      C.fillStyle = grad(a * 0.6, 0, 1, 0.12, '#ffddb0', '#ce527c', '#f79c9c', '#aa4269');
      C.fill();
      C.strokeStyle = '#ffedb8';
      C.lineWidth = 0.034;
      C.stroke();
      curve('#ffd58c', 0.06, [a + 0.15, 0.34, a + 0.19, 0.38, 0.92, 0.37, 1, 0.31]);
      end();
    }
    end();
  }
  function scene() {
    if (w === 0) jardim ??= separarJardim();
    function compatibilidade() {
      glcanvas.style.visibility = 'hidden';
      if (w !== 0) {
        C.drawImage(pics[w], 0, 0, 1280, 720);
        return;
      }
      C.drawImage(jardim.fundo, 0, 0);
      rioSemWebGL();
    }
    if (!gl || gl.isContextLost()) return compatibilidade();
    try {
      if (!program) init();
      if (meshId !== w) loadMesh(w);
    } catch (e) {
      console.warn('Paisagem em modo compatível:', e.message);
      return compatibilidade();
    }
    glcanvas.style.visibility = '';
    if (ajustarCena) {
      const rx = larguraCSS / canvas.width,
        ry = alturaCSS / canvas.height;
      glcanvas.style.transform = `translate(${left * rx}px,${topY * ry}px) scale(${scale * rx},${scale * ry})`;
      // Limita o processamento de pixels à área visível, com margem para a interpolação.
      const x0 = Math.max(0, Math.floor(-left / scale) - 2);
      const x1 = Math.min(1280, Math.ceil((canvas.width - left) / scale) + 2);
      const y0 = Math.max(0, Math.floor(-topY / scale) - 2);
      const y1 = Math.min(720, Math.ceil((canvas.height - topY) / scale) + 2);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x0, 720 - y1, x1 - x0, y1 - y0);
      ajustarCena = false;
    }
    gl.uniform1f(clockLocation, t);
    const pass = passLocation;
    gl.disable(gl.BLEND);
    gl.uniform1i(pass, 0);
    gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_SHORT, 0);
    if (w === 0) return;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(pass, 1);
    gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_SHORT, 0);
  }

  function decor() {
    function pennant(x, y, L, H, colors, phase) {
      at(x, y);
      const f = (u, v) => [
        u * L * (0.88 + 0.1 * sin(3.3 * t + phase - u * 4)),
        v * H * (1 + 0.12 * sin(4.9 * t + phase - u * 3)) +
          u * (2.4 * sin(3.3 * t + phase - u * 5) + 1.6 * sin(5 * t + phase - u * 7)),
      ];
      const width = (u) => 1 - 0.35 * u * u;
      const path = new Path2D();
      path.moveTo(0, 0);
      for (let i = 1; i <= 24; i++) path.lineTo(...f(i / 24, 0));
      for (let i = 24; i >= 0; i--) path.lineTo(...f(i / 24, width(i / 24)));
      path.closePath();
      C.fillStyle = grad(0, 0, L, H, ...colors);
      C.fill(path);
      C.strokeStyle = '#fce7b1';
      C.lineWidth = 0.68;
      C.stroke(path);
      C.save();
      C.clip(path);
      for (let i = 1; i <= 8; i++) {
        let a = i / 9;
        let A = f(a, 0),
          B = f(a, width(a));
        C.globalAlpha = 0.12 + 0.1 * sin(t * 3.3 + phase - a * 5);
        line(...A, ...B, '#20385b', 1.5);
      }
      C.restore();
      for (let j of [0.18, 0.75]) {
        for (let i = 1; i <= 24; i++) {
          let a = (i - 1) / 24,
            b = i / 24;
          line(...f(a, j * width(a)), ...f(b, j * width(b)), '#ffe4a0', 0.48);
        }
      }
      // Os dois pontos da bainha ficam atados à mesma haste.
      line(0, -1, 0, H + 1, '#d3b773', 0.9);
      oval(0, 0.5, 0.8, 0.8, '#ffedc4');
      oval(0, H - 0.6, 0.8, 0.8, '#ffedc4');
      end();
    }
    if (w === 3) {
      for (let [x, y, L, H, p] of [
        [203, 205, 13, 6, 2.0],
        [241, 142, 22, 9, 0.4],
        [305.5, 119, 18, 8, 1.8],
        [337.5, 76, 21, 9, 0.2],
        [430, 87, 24, 10, 2.7],
        [458.5, 158, 18, 8, 2.1],
        [536.5, 193, 21, 9, 4.1],
      ])
        pennant(x, y, L, H, ['#436bc6', '#96cef7', '#2882ad', '#dcefff'], p);
    }
    if (w === 1) {
      for (let [x, y, L, H, p] of [
        [959, 178, 13, 6, 0.75],
        [984.5, 133, 20, 8, 2.4],
        [1019.5, 185, 14, 6, 1.23],
        [1059, 210, 14, 6, 3.0],
        [1106, 234, 16, 6, 4.6],
      ])
        pennant(x, y, L, H, ['#a55fb7', '#eac3e7', '#b5eafa', '#92b5d7'], p);
    }
  }
  function drifting() {
    if (w === 1) {
      // Pequenos organismos suspensos na corrente, sem folhas terrestres no mar.
      for (let [a, b, c, d] of R.slice(200, 245)) {
        let x = mod(1350 * a + t * (12 + 24 * c), 1350) - 30,
          y = 720 * b + 13 * sin(t + b * 33);
        C.globalAlpha = 0.1 + 0.34 * d;
        oval(x, y, 0.7 + c * 1.7, 0.5 + c * 0.8, '#d8ffff');
      }
      C.globalAlpha = 1;
      return;
    }
    const num = [29, 0, 48, 14][w];
    for (let i = 0; i < num; i++) {
      let [a, b, c, d, e] = R[300 + i],
        depth = 0.42 + c * 0.94,
        flow = 65 + 70 * c;
      let x =
        mod(1450 * a + t * flow + 23 * sin(t * 1.5 + b * 8) + 12 * cos(t * 3 + c * 11), 1450) - 90;
      let y = mod(855 * b + t * (23 + 27 * c) + 24 * sin(t * 1.6 + a * 7), 855) - 60;
      if (w === 3 && i % 2 === 0) continue;
      let f = 2 * PI * d + t * (1.8 + 1.4 * e),
        width = 0.25 + 0.75 * abs(cos(f)),
        angle = 0.7 * sin(f * 0.61) + 0.35 * cos(t * 1.18 + c * 7) + PI * 0.25;
      let size = depth * (w === 3 ? 5.5 : 6 + 6 * e);
      at(x, y, angle, size * width, size);
      C.globalAlpha = 0.61 + 0.35 * d;
      let petal = w === 0 && i % 3 !== 0,
        iceLeaf = w === 3;
      let colors = petal
        ? ['#fbe1e6', '#f5a2b9', '#c65b85']
        : iceLeaf
          ? ['#f6ffff', '#b3dce9', '#6b95b9']
          : w === 2 && i % 3 !== 0
            ? ['#ffe68b', '#d69a3f', '#915629']
            : ['#d7ed92', '#82ad4b', '#426e39'];
      if (petal) {
        shape(
          'M0 1 Q-1.0 .37 -.66 -.61 Q-.39 -1 0 -.72 Q.52 -1 .77 -.5 Q1 .25 0 1Z',
          grad(-0.8, -0.6, 1, 0.7, ...colors),
          '#ffd2dd',
          0.05,
        );
        curve('#fff0f177', 0.07, [0, 1, -0.34, 0.17, -0.33, -0.45, -0.23, -0.56]);
      } else {
        shape(
          'M0 1 Q-1.04 .17 0 -1 Q1.04 .17 0 1Z',
          grad(-0.6, -0.5, 0.7, 0.3, ...colors),
          colors[0],
          0.04,
        );
        curve(colors[0], 0.065, [0, 1, -0.15, 0.32, 0.06, -0.37, 0, -1]);
        for (let j = 0; j < 3; j++) {
          let p = 0.5 - j * 0.4;
          line(0, p, -0.42, p - 0.3, colors[0] + '88', 0.042);
          line(0, p, 0.42, p - 0.3, colors[0] + '88', 0.042);
        }
        line(0, 1, 0.06, 1.28, colors[2], 0.08);
      }
      end();
    }
  }
  function homes() {
    const phase = (d) => 0.31 + 0.37 * smooth((t - d) / 2),
      flick = (d) =>
        0.06 * sin(t * 4.2 + d) + 0.034 * sin(t * 8.3 + d * 3) + 0.02 * sin(t * 13 + d);
    function lamp(x, y, r, v, col = '#ffbb50') {
      C.save();
      C.globalCompositeOperation = 'screen';
      glow(x, y, r * 2.1, col, 0.49 * v);
      glow(x, y, r, '#ffedaa', 0.68 * v);
      C.restore();
    }
    function pane(x, y, a, b, q, col) {
      at(x, y, 0, a, b);
      C.beginPath();
      C.moveTo(-1, 1);
      C.lineTo(-1, -0.24);
      C.quadraticCurveTo(-1, -0.8, 0, -1);
      C.quadraticCurveTo(1, -0.8, 1, -0.24);
      C.lineTo(1, 1);
      C.clip();
      C.globalCompositeOperation = 'multiply';
      C.globalAlpha = (1 - q) * 0.51;
      C.fillStyle = '#8d524d';
      C.fillRect(-1, -1, 2, 2);
      end();
      lamp(x, y, b * 1.35, q, col);
    }
    if (w === 2) {
      let q = smooth((t - 0.74) / 2.45);
      // A luz atravessa os quatro vidros sem cobrir a madeira.
      for (let [x, y, rx, ry, v] of [
        [161, 285, 36, 39, q],
        [355, 284, 20, 23, phase(1.65)],
        [508, 324, 19, 26, phase(3.15)],
      ]) {
        at(x, y);
        C.beginPath();
        C.ellipse(0, 0, rx, ry, 0, 0, tau);
        C.clip();
        C.beginPath();
        for (let k of [-1, 1]) for (let j of [-1, 1]) C.rect(k * 2, j * 2, k * rx, j * ry);
        C.clip();
        C.globalCompositeOperation = 'multiply';
        C.globalAlpha = 0.48 * (1 - v);
        C.fillStyle = '#914036';
        C.fillRect(-rx, -ry, 2 * rx, 2 * ry);
        if (x === 161) {
          C.globalAlpha = 0.82;
          C.globalCompositeOperation = 'source-over';
          for (let k of [-1, 1]) {
            let a = 12 + 18 * q + 0.76 * sin(1.63 * t + k);
            at(0, 0, 0, k, 1);
            shape(
              'M' +
                (a - 9) +
                ' -41 Q' +
                (a - 6) +
                ' -10 ' +
                (a + 3) +
                ' 5 Q' +
                a +
                ' 16 ' +
                (a - 6) +
                ' 41 H40V-41Z',
              grad(a - 6, 0, a + 12, 0, '#ffd778', '#b6551e', '#ffd570', '#84300e'),
              '#ffe399',
              0.9,
            );
            end();
          }
        }
        end();
        lamp(x, y, rx, 0.16 + 0.72 * v + flick(x));
      }
      for (let [x, y, r] of [
        [282, 260, 19],
        [459, 290, 14],
      ])
        lamp(x, y, r, 0.53 + flick(y) * 2 + 0.27 * phase(2.2));
      at(354, 399, 0, 1, 0.14);
      glow(0, 0, 74, '#ffbd5e', 0.48 * phase(1.65));
      end();
    }
    if (w === 0) {
      // A luz das janelas florais fica aquecida quando Nubi está em casa.
      for (const [x, y, rx, ry, d] of [
        [193, 354, 28, 29, 0.5],
        [373, 353, 19, 26, 1.65],
      ]) {
        const q = phase(d) + 0.06 * sin(t * 1.7 + d);
        lamp(x, y, rx, q * 0.66, '#ffbd70');
        // Cada cortina aparece apenas nos seis vidros em forma de pétala.
        // Abre uma vez. Depois o tecido continua a ondular junto ao caixilho.
        C.save();
        C.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * tau) / 6;
          C.save();
          C.translate(x, y);
          C.scale(rx, ry);
          C.rotate(a);
          C.moveTo(0, -0.09);
          C.bezierCurveTo(-0.49, -0.35, -0.31, -0.94, 0, -0.94);
          C.bezierCurveTo(0.31, -0.94, 0.49, -0.35, 0, -0.09);
          C.restore();
        }
        C.clip();
        cortina(x, y, rx, ry, d);
        C.restore();
        at(x, y, 0, rx, ry);
        C.beginPath();
        C.ellipse(0, 0, 1, 1, 0, 0, tau);
        C.clip();
        C.globalAlpha = 0.15 + 0.06 * sin(t * 0.8 + d);
        C.fillStyle = grad(-1, -1, 1, 1, '#f9d78800', '#fffac3', '#ffd07b00');
        C.fillRect(-1, -1, 2, 2);
        end();
      }
      // Pólen da magnólia: sobe do miolo e se dispersa com a brisa.
      for (let i = 0; i < 13; i++) {
        const u = mod(t * (0.14 + 0.055 * R[i][1]) + R[i][2], 1);
        const x = 276 + (R[i][3] - 0.5) * 61 + u * 18 * sin(t * 0.93 + i);
        const y = 215 - 68 * u - 7 * R[i][4];
        C.save();
        C.globalAlpha = 0.87 * sin(u * PI);
        glow(x, y, 5, '#ffb345', 0.5);
        oval(x, y, 1.05, 1.36, '#fff9c3');
        C.restore();
      }
      // Fungos e cristais brilham com intensidades distintas, sem portas ou
      // personagens humanos nas janelas.
      for (const [x, y, r, d] of [
        [113, 535, 13, 1],
        [593, 449, 11, 2],
        [807, 287, 16, 3],
        [1019, 357, 17, 4],
        [1168, 410, 33, 5],
        [1241, 451, 19, 6],
        [479, 528, 8, 7],
      ]) {
        lamp(x, y, r, 0.28 + 0.17 * sin(t * 1.3 + d) + flick(y), d % 2 ? '#ff9bdc' : '#ffd88a');
      }
    }
    if (w === 3) {
      for (let [x, y, a, b, d] of [
        [205, 263, 5, 9, -0.6],
        [271, 253, 5, 11, 0.15],
        [298, 246, 4, 12, 0.46],
        [326, 242, 4, 12, 0.84],
        [353, 193, 4, 12, 1.34],
        [402, 201, 10, 21, 2.1],
        [424, 321, 10, 29, 3.2],
        [537, 269, 4, 8, 4.3],
      ])
        pane(x, y, a, b, 0.06 + 0.88 * phase(d), '#ffb140');
      for (let i = 0; i < 8; i++)
        lamp(240 + i * 11, 301 + i * 2.4, 8, 0.06 + 0.81 * phase(0.32 * i));
      for (let [x, y, d] of [
        [390, 38, 2],
        [321, 327, 3],
        [340, 333, 3.25],
        [362, 337, 3.45],
        [478, 349, 4],
        [594, 319, 4.6],
        [605, 316, 4.8],
        [680, 316, 5.3],
      ])
        lamp(x, y, 14, 0.14 + 0.8 * phase(d) + flick(y));
      at(428, 354, 0, 1, 0.23);
      glow(0, 0, 49, '#ffd88a', 0.6 * phase(3.2));
      end();
    }
    if (w === 1) {
      for (let [x, y, a, b, d] of [
        [880, 269, 10, 7, -0.5],
        [909, 274, 5, 5, 0.2],
        [951, 286, 4, 11, 0.95],
        [985, 287, 4, 10, 1.68],
        [1000, 286, 7, 15, 2.1],
        [1014, 289, 3, 10, 2.45],
        [1106, 265, 3, 5, 3.6],
        [985, 162, 3, 6, 4],
      ])
        pane(x, y, a, b, 0.1 + 0.8 * phase(d), '#ffce95');
      lamp(992, 235, 38, 0.1 + 0.82 * phase(2.85), '#ff96b7');
      lamp(157, 549, 39, 0.37 + 0.25 * sin(t * 1.54), '#8effff');
      for (let j = 0; j < 8; j++) {
        let u = mod(t - j * 0.42, 8) / 4;
        if (u > 1) continue;
        at(j % 2 ? 985 : 1106, j % 2 ? 125 : 229);
        C.globalAlpha = 0.8 * gate(u, 0, 0.1, 0.69, 1);
        let x = sin(u * 7 + j) * 4 + 17 * u,
          y = -u * 99,
          r = 1 + 2 * u;
        C.strokeStyle = '#caffff';
        C.lineWidth = 0.8;
        C.beginPath();
        C.arc(x, y, r, 0, tau);
        C.stroke();
        oval(x - 1, y - 1, 0.6, 0.6, 'white');
        end();
      }
    }
  }
  const kitDesenho = { at, end, grad, shape, line, curve, oval, eye, blink, mod, gate, R };
  // A pintura usa uma grade de 1280 × 720. Desenhe os animais antes de restaurar a escala.
  // Um reinício do dispositivo pode apagar também os canvases fora da tela.
  function recuperarCena() {
    FlorestaFadas.invalidar();
    jardim = null;
    rio2D = null;
    meshId = -1;
    ajustarCena = true;
    if (ready && enabled) render();
  }
  canvas.addEventListener('contextrestored', recuperarCena);
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) recuperarCena();
  });

  // Montagem de cada quadro
  function render(repetir = true) {
    if (!canvas.width || !canvas.height || C.isContextLost?.()) return;
    try {
      desenharQuadro();
    } catch (erro) {
      // Desfaça inclusive recortes e transformações interrompidos no meio do desenho.
      if (C.reset) C.reset();
      else canvas.width = canvas.width;
      FlorestaFadas.invalidar();
      if (!repetir) throw erro;
      console.warn('Recuperando o quadro da cena', erro);
      render(false);
    }
  }
  function desenharQuadro() {
    const W = canvas.width,
      H = canvas.height;
    scale = Math.max(W / 1280, H / 720);
    left = (W - 1280 * scale) * [0.04, 0.98, 0.03, 0.01][w];
    topY = w === 2 ? 0 : (H - 720 * scale) * 0.45;
    if (innerWidth <= 640) {
      const target = [
        [340, 365],
        [986, 217],
        [252, 284],
        [226, 418],
      ][w];
      left = Math.min(0, Math.max(W - 1280 * scale, W * 0.5 - target[0] * scale));
      topY = w === 2 ? 0 : Math.min(0, Math.max(H - 720 * scale, H * 0.47 - target[1] * scale));
    }
    if (w === 2 && innerWidth > 640 && innerWidth > innerHeight) {
      const pixel = W / larguraCSS;
      const naGrama = innerWidth / innerHeight < 1.55;
      if (naGrama) {
        // Deixe a área de grama à vista mesmo em janelas quase quadradas.
        left = Math.max(W - 1280 * scale, Math.min(left, limiteCalculadora * pixel - 574 * scale));
      }
      const noDesenho = (x) => (x * pixel - left) / scale;
      kitDesenho.posicao = {
        fimPlaca: noDesenho(placaMori.right),
        inicioPlaca: noDesenho(placaMori.left),
        teclado: noDesenho(limiteCalculadora),
      };
    }
    if (layered) {
      C.resetTransform();
      C.clearRect(0, 0, W, H);
    }
    C.setTransform(scale, 0, 0, scale, left, topY);
    C.save();
    C.beginPath();
    C.rect(0, 0, 1280, 720);
    C.clip();
    C.lineCap = 'round';
    scene();
    if (w === 0) jardimLocal();
    homes();
    decor();
    if (w !== 0) [null, ocean, forest, ice][w]();
    if (w === 0) {
      const borda = ((limiteBuddy.left * W) / larguraCSS - left) / scale;
      FlorestaFadas.enquadrar(borda);
      FlorestaFadas.desenhar(t, innerWidth <= 640, kitDesenho, C);
    }
    if (w === 3) {
      // Pó de neve que se solta da copa esquerda e se desfaz acima do galho.
      const instante = mod(t, 12.7) - 5.28;
      if (instante >= 0 && instante < 2.45) {
        for (let i = 0; i < 37; i++) {
          const u = (instante - R[i][1] * 0.51) / 1.92;
          if (u < 0 || u > 1) continue;
          const x = 50 + 112 * R[i][0] + u * (16 + sin(i + t * 2) * 14);
          const y = 44 + R[i][3] * 42 + 148 * u * u;
          C.save();
          C.globalAlpha = 0.86 * gate(u, 0, 0.12, 0.58, 1);
          oval(x, y, 1 + 2 * R[i][4], 1.6 + R[i][3], '#effbff');
          C.restore();
        }
      }
      const compact = innerWidth <= 640,
        ratio = compact ? 0.66 : Math.min(1, innerWidth / 1170);
      const base = compact ? 466 : 496;
      fox((compact ? 147 : 212) - 55 * ratio, base, 1, 1.18 * ratio, 0);
      fox((compact ? 147 : 212) + 76 * ratio, base + 23 * ratio, -1, 0.93 * ratio, 0.56);
    }
    desenharFauna(w, t, kitDesenho);
    if (w === 0) vagalumes();
    if (w === 2) squirrel();
    if (w === 1) turtle();
    drifting();
    C.restore();
  }

  // Usa a mesma posição dos pássaros desenhados, incluindo o recorte em telas pequenas.
  function audioDaCena(tempo, movimento) {
    if (w === 1) return; // O ambiente dos Mares já contém sua fauna.
    const width = canvas.width,
      height = canvas.height;
    const aves = [];
    if (w === 3 && movimento && width && height) {
      for (let j = 0; j < 4; j++) {
        const p = posicaoBando(t, j);
        const x = ((p.x * scale + left) * larguraCSS) / width;
        const y = ((p.y * scale + topY) * alturaCSS) / height;
        if (x < 14 || x > larguraCSS - 14 || y < 10 || y > alturaCSS - 10) continue;
        if (
          innerWidth > 640 &&
          ((x > limiteCalculadora && y > 60) ||
            (x > limiteBuddy.left &&
              x < limiteBuddy.right &&
              y > limiteBuddy.top &&
              y < limiteBuddy.bottom))
        )
          continue;
        const relogio = (320 + t * 59 - j * 54) / 59;
        aves.push({
          j,
          x: p.x,
          ciclo: Math.floor(relogio / (1650 / 59)),
          fase: mod(relogio, 1650 / 59),
        });
      }
    }
    Som.fauna(['nubi', 'mizu', 'mori', 'drackar'][w], tempo, {
      left,
      scale,
      width: Math.max(1, width),
      aves,
    });
  }

  let enabled = false,
    raf = 0,
    lastFrame = 0;
  let tempoAudio = 0,
    ultimaFauna = 0;

  // Entrada no universo e relógio de animação
  function select(i) {
    w = i;
    t = 0;
    tempoAudio = 0;
    resize();
    prev = 0;
    ready = disponiveis.has(i);
    if (!ready) {
      glcanvas.style.visibility = 'hidden';
      C.resetTransform();
      C.clearRect(0, 0, canvas.width, canvas.height);
    }
    enabled = true;
    if (ready) render();
    if (!raf && !document.hidden) raf = requestAnimationFrame(step);
  }
  function step(now) {
    // Agende antes de chamar o áudio e a pintura para sobreviver a falhas pontuais.
    raf = 0;
    if (!enabled || document.hidden) {
      prev = 0;
      return;
    }
    raf = requestAnimationFrame(step);
    const dt = prev ? Math.min(0.2, (now - prev) / 1000) : 0;
    prev = now;
    if (enabled && ready && !document.hidden) {
      if (!paused) t += dt;
      tempoAudio = paused ? tempoAudio + dt : t;
      if (now - ultimaFauna >= (w === 2 ? 45 : 120)) {
        ultimaFauna = now;
        try {
          audioDaCena(tempoAudio, !paused);
        } catch (erro) {
          console.warn('Falha temporária no áudio da cena', erro);
        }
      }
      if (!paused && now - lastFrame >= 30) {
        lastFrame = now;
        render();
      }
    }
  }
  // Cada cenário pode começar assim que a sua imagem chegar.
  // Uma falha de rede em Mares, por exemplo, não bloqueia o Bosque.
  async function carregarCenario(imagem, indice) {
    try {
      await imagem.decode();
      if (indice === 1) {
        // O palácio fica à esquerda, fora da área da calculadora.
        const mar = document.createElement('canvas');
        mar.width = imagem.naturalWidth;
        mar.height = imagem.naturalHeight;
        const g = mar.getContext('2d', { willReadFrequently: true });
        g.translate(mar.width, 0);
        g.scale(-1, 1);
        g.drawImage(imagem, 0, 0);
        pics[indice] = mar;
      }
    } catch (erro) {
      console.warn('Não foi possível abrir o cenário', indice, erro);
      return false;
    }
    disponiveis.add(indice);
    if (w === indice) {
      ready = true;
      if (enabled) render();
    }
    return true;
  }
  const loaded = Promise.all(pics.map(carregarCenario)).then((resultados) =>
    resultados.every(Boolean),
  );
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    raf = 0;
    prev = 0;
    if (enabled && !document.hidden) raf = requestAnimationFrame(step);
  });
  return {
    set: select,
    stop() {
      enabled = false;
      cancelAnimationFrame(raf);
      raf = 0;
      prev = 0;
      lastFrame = 0;
      ultimaFauna = 0;
    },
    refresh() {
      if (ready && enabled) render();
    },
    loaded,
    debug() {
      return { world: w, t, paused, ready, enabled, meshId };
    },
  };
})();
