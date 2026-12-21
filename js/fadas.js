// As coordenadas dos pés são fixas. O áudio consulta as mesmas posições.
const FlorestaFadas = (() => {
  let limite = 1280;
  function enquadrar(x) {
    limite = x;
  }
  function posicoes(t, compacto) {
    const livre = compacto || innerHeight >= innerWidth;
    const espaco = livre ? 620 : limite;
    const estreito = espaco < 478;
    const x = Math.min(520, Math.max(304, espaco - 56));
    return [
      { x: estreito ? 151 : 166, y: 549, s: estreito ? 0.75 : compacto ? 0.88 : 0.96 },
      { x: estreito ? 223 : 270, y: 562, s: estreito ? 0.63 : compacto ? 0.74 : 0.79 },
      { x, y: x < 385 ? 550 : 559, s: estreito ? 0.74 : compacto ? 0.91 : 0.94 },
      { x: 674, y: 128, s: 0.83 },
    ];
  }

  // As peças usam a grade original da folha de ilustrações. O cache guarda
  // apenas a área ocupada por cada peça, já suavizada para o tamanho da cena.
  const folha = new Image(),
    passaro = new Image();
  // Se as ilustrações chegarem depois do primeiro quadro, atualize também
  // quando a preferência por menos movimento estiver ativa.
  for (const imagem of [folha, passaro]) {
    imagem.addEventListener(
      'load',
      () => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) WorldScene.refresh();
      },
      { once: true },
    );
  }
  folha.src = asset('fada-clareira.webp');
  passaro.src = asset('fada-ave.webp');
  const pecas = new Map();
  function preparar(x, y, w, h, contorno) {
    const tela = document.createElement('canvas');
    tela.width = Math.ceil(w / 2);
    tela.height = Math.ceil(h / 2);
    // Guarde os recortes em memória de leitura, independentes das texturas WebGL.
    const g = tela.getContext('2d', { willReadFrequently: true });
    if (!g || g.isContextLost?.()) return null;
    tela.addEventListener('contextlost', () => pecas.clear(), { once: true });
    tela.addEventListener('contextrestored', () => pecas.clear(), { once: true });
    g.scale(tela.width / w, tela.height / h);
    g.translate(-x, -y);
    if (contorno) g.clip(new Path2D(contorno));
    g.imageSmoothingQuality = 'high';
    g.drawImage(folha, x, y, w, h, x, y, w, h);
    return { tela, x, y, w, h };
  }
  function desenhar(t, compacto, kit, c) {
    if (!folha.naturalWidth) return;
    const { at, end, grad, curve, oval, blink, gate, mod } = kit;
    const { sin, cos } = Math;
    c.save();
    c.imageSmoothingQuality = 'medium';
    const [branco, mel, cerva, ave] = posicoes(t, compacto);
    function parte(nome, ...args) {
      let p = pecas.get(nome);
      if (!p) {
        p = preparar(...args);
        if (p) pecas.set(nome, p);
      }
      if (p) {
        c.drawImage(p.tela, p.x, p.y, p.w, p.h);
        return;
      }
      // Enquanto o navegador recupera os buffers, use a ilustração original.
      const [x, y, w, h, contorno] = args;
      c.save();
      if (contorno) c.clip(new Path2D(contorno));
      c.drawImage(folha, x, y, w, h, x, y, w, h);
      c.restore();
    }
    function girar(x, y, r) {
      at(x, y, r);
      c.translate(-x, -y);
    }
    function solo(p, largura) {
      at(p.x, p.y, 0, largura * p.s, 7 * p.s);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, '#271931a3');
      g.addColorStop(0.62, '#41233d52');
      g.addColorStop(1, '#3d253700');
      oval(0, 0, 1, 1, g);
      end();
    }
    function palpebra(x, y, a, b, r, tempo, cor) {
      const fecha = blink(tempo);
      if (fecha < 0.03) return;
      at(x, y, r, a, b);
      c.beginPath();
      c.ellipse(0, 0, 1, 1, 0, 0, Math.PI * 2);
      c.clip();
      const altura = 2.25 * fecha - 1.12;
      c.fillStyle = cor;
      c.fillRect(-1, -1, 2, altura + 1);
      curve('#4a2535', 0.155, [
        -1,
        altura - 0.26,
        -0.6,
        altura + 0.1,
        0.65,
        altura + 0.1,
        1,
        altura - 0.26,
      ]);
      end();
    }
    // O dorso e os quatro cascos ficam independentes da rotação do pescoço.
    solo(cerva, 43);
    at(cerva.x, cerva.y, 0, cerva.s * 0.18);
    c.translate(-314, -1234);
    for (const x of [166, 220, 328, 480]) oval(x, 1226, 32, 9, '#351e3566');
    girar(454, 899, -0.22 * gate(mod(t, 8.4), 3, 3.22, 3.28, 3.67) + 0.03 * sin(3 * t));
    parte('cauda', 424, 810, 118, 139, 'M425 811H540V947H452Q477 885 425 855Z');
    end();
    parte(
      'tronco',
      110,
      784,
      401,
      466,
      'M117 839L171 811L254 801L252 863L412 829Q471 857 464 942L509 1026V1250H110Z',
    );
    girar(
      201,
      810,
      -0.115 * gate(mod(t, 13), 2, 3.8, 5.2, 6.7) +
        0.08 * gate(mod(t, 16), 8, 8.7, 9.5, 10.7) +
        0.018 * sin(t * 1.8),
    );
    parte('cabeça', 70, 550, 365, 303, 'M70 550H435V827L231 829Q185 848 146 825H70Z');
    palpebra(191, 754, 33, 22, -0.18, t * 0.79 + 1, '#e19a65');
    end();
    end();

    solo(branco, 36);
    at(branco.x, branco.y, 0, branco.s * 0.178);
    c.translate(-285, -541);
    parte('sentado', 83, 305, 416, 244, 'M85 306H495V549H85Z');
    girar(345, 304, -0.091 * gate(mod(t, 12), 4.3, 5.1, 6.6, 7.5) + 0.019 * sin(2.2 * t));
    parte(
      'rosto',
      206,
      130,
      342,
      220,
      'M208 232L301 204Q366 128 414 149L546 140V316L448 319Q345 360 271 332L220 311Z',
    );
    girar(328, 158, -0.1 * gate(mod(t, 6.7), 1, 1.18, 1.24, 1.67) + 0.014 * sin(3 * t));
    parte('orelhas', 151, 0, 265, 219, 'M152 0H415V145Q367 126 291 216H152Z');
    end();
    palpebra(387, 228, 34, 25, 0.12, t * 0.83 + 0.51, '#f7d7ce');
    end();
    end();

    solo(mel, 42);
    at(mel.x, mel.y, 0, mel.s * 0.166);
    c.translate(-935, -501);
    parte(
      'agachado',
      800,
      189,
      433,
      329,
      'M802 484L853 337Q962 305 1053 229L1085 190H1232V517H802Z',
    );
    const mordida = gate(mod(t, 11), 2.7, 3.3, 5.8, 6.25);
    girar(
      842,
      395,
      0.115 * gate(mod(t, 14), 7.2, 8, 9, 10.2) +
        0.021 * sin(t * 2.2) +
        mordida * 0.025 * sin(15 * t),
    );
    parte('mel', 629, 73, 493, 437, 'M630 74H1120V219L881 338Q948 425 811 476L801 506H630Z');
    palpebra(776, 421, 34, 25, -0.88, t * 0.72 + 2, '#e9a362');
    end();
    end();

    if (passaro.naturalWidth) {
      at(ave.x, ave.y, 0, ave.s * 0.257);
      c.translate(-83, -172);
      girar(83, 172, 0.038 * sin(2.2 * t));
      c.drawImage(passaro, 0, 0);
      end();
      end();
    }
    // A ponta do bico acompanha a flor mesmo quando o pássaro se inclina.
    const v = Floradas.voo(t);
    at(v.x, v.y, v.angulo, v.z, Math.abs(v.z));
    at(
      12 + 39 * cos(v.pescoco) + 6 * sin(v.pescoco),
      -8 + 39 * sin(v.pescoco) - 6 * cos(v.pescoco),
      0.54 * v.pescoco,
      0.124,
    );
    c.translate(-1252, -764);
    const asa = sin(40 * t);
    girar(923, 851, -0.22 + 0.47 * asa);
    parte('asa distante', 761, 606, 184, 266, 'M779 608H944V861L897 830L793 686Z');
    end();
    oval(939, 918, 100, 76, grad(881, 857, 957, 992, '#116f94', '#30adad', '#ffe7ce'), -0.65);
    parte('beija-flor', 612, 704, 642, 526, 'M613 1054L813 938L909 849L960 706H1254V1230H613Z');
    girar(943, 886, -0.36 + 0.65 * sin(40 * t + 0.35));
    parte(
      'asa próxima',
      610,
      578,
      384,
      386,
      'M610 579H695L822 768Q910 863 993 881Q912 963 790 938L611 903Z',
    );
    end();
    end();
    end();
    c.restore();
  }
  return { posicoes, desenhar, enquadrar, invalidar: () => pecas.clear() };
})();
