// Modelos de Lívia Garcia • coordenadas locais, eixo Z voltado para a câmera.
function criarCompanheiro(T, grupo, id, olhos, bochechas) {
  const material = (color, options = {}) =>
    new T.MeshStandardMaterial({ color, roughness: 0.52, ...options });
  const esfera = new T.SphereGeometry(1, 28, 20);
  function malha(pai, geometria, mat, pos) {
    const obj = new T.Mesh(geometria, mat);
    obj.position.set(...pos);
    pai.add(obj);
    return obj;
  }
  function oval(pai, mat, pos, escala, angulo = 0) {
    const obj = malha(pai, esfera, mat, pos);
    obj.scale.set(...escala);
    obj.rotation.z = angulo;
    return obj;
  }
  const vetor = (p) => new T.Vector3(...p);
  function tubo(pai, mat, pontos, raio) {
    const linha = new T.CatmullRomCurve3(pontos.map(vetor));
    return malha(pai, new T.TubeGeometry(linha, 24, raio, 8), mat, [0, 0, 0]);
  }
  const dragao = id === 'drackar';
  if (id === 'mizu' || id === 'nubi') {
    const fada = id === 'nubi';
    const grupoEm = (pai, x, y, z) => {
      const g = new T.Group();
      g.position.set(x, y, z);
      pai.add(g);
      return g;
    };
    const tinta = (c) => new T.MeshBasicMaterial({ color: c, toneMapped: false });
    const brilho = tinta('#ffffff'),
      pupila = tinta(fada ? '#341836' : '#06193c');
    const iris = tinta(fada ? '#af558e' : '#088fac');
    const rubor = material(fada ? '#ff739b' : '#ee8ba8', { transparent: true, opacity: 0.74 });
    const ouro = material('#ffb130', { metalness: 0.27, roughness: 0.29 });
    const luz = tinta(fada ? '#fff2af' : '#affff2');
    const marfim = material('#fff1da'),
      rosa = material('#ff87ae');
    const animacoes = [];
    // Cada estrela tem duas faces e uma pequena elevação no centro.
    function estrela(pai, p, r, mat) {
      const vertices = [0, 0, 0.36 * r, 0, 0, -0.36 * r],
        indices = [];
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4,
          d = j % 2 ? 0.38 * r : r;
        vertices.push(Math.cos(a) * d * 0.8, Math.sin(a) * d, 0);
        const b = 2 + j,
          c = 2 + ((j + 1) % 8);
        indices.push(0, b, c, 1, c, b);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
      geo.setIndex(indices);
      const faces = geo.toNonIndexed();
      faces.computeVertexNormals();
      return malha(pai, faces, mat, p);
    }
    // Gradiente na própria superfície para manter as cores ao girar.
    function pintar(obj, cor) {
      const geo = (obj.geometry = esfera.clone()),
        v = geo.attributes.position,
        cores = [];
      for (let i = 0; i < v.count; i++) {
        const c = cor(v.getX(i), v.getY(i), v.getZ(i));
        cores.push(c.r, c.g, c.b);
      }
      geo.setAttribute('color', new T.Float32BufferAttribute(cores, 3));
    }
    const seda = material('#ffffff', { vertexColors: true, roughness: 0.45 });
    const misturar = (a, b, t) =>
      new T.Color(a).lerp(new T.Color(b), T.MathUtils.smoothstep(t, 0, 1));
    const raio = fada ? [0.89, 0.88, 0.8] : [0.952, 0.81, 0.93];
    const altura = (x, y) =>
      raio[2] * Math.sqrt(Math.max(0, 1 - (x / raio[0]) ** 2 - (y / raio[1]) ** 2));
    const corpo = oval(grupo, seda, [0, 0, 0], raio);
    pintar(corpo, (x, y, z) =>
      fada
        ? misturar('#f69dc0', '#fff3dc', y + 0.92)
        : y < -0.03
          ? misturar('#dcfffc', '#14bccc', (y + 0.33) / 0.29)
          : misturar('#14bccc', '#142878', (y + 0.03) * 1.04),
    );
    for (const k of [-1, 1]) {
      const x = k * 0.345,
        y = 0.095;
      const olho = grupoEm(grupo, x, y, altura(x, y) - 0.009);
      olho.rotation.y = k * 0.37;
      olhos.push(olho);
      oval(olho, pupila, [0, 0, 0], [0.128, 0.167, 0.063]);
      oval(olho, iris, [0, -0.043, 0.035], [0.102, 0.108, 0.031]);
      oval(olho, pupila, [0, 0.012, 0.047], [0.091, 0.115, 0.031]);
      oval(olho, brilho, [-0.039, 0.064, 0.076], [0.041, 0.044, 0.017]);
      oval(olho, brilho, [0.054, -0.062, 0.065], [0.019, 0.019, 0.013]);
      const bx = k * 0.57,
        by = -0.088;
      const b = oval(grupo, rubor, [bx, by, altura(bx, by)], [0.124, 0.059, 0.028]);
      b.rotation.y = k * 0.72;
      bochechas.push(b);
      if (fada) {
        const orelha = grupoEm(grupo, k * 0.32, 0.63, -0.042);
        oval(orelha, marfim, [0, 0.464, 0], [0.194, 0.59, 0.152]);
        oval(orelha, rosa, [0, 0.49, 0.075], [0.123, 0.463, 0.098]);
        animacoes.push(
          (t, ativo, pet) =>
            (orelha.rotation.z =
              -k *
              (0.32 +
                0.085 * k +
                0.06 * Math.sin(2 * t + k) +
                ativo * 0.21 * Math.sin(9 * t) +
                pet * (0.38 + 0.07 * Math.sin(6 * t + k)))),
        );
        // Duas pétalas por asa, com nervuras e gotas douradas.
        const asa = grupoEm(grupo, 0.58 * k, -0.11, -0.23);
        asa.scale.x = k;
        for (const cima of [true, false]) {
          const petala = grupoEm(asa, 0, 0, 0);
          petala.rotation.z = cima ? -0.79 : -1.99;
          const r = cima ? 0.683 : 0.521,
            w = cima ? 0.29 : 0.226;
          const folha = oval(petala, seda, [0, r, 0], [w, r, 0.115]);
          pintar(folha, (x, y) =>
            misturar(cima ? '#9a53e4' : '#dc57ab', cima ? '#ffbddf' : '#ffc889', 0.5 + y * 0.56),
          );
          tubo(
            petala,
            marfim,
            [
              [0, 0.11, 0.065],
              [0.065, r, 0.114],
              [0, r * 1.72, 0.078],
            ],
            0.013,
          );
          estrela(petala, [0, 1.66 * r, 0.096], 0.079, luz);
          for (const lado of [-1, 1])
            oval(petala, ouro, [lado * w * 0.59, r * 1.35, 0.086], [0.026, 0.029, 0.024]);
        }
        animacoes.push(
          (t, ativo) =>
            (asa.rotation.y =
              k * (0.28 + 0.32 * Math.sin(t * 3.8) + ativo * 0.18 * Math.sin(9 * t))),
        );
        const patinha = oval(
          grupo,
          marfim,
          [k * 0.392, -0.544, 0.501],
          [0.153, 0.224, 0.151],
          -k * 0.55,
        );
        animacoes.push((t) => (patinha.rotation.z = -k * (0.55 + 0.095 * Math.sin(t * 2.5))));
        tubo(
          grupo,
          ouro,
          [
            [0, 0.509, 0.662],
            [k * 0.298, 0.581, 0.548],
            [k * 0.535, 0.611, 0.302],
          ],
          0.017,
        );
        for (let j = 0; j < 3; j++) {
          const x = k * (0.21 + 0.117 * j),
            y = 0.584 + 0.045 * j;
          oval(grupo, j === 1 ? rosa : ouro, [x, y, altura(x, y) + 0.025], [0.047, 0.046, 0.05]);
        }
      } else {
        // Cada nadadeira é uma superfície flexível com a raiz fixa.
        const nadadeira = oval(grupo, seda, [0, 0, 0], [1, 1, 1]);
        pintar(nadadeira, (x, y, z) =>
          misturar('#15277e', '#11c5c9', 1 - (x + 1) * 0.5 + z * 0.36),
        );
        const geo = nadadeira.geometry,
          v = geo.attributes.position;
        nadadeira.scale.x = k;
        const base = v.array.slice();
        const pontos = [];
        for (let j = 0; j < 5; j++) {
          const u = 0.39 + j * 0.108,
            r = 0.043 - j * 0.005;
          pontos.push([oval(grupo, luz, [0, 0, 0], [r, r, r]), u]);
        }
        let mimo = 0;
        const onda = (u, t) =>
          (0.54 + 0.24 * mimo) * u * u + 0.315 * u * Math.sin(2.65 * t - 3 * u + 0.13 * k);
        animacoes.push((t, ativo, pet) => {
          mimo = pet + ativo * 0.64;
          for (let i = 0; i < v.count; i++) {
            const u = (base[3 * i] + 1) * 0.5;
            v.setXYZ(
              i,
              0.53 + 1.16 * u,
              onda(u, t) + base[3 * i + 1] * (0.36 - 0.29 * u),
              -0.04 - 0.4 * u * u + base[3 * i + 2] * (0.78 - 0.49 * u),
            );
          }
          v.needsUpdate = true;
          geo.computeVertexNormals();
          for (const [p, u] of pontos)
            p.position.set(
              k * (0.53 + 1.16 * u),
              onda(u, t) + 0.035,
              -0.04 - 0.4 * u * u + Math.sqrt(4 * u * (1 - u)) * (0.78 - 0.49 * u),
            );
        });
        const corno = oval(grupo, seda, [k * 0.602, 0.472, 0.23], [0.125, 0.343, 0.148], -k * 0.53);
        pintar(corno, (x, y) => misturar('#1957b6', '#61fff3', 0.5 + y * 0.55));
        corno.rotation.x = 0.37;
        for (const [x, y, r] of [
          [0.176, 0.489, 0.035],
          [0.305, 0.558, 0.047],
          [0.429, 0.45, 0.027],
          [0.556, 0.348, 0.036],
          [0.184, 0.667, 0.021],
          [0.687, 0.213, 0.021],
        ]) {
          oval(grupo, luz, [k * x, y, altura(x, y)], [r, r, r]);
        }
      }
    }
    if (fada) {
      oval(grupo, rosa, [0, -0.086, 0.797], [0.068, 0.043, 0.039]);
      estrela(grupo, [0, 0.526, 0.682], 0.166, ouro);
      estrela(grupo, [0, 0.526, 0.727], 0.089, luz);
      oval(grupo, marfim, [0, -0.334, -0.737], [0.282, 0.263, 0.249]);
      // Broche preso à cabeça, com as pétalas inclinadas para acompanhar a curva.
      const flor = grupoEm(grupo, -0.525, 0.735, 0.426);
      flor.rotation.set(-0.48, -0.36, 0);
      oval(flor, rosa, [0, 0, -0.085], [0.082, 0.082, 0.099]);
      for (let j = 0; j < 5; j++) {
        const a = j * Math.PI * 0.4;
        oval(flor, rosa, [Math.cos(a) * 0.117, Math.sin(a) * 0.117, 0], [0.117, 0.081, 0.077], a);
      }
      oval(flor, ouro, [0, 0, 0.083], [0.083, 0.083, 0.068]);
    } else {
      estrela(grupo, [0, 0.412, 0.814], 0.124, luz);
      const cauda = grupoEm(grupo, 0, -0.14, -0.62);
      tubo(
        cauda,
        material('#1c4d99'),
        [
          [0, 0, 0],
          [0.25, -0.49, -0.42],
          [0.875, -0.74, -0.54],
          [1.314, -0.519, -0.368],
        ],
        0.048,
      );
      const fim = estrela(cauda, [1.314, -0.519, -0.368], 0.151, luz);
      fim.rotation.z = -0.42;
      animacoes.push((t) => (cauda.rotation.y = 0.135 * Math.sin(t * 2)));
      for (let i = 0; i < 3; i++) {
        const bolha = oval(
          grupo,
          material('#adfff9', { transparent: true, opacity: 0.46, roughness: 0.13 }),
          [0, 0, 0],
          [1, 1, 1],
        );
        oval(bolha, brilho, [-0.36, 0.42, 0.825], [0.17, 0.17, 0.12]);
        animacoes.push((t) => {
          const u = (t * 0.29 + i / 3) % 1;
          bolha.position.set(
            (i === 1 ? -1 : 1) * (1.06 + 0.14 * Math.sin(t * 2 + i)),
            0.31 + u * 1.06,
            0.065,
          );
          bolha.scale.setScalar((0.066 + i * 0.017) * Math.sin(Math.PI * u));
        });
      }
    }
    return (t, ativo, pet) => animacoes.forEach((fn) => fn(t, ativo, pet));
  }
  const pele = material(dragao ? '#f4faff' : '#b47b50');
  const focinho = material(dragao ? '#b6d8f9' : '#fff1d3');
  const ouro = material('#ffbe52', { metalness: 0.48, roughness: 0.29 });
  const safira = material('#0052ac', { emissive: '#0088ff' });
  const escuro = material(dragao ? '#071c43' : '#39201a');
  const branco = new T.MeshBasicMaterial({ color: 0xffffff });
  const blush = material(dragao ? '#69baff' : '#ff9d96', { transparent: true });
  const madeira = material('#805334');
  const folhas = ['#52954f', '#76b663', '#92c875'].map((c) => material(c));
  const flor = material('#ff8dc2');
  const luz = material('#ffe695', { emissive: '#ffc438', emissiveIntensity: 1 });
  const asas = [],
    vagalumes = [],
    sobrancelhas = [],
    orelhas = [];
  oval(grupo, pele, [0, 0, 0], [0.89, 1.06, 0.82]);
  oval(grupo, focinho, [0, -0.18, 0.775], [0.34, 0.245, 0.229]);
  for (const k of [-1, 1]) {
    const olho = new T.Group();
    olho.position.set(k * 0.34, 0.18, 0.747);
    olho.rotation.y = k * 0.34;
    grupo.add(olho);
    olhos.push(olho);
    oval(olho, dragao ? safira : escuro, [0, 0, 0], [0.119, 0.164, 0.066]);
    if (dragao) oval(olho, escuro, [0, 0, 0.052], [0.035, 0.14, 0.025]);
    oval(olho, branco, [0.041, 0.058, 0.062], [0.032, 0.037, 0.018]);
    oval(olho, branco, [-0.04, -0.051, 0.061], [0.013, 0.013, 0.01]);
    const b = oval(grupo, blush, [k * 0.63, -0.135, 0.574], [0.088, 0.052, 0.026]);
    b.rotation.y = k * 0.75;
    bochechas.push(b);
    if (!dragao) {
      orelhas.push([oval(grupo, pele, [k * 0.83, 0.68, 0], [0.105, 0.344, 0.109], -k * 0.72), k]);
      orelhas.push([
        oval(grupo, material('#edaa84'), [k * 0.83, 0.68, 0.055], [0.071, 0.259, 0.064], -k * 0.72),
        k,
      ]);
      const galho = (pts, r) =>
        tubo(
          grupo,
          madeira,
          pts.map(([x, y]) => [k * x, y, 0]),
          r,
        );
      galho(
        [
          [0.32, 0.89],
          [0.36, 1.26],
          [0.29, 1.54],
        ],
        0.049,
      );
      galho(
        [
          [0.35, 1.05],
          [0.58, 1.15],
          [0.73, 1.34],
        ],
        0.035,
      );
      galho(
        [
          [0.36, 1.3],
          [0.63, 1.39],
          [0.8, 1.57],
        ],
        0.033,
      );
      galho(
        [
          [0.35, 1.14],
          [0.15, 1.33],
          [0.085, 1.5],
        ],
        0.032,
      );
      [
        [0.29, 1.54],
        [0.73, 1.34],
        [0.8, 1.57],
        [0.085, 1.5],
      ].forEach(([x, y], i) => {
        oval(
          grupo,
          folhas[i % 3],
          [k * x, y, 0],
          [0.142, 0.078, 0.067],
          k * (i === 3 ? -0.55 : 0.59),
        );
        if (i === 2) {
          for (let a = 0; a < 6; a += Math.PI * 0.4)
            oval(
              grupo,
              flor,
              [k * x + 0.057 * Math.cos(a), y + 0.082 + 0.057 * Math.sin(a), 0.053],
              [0.05, 0.05, 0.042],
            );
          oval(grupo, luz, [k * x, y + 0.082, 0.095], [0.034, 0.034, 0.025]);
        }
      });
    } else {
      const sobrancelha = oval(
        grupo,
        material('#38639a'),
        [k * 0.35, 0.396, 0.703],
        [0.233, 0.062, 0.07],
        k * 0.36,
      );
      sobrancelha.rotation.y = k * 0.35;
      sobrancelhas.push([sobrancelha, k]);
      oval(grupo, escuro, [k * 0.116, -0.141, 0.986], [0.036, 0.025, 0.018], -k * 0.28);
      tubo(
        grupo,
        ouro,
        [
          [k * 0.24, -0.23, 0.88],
          [k * 0.77, -0.2, 1.06],
          [k * 1.15, -0.44, 1],
          [k * 1.25, -0.82, 0.88],
        ],
        0.019,
      );
      malha(grupo, new T.ConeGeometry(0.042, 0.121, 16), branco, [
        k * 0.165,
        -0.359,
        0.922,
      ]).rotation.x = Math.PI;
      for (let i = 0; i < 24; i++) {
        const u = i / 23,
          r = 0.098 - 0.078 * u;
        oval(
          grupo,
          ouro,
          [
            k * (0.351 + 0.218 * Math.sin(u * 3.23)),
            0.907 + 0.695 * (1 - (1 - u) ** 1.55),
            -0.09 - u * 0.12,
          ],
          [r, r, r],
        );
      }
      const ala = new T.Group();
      ala.position.set(k * 0.725, 0.08, -0.23);
      ala.scale.x = k;
      grupo.add(ala);
      asas.push(ala);
      const forma = new T.Shape();
      forma.moveTo(0, 0);
      forma.quadraticCurveTo(0.23, 0.68, 0.75, 0.85);
      forma.quadraticCurveTo(0.63, 0.57, 0.72, 0.29);
      forma.quadraticCurveTo(0.52, 0.32, 0.52, 0.04);
      forma.quadraticCurveTo(0.34, 0.11, 0.29, -0.17);
      forma.quadraticCurveTo(0.16, -0.11, 0, 0);
      malha(
        ala,
        new T.ShapeGeometry(forma),
        material('#195dc2', { side: T.DoubleSide }),
        [0, 0, 0],
      );
      for (const [x, y, h] of [
        [0.75, 0.85, 0.595],
        [0.72, 0.29, 0.38],
        [0.52, 0.04, 0.23],
        [0.29, -0.17, 0.05],
      ])
        tubo(
          ala,
          pele,
          [
            [0, 0, 0],
            [x * 0.49, h, 0],
            [x, y, 0],
          ],
          0.027,
        );
      oval(ala, ouro, [0.75, 0.85, 0], [0.038, 0.038, 0.038]);
    }
  }
  let cauda;
  if (!dragao) {
    oval(grupo, escuro, [0, -0.124, 1], [0.084, 0.054, 0.039]);
    for (let i = 0; i < 3; i++) vagalumes.push(oval(grupo, luz, [0, 0, 0], [0.036, 0.036, 0.036]));
  } else {
    for (let i = 0; i < 3; i++) {
      const y = -0.52 - i * 0.155;
      oval(
        grupo,
        i === 0 ? ouro : material('#388dea'),
        [0, y, 0.82 * Math.sqrt(1 - (y / 1.06) ** 2)],
        [0.33 - i * 0.041, 0.062, 0.047],
      ).rotation.x = -0.6;
    }
    malha(grupo, new T.ConeGeometry(0.096, 0.43, 7), safira, [0, 0.817, 0.57]).rotation.x = 0.44;
    cauda = new T.Group();
    grupo.add(cauda);
    cauda.position.set(0, -0.41, -0.48);
    // A ponta segue a tangente final da curva. Toda a cauda gira no mesmo grupo.
    const curva = new T.CatmullRomCurve3(
      [
        [0, 0, 0],
        [0.32, -0.24, -0.47],
        [0.96, -0.28, -0.78],
        [1.2, -0.056, -0.73],
        [1.25, 0.092, -0.63],
      ].map(vetor),
    );
    const geo = new T.TubeGeometry(curva, 48, 1, 16);
    const pos = geo.attributes.position;
    for (let i = 0; i <= 48; i++) {
      const centro = curva.getPointAt(i / 48);
      for (let j = 0; j <= 16; j++) {
        const idx = i * 17 + j;
        const v = new T.Vector3()
          .fromBufferAttribute(pos, idx)
          .lerp(centro, 0.78 + (0.155 * i) / 48);
        pos.setXYZ(idx, v.x, v.y, v.z);
      }
    }
    geo.computeVertexNormals();
    malha(cauda, geo, pele, [0, 0, 0]);
    const ponta = new T.Group();
    ponta.position.copy(curva.getPointAt(1));
    ponta.quaternion.setFromUnitVectors(vetor([0, 1, 0]), curva.getTangentAt(1));
    cauda.add(ponta);
    malha(ponta, new T.CylinderGeometry(0.084, 0.089, 0.096, 20), ouro, [0, -0.032, 0]);
    malha(ponta, new T.CylinderGeometry(0.142, 0.069, 0.117, 6), safira, [0, 0.057, 0]);
    malha(ponta, new T.ConeGeometry(0.142, 0.295, 6), safira, [0, 0.262, 0]);
  }
  return (t, ativo, pet) => {
    orelhas.forEach(
      ([o, k]) => (o.rotation.z = -k * (0.72 + pet * 0.37 + ativo * 0.16 * Math.sin(t * 10))),
    );
    sobrancelhas.forEach(([o, k]) => (o.rotation.z = k * (0.36 - pet * 0.48)));
    asas.forEach(
      (a, i) =>
        (a.rotation.y =
          (i ? 1 : -1) *
          (0.42 + 0.34 * Math.sin(t * 3) + ativo * 0.25 * Math.sin(t * 9) + pet * 0.26)),
    );
    if (cauda) cauda.rotation.y = (0.14 + 0.32 * pet) * Math.sin(t * 2);
    safira.emissiveIntensity = 0.39 + pet * 0.44 + 0.19 * Math.sin(t * 3);
    vagalumes.forEach((v, i) => {
      const a = t * 0.8 + i * 2.1;
      v.position.set(Math.cos(a) * 1.19, 0.37 + Math.sin(2 * t + i) * 0.43, Math.sin(a) * 1.07);
    });
  };
}
