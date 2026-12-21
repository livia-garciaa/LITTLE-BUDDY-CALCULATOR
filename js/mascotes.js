// Controle do modelo 3D, gestos e expressões faciais.
function makeModel(info) {
  const stage = byId('mascot-stage'),
    fallback = byId('mascot-fallback');
  fallback.src = asset(info.id + '.png');
  fallback.alt = info.name;
  fallback.hidden = false;
  const T = window.THREE;
  let renderer;
  const click = () => react('pet');
  if (!T) return fallbackController();
  function fallbackController() {
    stage.onclick = click;
    stage.onkeydown = (e) => {
      if (e.repeat) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        click();
      }
    };
    return {
      dispose() {
        stage.onclick = stage.onkeydown = null;
      },
      setVisible() {},
      spin() {
        if (paused) return;
        fallback.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(360deg)' }], {
          duration: 1000,
        });
      },
      react() {
        if (paused) return;
        fallback.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }],
          { duration: 400 },
        );
      },
    };
  }
  try {
    const tela = document.createElement('canvas');
    const opcoes = { alpha: true, antialias: true, powerPreference: 'low-power' };
    const contexto = tela.getContext('webgl2', opcoes) || tela.getContext('webgl', opcoes);
    if (!contexto) return fallbackController();
    renderer = new T.WebGLRenderer({ ...opcoes, canvas: tela, context: contexto });
  } catch {
    return fallbackController();
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = info.id === 'nubi' ? 0.92 : 1;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.append(renderer.domElement);
  fallback.hidden = true;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.1, 100),
    group = new T.Group(),
    creature = new T.Group(),
    eyes = [],
    cheeks = [];
  scene.add(group);
  group.add(creature);
  creature.position.y = { nubi: -0.21, mizu: 0.1, mori: -0.16, drackar: -0.16 }[info.id];
  const tick = criarCompanheiro(T, creature, info.id, eyes, cheeks);
  cheeks.forEach((c) => (c.userData.base = c.scale.clone()));
  scene.add(new T.HemisphereLight(0xffffff, 0xd4c8d0, 2.1));
  const key = new T.DirectionalLight(0xfff6e5, 2.6);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const fill = new T.PointLight(
    info.id === 'drackar' ? 0x9bcaff : info.id === 'mizu' ? 0xb2faff : 0xffd9bd,
    18,
    13,
  );
  fill.position.set(3, 0.4, 4);
  scene.add(fill);
  const rim = new T.DirectionalLight(
    info.id === 'nubi' ? 0xfbe0ff : info.id === 'mori' ? 0xffdd87 : 0xbbebff,
    1.3,
  );
  rim.position.set(-4, 2, -5);
  scene.add(rim);
  // A boca não depende da rotação do personagem.
  const mouth = new T.Group();
  creature.add(mouth);
  const z = { nubi: 0.797, mizu: 0.915, mori: 0.966, drackar: 0.966 }[info.id],
    dy = { nubi: 0.142, mizu: 0.108, mori: 0.026, drackar: 0.026 }[info.id];
  mouth.position.y = dy;
  const mouthMat = new T.MeshBasicMaterial({
    color: { nubi: 0x562248, mizu: 0x0d2347, mori: 0x42251b, drackar: 0x173366 }[info.id],
  });
  function face(mood) {
    mouth.children.slice().forEach((c) => {
      c.geometry.dispose();
      mouth.remove(c);
    });
    let points =
      mood === 'angry' || mood === 'confused'
        ? [
            [-0.085, -0.345, z],
            [0, -0.302, z + 0.013],
            [0.085, -0.345, z],
          ]
        : mood === 'happy' || mood === 'pet' || mood === 'play'
          ? [
              [-0.1, -0.278, z],
              [0, -0.362, z + 0.016],
              [0.1, -0.278, z],
            ]
          : [
              [-0.075, -0.32, z],
              [0, -0.344, z + 0.01],
              [0.075, -0.32, z],
            ];
    const curve = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
    mouth.add(new T.Mesh(new T.TubeGeometry(curve, 14, 0.019, 7), mouthMat));
  }
  face('idle');
  const lids = eyes.map((e) => {
    const arch = new T.CatmullRomCurve3([
      new T.Vector3(-0.099, -0.015, 0.025),
      new T.Vector3(0, 0.034, 0.033),
      new T.Vector3(0.099, -0.015, 0.025),
    ]);
    const lid = new T.Mesh(new T.TubeGeometry(arch, 14, 0.017, 7), mouthMat);
    lid.position.copy(e.position);
    lid.rotation.copy(e.rotation);
    lid.visible = false;
    creature.add(lid);
    return lid;
  });
  let yaw = 0,
    pitch = 0,
    spin = 0,
    drag = null,
    mood = 'idle',
    reacted = 0,
    visible = true,
    raf = 0,
    start = performance.now(),
    previous = start,
    dead = false;
  const canvas = renderer.domElement;
  function size() {
    if (dead) return;
    let w = Math.max(1, stage.clientWidth),
      h = Math.max(1, stage.clientHeight);
    camera.aspect = w / h;
    camera.position.set(0, 0.07, (info.id === 'nubi' ? 6.45 : 6.15) / Math.min(1, camera.aspect));
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  const observer = new ResizeObserver(size);
  observer.observe(stage);
  size();

  let holdTimer,
    trail = 0;
  function down(e) {
    if (drag || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ax: yaw, ay: pitch, moved: false };
    canvas.setPointerCapture(e.pointerId);
    holdTimer = setTimeout(() => {
      if (!drag || drag.moved) return;
      drag.pet = true;
      stage.dataset.petting = 'true';
      click();
      clearTimeout(moodTimer);
    }, 320);
  }
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.pet) {
      const box = canvas.getBoundingClientRect();
      drag.lean = Math.max(-1, Math.min(1, ((e.clientX - box.left) / box.width) * 2 - 1));
      if (
        performance.now() - trail > 145 &&
        Math.abs(drag.lean) < 0.95 &&
        e.clientY >= box.top &&
        e.clientY <= box.bottom
      ) {
        particles('heart', true, { x: e.clientX, y: e.clientY });
        trail = performance.now();
      }
      return;
    }
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7 && !drag.moved) return;
    clearTimeout(holdTimer);
    if (!drag.moved) Som.efeito('spin');
    drag.moved = true;
    yaw = drag.ax + (e.clientX - drag.x) * 0.018;
    pitch = Math.max(-0.65, Math.min(0.65, drag.ay + (e.clientY - drag.y) * 0.012));
  }
  function release(e, tap) {
    if (!drag || drag.id !== e.pointerId) return;
    const last = drag;
    drag = null;
    clearTimeout(holdTimer);
    delete stage.dataset.petting;
    if (last.pet) {
      reacted = performance.now() - 850;
      moodTimer = setTimeout(() => react('idle'), 1650);
    } else if (tap && !last.moved) click();
  }
  function up(e) {
    release(e, true);
  }
  function cancel(e) {
    release(e, false);
  }
  canvas.addEventListener('lostpointercapture', cancel);
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', cancel);
  stage.onkeydown = (e) => {
    if (e.repeat) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      click();
    }
  };
  let semContexto = false,
    ultimoDesenho = -Infinity;
  function frame(now) {
    if (dead) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.08, (now - previous) / 1000);
    previous = now;
    if (!visible || document.hidden || semContexto) return;
    // Em repouso, limite a carga gráfica em monitores de alta frequência.
    if (!drag && spin <= 0 && now - ultimoDesenho < 1000 / 60 - 1) return;
    ultimoDesenho = now;
    const reduced = paused;
    const t = reduced ? 0 : (now - start) / 1000;
    if (spin > 0 && !drag) {
      let step = Math.min(spin, dt * 5.5);
      yaw += step;
      spin -= step;
    }

    const age = (now - reacted) / 1000,
      held = drag?.pet && mood === 'pet';
    const strength =
      reduced || mood === 'idle'
        ? 0
        : Math.min(1, age * 6) * Math.max(0, Math.min(1, (held ? 2 : 1.95 - age) * 2.2));
    const pet = mood === 'pet' ? strength : 0,
      play = mood === 'play' ? strength : 0,
      win = mood === 'happy' ? strength : 0;
    const curious = ['thinking', 'confused'].includes(mood) ? strength : 0;
    const wave = Math.sin(t * 3.6),
      side = drag?.lean ?? 0.38;
    group.rotation.y =
      yaw +
      (drag && !held ? 0 : 0.06 * Math.sin(t * 0.8)) +
      pet * side * 0.32 +
      play * 0.32 * wave +
      (mood === 'angry' ? strength * 0.21 * Math.sin(age * 13) : 0);
    group.rotation.x = pitch + pet * (0.11 + 0.06 * wave) + win * 0.12 * Math.sin(age * 9);
    group.rotation.z =
      0.012 * Math.sin(t * 1.6) -
      pet * (side * 0.26 + 0.07 * wave) +
      curious * 0.2 +
      play * 0.21 * wave;
    group.position.y =
      0.04 * Math.sin(t * 1.75) +
      win * 0.16 * Math.abs(Math.sin(age * 6)) +
      play * 0.13 * wave -
      pet * 0.055;
    tick(t, win + play, pet);
    const blink = reduced ? 0 : Math.pow(Math.max(0, Math.cos(t * 1.3 + 1)), 180);
    eyes.forEach((e, i) => {
      lids[i].visible = pet > 0.73;
      e.visible = !lids[i].visible;
      e.scale.y = (mood === 'angry' ? 0.83 : 1) * (1 - 0.91 * Math.max(blink, pet));
    });
    cheeks.forEach((c) => {
      c.material.opacity = 0.58 + 0.39 * pet + 0.21 * win;
      c.scale.copy(c.userData.base).multiplyScalar(1 + 0.32 * pet);
    });
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);
  function dispose() {
    dead = true;
    clearTimeout(holdTimer);
    drag = null;
    delete stage.dataset.petting;
    cancelAnimationFrame(raf);
    observer.disconnect();
    stage.onkeydown = null;
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material)
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    });
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    fallback.hidden = false;
  }
  // O Three.js restaura a cena no mesmo canvas. Preserve o modelo e os gestos.
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (dead) return;
    semContexto = true;
    canvas.style.visibility = 'hidden';
    fallback.hidden = false;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (dead) return;
    size();
    semContexto = false;
    canvas.style.visibility = '';
    fallback.hidden = true;
  });
  return {
    dispose,
    spin() {
      if (paused) return;
      spin += Math.PI * 2;
    },
    react(m) {
      mood = m;
      reacted = performance.now();
      face(m);
    },
    setVisible(v) {
      visible = v;
      if (v) size();
    },
  };
}
