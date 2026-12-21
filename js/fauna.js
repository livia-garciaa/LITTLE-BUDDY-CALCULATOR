// Centros das flores já pintadas na imagem Nubi.webp, na grade de 1280 × 720.
// O vetor do bico é calculado com as mesmas articulações que o desenho usa.
const Floradas = (() => {
  const flores = [
    [288, 221, 1],
    [209, 292, -1],
    [78, 335, 1],
    [133, 424, 1],
    [232, 397, -1],
    [236, 295, 1],
    [105, 357, 1],
    [155, 306, -1],
  ];
  const rota = [0, 1, 2, 3, 4, 5, 7, 6, 3, 1, 0, 5, 4, 2, 7, 1];
  const periodo = 4.7;
  const suave = (x) => {
    x = Math.min(1, Math.max(0, x));
    return x * x * (3 - 2 * x);
  };
  function voo(t) {
    const n = Math.floor(t / periodo),
      fase = t - n * periodo;
    const [x1, y1, l1] = flores[rota[n % rota.length]];
    const [x2, y2, l2] = flores[rota[(n + 1) % rota.length]];
    const u = suave((fase - 1.63) / (periodo - 1.63));
    const arco = Math.sin(Math.PI * u);
    const sentido = u < 0.25 ? l1 : u > 0.75 ? l2 : Math.sign(x1 - x2) || l1;
    const beber = (1 - arco) * (0.96 + 0.04 * Math.cos(t * 5.5));
    const pescoco = 0.72 * beber;
    const inclinacao = 0.235 * beber + 0.03 * Math.sin(4 * t);
    const tamanho = 0.77;
    const a = 12 + 39 * Math.cos(pescoco) + 6 * Math.sin(pescoco);
    const b = -8 + 39 * Math.sin(pescoco) - 6 * Math.cos(pescoco);
    const pontaX = tamanho * (a * Math.cos(inclinacao) - b * Math.sin(inclinacao));
    const pontaY = tamanho * (a * Math.sin(inclinacao) + b * Math.cos(inclinacao));
    const horizontal = l1 + (l2 - l1) * u;
    // O voo recua antes de virar. A pequena oscilação se reduz junto à flor.
    const recuo = 3 * (1 + Math.sin(t * 3.7)) * (1 - arco);
    return {
      x: x1 + (x2 - x1) * u + horizontal * (pontaX + recuo) + arco * 14 * Math.sin(t * 2.3),
      y: y1 + (y2 - y1) * u - pontaY - 50 * arco - recuo * 0.35 + 1.3 * Math.sin(t * 8),
      z: -sentido * tamanho,
      angulo: -sentido * inclinacao,
      pescoco,
    };
  }
  return { voo };
})();
// Posição compartilhada pela animação e pelo áudio espacial do bando.
function posicaoBando(t, j) {
  return {
    x: ((((320 + t * 59 - j * 54) % 1650) + 1650) % 1650) - 110,
    y: 134 + 20 * Math.sin(t * 0.87 - j * 0.45) + j * 13,
  };
}
// Animais em coordenadas da pintura, com articulações locais.
function desenharFauna(w, t, kit) {
  const { at, end, grad, shape, line, curve, oval, eye, blink, mod, gate, R } = kit;
  const { sin, cos, PI } = Math;
  function butterfly(x, y, z, k) {
    const a = t + k * 4,
      u = 0.5 + 0.5 * sin(a * 0.91);
    at(
      x + 62 * sin(0.84 * a) + 18 * sin(2.2 * a),
      y + 31 * cos(1.63 * a) + 7 * sin(3 * a),
      0.36 * cos(a * 2),
      z,
    );
    for (const s of [-1, 1]) {
      at(0, 0, 0, s * (0.18 + 0.74 * (0.5 + 0.5 * sin(13 * a)) + 0.08 * s), 1);
      const rim = '#40315b',
        c = k % 2 ? '#ec7d23' : '#6560e4';
      shape(
        'M0 2Q-1 -15 23 -21Q30 -8 14 0Q24 12 12 16Q3 19 0 2',
        grad(0, 0, 22, -7, '#fff4b7', c, rim),
        rim,
        1.6,
      );
      for (let j = 0; j < 3; j++) {
        line(1, 0, 20 - j * 2, -17 + j * 6, '#40193480', 0.65);
        oval(21 - j * 2, -16 + j * 5, 1.2, 1.5, '#fff9da');
      }
      oval(11, 10, 3, 3, rim);
      oval(11, 10, 1.4, 1.4, '#ffdf89');
      if (w === 0) {
        // Escamas claras e nervuras acompanhando a abertura das asas.
        const reflexo = k ? '#fff2a5' : '#a9faff';
        for (const [u, v] of [
          [9, -17],
          [18, -17],
          [22, -11],
          [15, 10],
          [9, 13],
        ]) {
          curve('#29194896', 0.85, [2, 1, 6, -1, u * 0.8, v * 0.59, u, v]);
          oval(u, v, 1.25, 1.6, reflexo);
        }
        oval(14, 7, 4, 4, '#372050');
        oval(14, 7, 2.75, 2.75, reflexo);
        oval(14, 7, 1.65, 1.65, '#371f52');
      }
      end();
    }
    oval(0, 0, 1.7, 8, '#33223e');
    for (let s of [-1, 1]) curve('#352444', 0.8, [0, -5, 0, -9, s * 4, -11, s * 5, -10]);
    end();
  }
  function bird(x, y, z, kind, wing, angle = 0, pescoco = 0) {
    const hum = kind === 0,
      snow = kind === 2;
    const [cap, chest, tip, light] = [
      ['#009d87', '#dc3781', '#224379', '#60ffff'],
      ['#695044', '#f28228', '#3c3444', '#eabe79'],
      ['#afc8e3', '#fffdf1', '#38548c', '#ffffff'],
      ['#67549d', '#f69b9a', '#394984', '#96efdc'],
    ][kind];
    at(x, y, angle, z, Math.abs(z));
    const feather = grad(-10, -17, 1, 13, light, cap, tip);
    function flap(far) {
      const p = wing * (far ? 0.8 : 1) + (far ? 0.18 : 0);
      at(-4, -2, far ? 0.43 : -0.15, far ? 0.78 : 1, p);
      shape(
        'M6 2Q-5 -24 -42 -35Q-39 -23 -32 -18L-38 -20Q-35 -13 -27 -10L-32 -11Q-26 -2 -17 -2Q-10 5 6 2',
        grad(0, 0, -29, -31, cap, light, tip),
        tip,
        0.7,
      );
      for (let i = 0; i < 5; i++)
        curve(tip + '80', 0.8, [-6, -3, -15, -6, -24, -10 - i * 4, -29 - i * 2, -7 - i * 6]);
      end();
    }
    if (wing !== null) flap(true);
    else
      for (let i of [-6, 4]) {
        line(i, 6, i, 16, '#5e4029', 1.6);
        line(i - 2, 16, i + 5, 16, '#473022', 1.6);
      }
    shape('M-8 0L-39 7L-33 10L-36 15L-7 6', feather, tip, 0.7);
    oval(-1, 0, 19, 11, grad(0, -11, 2, 10, cap, chest, '#fff3d8'), -0.24);
    at(12, -8, hum ? pescoco : 0.22 * sin(t * 2.4) + 0.25 * sin(t * 1.22));
    oval(0, 0, 11, 11, grad(0, -10, 0, 9, light, cap, chest));
    if (kind === 1) {
      // A minhoca gira com a cabeça. As pontas balançam em tempos diferentes.
      const balanco = 1.7 * sin(4 * t);
      const fio = [13 + balanco, 9, 10, -5, 22, -9, 21 + balanco, 5];
      const ponta = [21 + balanco, 5, 20 + balanco, 12, 27, 12, 26 + sin(5 * t), 8];
      for (const [cor, largura] of [
        ['#742c32', 3.9],
        ['#ff9283', 2.6],
      ]) {
        curve(cor, largura, fio);
        curve(cor, largura, ponta);
      }
      for (const x of [15, 18]) line(x, -4, x + 0.3, -1.7, '#cc554c', 0.75);
    }
    shape('M8 -2L' + (hum ? '39 -6' : '21 0') + 'L8 2', '#352738');
    oval(4, -2, 3.6, 3.5, '#fffacd');
    eye(4, -2, 2.8, blink(t + 0.4), '#754529');
    end();
    if (wing === null) {
      oval(-9, 0, 15, 7, feather, -0.32);
      for (let i = 0; i < 3; i++) line(-7, -3 + i * 3, -22 + i * 3, 3 + i * 2, light, 1);
    } else flap(false);
    end();
  }
  if (w === 0) {
    butterfly(97, 613, 0.55, 0);
    butterfly(346, 362, 0.48, 1);
  }
  if (w === 2) {
    butterfly(298, 300, 0.63, 1);
    butterfly(218, 641, 0.73, 0);

    // O galho musgoso passa por (164, 99) no desenho de referência de 1280 × 720.
    const tamanho = 1.32;
    oval(164, 99, 13, 2.3, '#36200d85');
    bird(164, 99 - 16 * tamanho, tamanho, 1, null);
    desenharOurico();
  }
  function desenharOurico() {
    const respira = sin(2.5 * t);
    const fareja = 0.06 * sin(t * 3) + 0.025 * sin(t * 9);
    // A tela vertical mantém o degrau. No computador, as patas acompanham o terreno.
    const painelAbaixo = innerWidth <= 640 || innerHeight >= innerWidth;
    if (painelAbaixo) {
      at(374, 406, 0, -0.81, 0.81);
    } else if (innerWidth / innerHeight < 1.55) {
      const { fimPlaca, teclado } = kit.posicao;
      const x = Math.min(teclado - 42, Math.max(567, fimPlaca + 46));
      const y = 436 - (x - 567) * 0.2; // Inclinação da grama junto à ponte.
      at(x, y, 0, -0.68, 0.68);
    } else {
      const x = Math.max(354, Math.min(397, kit.posicao.inicioPlaca - 49));
      at(x, 472, 0, -0.76, 0.76); // Caminho abaixo da escada.
    }
    oval(0, 0, 47, 6, '#38200e58');
    oval(1, 0, 35, 3, '#36181280');
    const pelo = grad(0, -42, 3, -5, '#9f572c', '#e8ad65', '#fff0c2');
    for (const x of [-24, 17]) {
      oval(x, -5, 7, 6, '#773b26');
      oval(x + 2, -3, 7, 3.3, '#c7834d');
      for (const dx of [2, 5]) line(x + dx, -4, x + dx + 1, -2, '#7a422d', 1);
    }
    at(-5, -7, 0, 1, 1 + 0.026 * respira);
    oval(-3, -21, 37, 23, pelo);
    shape(
      'M-39 -9C-56 -43 -12 -73 21 -47Q40 -32 19 -12Q0 2 -39 -9',
      grad(0, -54, 0, -5, '#dd9855', '#844023', '#492534'),
    );
    // Espinhos arredondados em fileiras sobrepostas. Nenhum espinho é sorteado a cada quadro.
    for (let fila = 0; fila < 4; fila++) {
      const n = 16 - fila * 2;
      for (let i = 0; i < n; i++) {
        const angulo = PI * (0.86 + (i / (n - 1)) * 1.15);
        const raio = 32 - fila * 6;
        at(-7 + cos(angulo) * raio, -20 + sin(angulo) * (raio * 0.78), angulo + 1.12, 0.88);
        shape(
          'M-5 4Q-6 -4 0 -13Q6 -3 5 4Q0 8 -5 4',
          grad(0, -13, 0, 5, i % 3 ? '#ffce80' : '#ffdfab', '#a65c30', '#623022'),
        );
        end();
      }
    }
    end();
    at(20, -24, 0.11 + fareja);
    oval(-7, -12, 8, 9, '#6c3723');
    oval(-7, -12, 5.7, 6, '#ed9d81');
    shape('M-13 4C-16 -15 1 -24 14 -12Q22 -4 33 -2C31 13 3 20 -9 9Z', pelo);
    oval(17, 4, 13, 6.6, '#fff0cb');
    oval(2, 2, 5, 3, '#eb9575');
    eye(10, -6, 4.65, blink(t + 0.7), '#88441f');
    curve('#70422b', 1.25, [18, 6, 21, 8, 24, 6, 26, 4]);
    oval(32, -1 + sin(8 * t) * 0.6, 5, 4.4, '#392134');
    oval(33, -2, 1.4, 1, 'white');
    end();
    end();
  }
  if (w === 3) {
    for (let j = 0; j < 4; j++) {
      const { x, y } = posicaoBando(t, j);
      bird(x, y, 0.29 + j * 0.028, 2, 0.38 + 0.62 * sin(t * 6 + j * 2));
    }
    // Coruja-das-neves, sobre o galho de gelo.
    // Galho preso ao tronco do lado esquerdo, com neve sobre a forquilha.
    shape(
      'M-9 278 Q66 309 163 282 Q136 300 103 301 Q50 314 -9 303Z',
      grad(0, 282, 0, 310, '#5c6287', '#2a345e', '#161d3b'),
    );
    shape(
      'M-9 275 Q14 269 38 284 Q68 288 86 284 Q116 280 128 286 L161 281 Q144 294 112 294 Q50 304 -9 289Z',
      grad(0, 277, 0, 299, '#fafcff', '#c1d9fe', '#6c8ace'),
    );
    for (let i = 0; i < 7; i++) {
      let x = 15 + i * 14;
      shape(
        'M' + x + ' 297l4 ' + (8 + 13 * R[i][0]) + 'l3 -' + (9 + 13 * R[i][0]) + 'Z',
        '#c3e6ffb3',
      );
    }
    oval(89, 287, 22, 3, '#6575a892');
    at(89, 286, 0.03 * sin(t * 2), 0.91);
    const down = grad(-22, -15, 18, 19, '#9cbde2', '#fffef2', '#7596c8');
    for (const i of [-1, 1]) oval(i * 9, 1, 7, 3, '#dfaa60');
    oval(0, -24, 23, 28, down);
    for (let i of [-1, 1]) {
      oval(19 * i, -19, 8, 21, down, -i * 0.18);
      for (let j = 0; j < 3; j++)
        curve('#58688b', 1.5, [
          i * 15,
          -24 + j * 6,
          i * 18,
          -20 + j * 6,
          i * 21,
          -20 + j * 6,
          i * 23,
          -23 + j * 6,
        ]);
    }
    at(2, -48, 0.25 * sin(t * 0.96) * cos(t * 0.43));
    oval(0, 0, 27, 22, down);
    for (let i of [-1, 1]) {
      oval(i * 10, 1, 13, 14, '#fffcf1');
      eye(i * 10, 1, 6.1, blink(t + 0.88), '#e79c28');
    }
    const vocal = Math.max(
      0,
      Math.sin(Math.PI * Math.min(1, Math.max(0, (((t + 1.8) % 11) - 3) / 1.85))),
    );
    shape('M-4 6L0 13L4 6Q0 2 -4 6', '#37293e');
    if (vocal > 0.12) oval(0, 10, 1.9, 1.2 + 1.7 * vocal, '#594051');
    end();
    end();
  }
  if (w === 1) {
    // Cavalos-marinhos entre os corais.
    for (let j = 0; j < 2; j++) {
      let a = t + j * 2.3;
      at(
        1094 + 84 * j + 14 * cos(a * 0.83),
        431 + j * 62 + 19 * sin(a * 1.27),
        0.14 * cos(a),
        j ? 0.65 : -0.91,
        j ? 0.65 : 0.91,
      );
      const c = j ? '#ed7387' : '#ffaf39',
        p = grad(-17, 0, 13, 0, '#ab4053', c, '#ffedac');
      at(-9, 1, 0, 0.66 + 0.31 * sin(t * 23), 1);
      shape('M0 -9Q-26 -16 -18 2L-21 10L0 6', '#fff9c994', c);
      end();
      shape(
        'M-9 -17Q-10 -32 -20 -36L-10 -37L-11 -48L-3 -43L3 -52L8 -42Q22 -41 20 -29L35 -26L34 -19L13 -22Q-1 -22 9 -10C31 19 -9 26 -6 38Q-4 47 3 41Q6 36 0 37Q7 30 8 39C9 55 -20 50 -13 32Q-7 21 -13 9Q-19 -3 -9 -17',
        p,
        '#a8504b',
        1.3,
      );
      for (let i = 0; i < 7; i++)
        curve('#fff7baac', 1.7, [-9, -10 + 5 * i, -4, -6 + 5 * i, 3, -7 + 5 * i, 7, -9 + 5 * i]);
      eye(11, -32, 4, blink(a), '#77522b');
      end();
    }
  }
}
