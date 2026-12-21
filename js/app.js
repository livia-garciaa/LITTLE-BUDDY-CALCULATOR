// Interface, mascotes e áudio ambiente.
const byId = (id) => document.getElementById(id);
const paths = {
  logo: 'M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z',
  next: 'M3 12h17m-6-6 6 6-6 6',
  back: 'M21 12H4m6-6-6 6 6 6',
  sound: 'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  muted: 'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
  heart: 'M12 21C-9 7 6-1 12 7C18-1 33 7 12 21Z',
  spin: 'M4 11a8 8 0 1 1 1 6 M3 5v7h7',
  delete: 'M9 5H22V19H9L2 12Z M12 9l6 6m0-6-6 6',
  nubi: 'M12 9C5-3-2 10 7 12C-2 17 9 26 12 15C15 26 26 17 17 12C26 10 19-3 12 9ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  mizu: 'M3 10Q4 2 12 4Q20 2 21 10L15 19H9ZM12 19V4M10 19 6 6M14 19 18 6M9 21h6',
  mori: 'M3 21Q11 10 18 7 M6 18Q1 4 21 3Q20 22 6 18 M11 12V8M11 12h5',
  drackar:
    'M12 1v22M2.5 6.5l19 11m0-11-19 11M9 3l3 3 3-3M9 21l3-3 3 3 M3 10l4-1-1-4 M18 19l-1-4 4-1 M3 14l4 1-1 4M18 5l-1 4 4 1',
  bubbles:
    'M6 8a4 4 0 1 0 0-8a4 4 0 1 0 0 8M17 16a5 5 0 1 0 0-10a5 5 0 1 0 0 10M6 22a3 3 0 1 0 0-6a3 3 0 1 0 0 6',
};
function icon(name) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
document.querySelectorAll('[data-icon]').forEach((e) => (e.innerHTML = icon(e.dataset.icon)));
function frameArt(id) {
  const motifs = {
    nubi: '<path d="M7 63Q3 18 44 7Q30 24 20 33Q13 46 7 63" fill="#dca274" stroke="#ad7949" stroke-width="1.1"/><path d="M13 43Q34 40 33 26Q17 25 13 43M21 27Q8 27 8 13Q21 11 21 27M36 12Q41 4 53 5Q50 16 36 12" fill="url(#fl)" stroke="#63824a" stroke-width=".6"/><g transform="translate(21 22)"><path d="M-14 -2Q-22 -17 -7 -17Q0 -28 8 -17Q25 -19 22 -5Q32 8 16 12Q13 25 0 17Q-14 25 -18 10Q-30 3 -14 -2Z" fill="url(#fp)" stroke="#bb6b8c" stroke-width=".8"/><path d="M-10 1Q-13 -11 0 -11Q13 -14 15 0Q16 12 4 13Q-10 12 -10 1Z" fill="#eea8bd" stroke="#d884a2" stroke-width=".8"/><path d="M-5 4Q-9 -5 0 -6Q8 -6 8 1Q8 7 0 7Z" fill="#fbdadd" stroke="#c78891" stroke-width=".6"/><circle cx="1" cy="1" r="2.4" fill="#fdc97d"/></g><circle cx="45" cy="20" r="3" fill="#ffe0a4"/>',
    mizu: '<path d="M8 61Q11 33 17 12" fill="none" stroke="#e7ab94" stroke-width="2.2"/><path d="M10 53L1 38M13 39L28 22M15 29L7 17" fill="none" stroke="#e7ab94" stroke-width="2.1" stroke-linecap="round"/><g transform="translate(23 23) rotate(-22)"><path d="M0 22C-28 2 -24 -10 -14 -11Q-7 -28 0 -16Q13 -30 16 -9Q34 -5 0 22Z" fill="url(#shell)" stroke="#9aafb2" stroke-width=".85"/><path d="M0 21L-16 -7M0 21L-7 -14M0 21L2 -16M0 21L15 -8" fill="none" stroke="#fff4dd" stroke-width="1.2"/><circle cx="0" cy="15" r="5" fill="url(#pearl)" stroke="#b5cdd1" stroke-width=".8"/></g><circle cx="37" cy="12" r="3" fill="url(#pearl)"/><circle cx="44" cy="25" r="2" fill="url(#pearl)"/>',
    mori: '<path d="M6 64Q0 23 43 5M7 49Q21 41 36 35" fill="none" stroke="#87653f" stroke-width="3" stroke-linecap="round"/><path d="M13 43Q-2 38 3 24Q14 31 13 43M15 32Q17 13 32 16Q32 28 15 32M25 19Q21 3 37 0Q41 12 25 19M22 42Q34 24 49 32Q37 47 22 42" fill="url(#fl)" stroke="#577447" stroke-width=".8"/><path d="M12 47Q16 35 16 28M15 32l14-12M25 19l8-12M22 42l20-8" stroke="#d7dc91" fill="none" stroke-width=".8"/><path d="M4 64Q3 55 8 49L11 49L13 64Z" fill="#ffe4ac" stroke="#b8955c" stroke-width=".7"/><path d="M-1 50Q1 38 9 39Q17 40 20 50Q10 54 -1 50Z" fill="#bd723e" stroke="#82542d" stroke-width=".8"/><circle cx="8" cy="43" r="1.8" fill="#fbe3ae"/><circle cx="14" cy="47" r="1.5" fill="#fbe3ae"/>',
    drackar:
      '<path d="M6 66L3 33L13 4L24 23L22 52Z" fill="url(#ice)" stroke="#b7dfff" stroke-width="1.1"/><path d="M22 53L24 18L38 4L44 27L34 51Z" fill="url(#ice)" stroke="#ddf4ff" stroke-width="1.1"/><path d="M6 66L13 37L13 4M13 37L3 33M13 37L24 23M22 53L33 28L38 4M33 28l11-1" stroke="#f1faff" fill="none" stroke-width="1"/><path d="M6 66Q4 38 22 27Q33 19 48 21" stroke="#d9b573" stroke-width="1.5" fill="none"/><circle cx="13" cy="4" r="2" fill="#f5da8b"/>',
  };
  let svg =
    '<svg viewBox="-5 -4 60 75" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fl" x2="1" y2="1"><stop stop-color="#cfe4a5"/><stop offset="1" stop-color="#65854e"/></linearGradient><radialGradient id="fp"><stop stop-color="#ffedf3"/><stop offset=".66" stop-color="#f6b6cf"/><stop offset="1" stop-color="#cd789d"/></radialGradient><linearGradient id="shell" x2="1" y2="1"><stop stop-color="#fff4e3"/><stop offset=".5" stop-color="#bde3ee"/><stop offset="1" stop-color="#dcaed9"/></linearGradient><radialGradient id="pearl" cx=".3" cy=".25"><stop stop-color="#fff"/><stop offset=".6" stop-color="#d8f5fa"/><stop offset="1" stop-color="#9db8d1"/></radialGradient><linearGradient id="ice" x2="1" y2="1"><stop stop-color="#f3ffff"/><stop offset=".4" stop-color="#a9d7ff"/><stop offset="1" stop-color="#6390d5"/></linearGradient></defs>' +
    motifs[id] +
    '</svg>';
  return ['tl', 'tr', 'bl', 'br']
    .map(
      (c) =>
        '<span class="' +
        c +
        '">' +
        svg
          .replace(/id="(fl|fp|shell|pearl|ice)"/g, (_, a) => 'id="' + a + c + '"')
          .replace(/url\(#(fl|fp|shell|pearl|ice)\)/g, (_, a) => 'url(#' + a + c + ')') +
        '</span>',
    )
    .join('');
}
const worlds = [
  {
    id: 'nubi',
    name: 'Nubi',
    label: 'Fadas',
    species: 'Coelhinha das fadas',
    title: 'Universo das Fadas',
    msg: 'Vamos calcular entre as flores?',
    play: 'Encanto',
    effect: 'heart',
    pet: 'Adoro seus carinhos!',
    happy: 'Conseguimos! Que encanto de conta!',
    angry: 'Ops! Vamos tentar de novo.',
  },
  {
    id: 'mizu',
    name: 'Mizu',
    label: 'Mares',
    species: 'Arraia das marés',
    title: 'Universo dos Mares',
    msg: 'Que tal mergulhar nos números?',
    play: 'Bolhas',
    effect: 'bubbles',
    pet: 'Ah, que carinho gostoso!',
    happy: 'Essa conta foi uma marolinha!',
    angry: 'Opa, a correnteza me confundiu!',
  },
  {
    id: 'mori',
    name: 'Mori',
    label: 'Bosque Encantado',
    species: 'Cerva-árvore encantada',
    title: 'Bosque Encantado',
    msg: 'Que bom ter você no meu bosque!',
    play: 'Florescer',
    effect: 'mori',
    pet: 'Com carinho, até as flores crescem.',
    happy: 'Mais uma conta floresceu!',
    angry: 'Tudo bem, vamos tentar com calma.',
  },
  {
    id: 'drackar',
    name: 'Drackar',
    label: 'Gelo',
    species: 'Dragão de gelo',
    title: 'Universo de Gelo',
    msg: 'Está frio? Eu achei agradável.',
    play: 'Neve',
    effect: 'drackar',
    pet: 'Ora... não foi tão ruim assim.',
    happy: 'Fácil. Eu sabia que conseguiríamos.',
    angry: 'Essa conta congelou. Tente de novo.',
  },
];
let active = worlds[0],
  screen = 'home',
  model = null,
  paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
  moodTimer = 0;
Som.iniciar();
const telaPequena = matchMedia('(max-width: 640px)');
function ajustarFaixas() {
  if (telaPequena.matches) {
    document.body.style.setProperty('--faixas', 'url(' + asset('faixas.webp') + ')');
  } else {
    document.body.style.removeProperty('--faixas');
  }
}
ajustarFaixas();
telaPequena.addEventListener('change', ajustarFaixas);
const seasons = byId('seasons');
// A primeira paisagem já está no HTML e começa a carregar antes dos scripts.
const paisagens = [seasons.querySelector('img')];
let proximaPaisagem = 0;
for (const w of worlds.slice(1)) {
  const pane = document.createElement('div');
  const imagem = new Image();
  imagem.alt = '';
  imagem.decoding = 'async';
  imagem.fetchPriority = 'low';
  imagem.src = asset(w.name + '.webp');
  pane.append(imagem);
  seasons.append(pane);
  paisagens.push(imagem);
}
function preview(i) {
  proximaPaisagem = i;
  const imagem = paisagens[i];
  // Não troca para uma paisagem ainda indisponível em conexões lentas.
  if (i === 0 || (imagem.complete && imagem.naturalWidth)) {
    seasons.dataset.view = i;
  }
}
paisagens.forEach((imagem, i) => {
  imagem.addEventListener('load', () => {
    if (proximaPaisagem === i) preview(i);
  });
});
setInterval(() => {
  if (screen === 'home' && !document.hidden && !paused)
    preview((Number(seasons.dataset.view) + 1) % 4);
}, 5300);
for (const [i, w] of worlds.entries()) {
  const home = new Image();
  home.draggable = false;
  home.src = asset(w.id + '.png');
  home.alt = '';
  byId('buddies-home').append(home);
  const card = document.createElement('button');
  card.className = 'universe-card';
  card.dataset.worldChoice = w.id;
  card.style.setProperty(
    '--card-image',
    'url("' + new URL(asset(w.name + '.webp'), document.baseURI).href + '")',
  );
  card.innerHTML =
    '<img alt="" src="' +
    asset(w.id + '.png') +
    '"><h2>' +
    w.label +
    '</h2><p>' +
    w.name +
    ' · ' +
    w.species +
    '</p><span class="enter">Entrar ' +
    icon('next') +
    '</span>';
  card.addEventListener('click', () => enter(i));
  byId('universes').append(card);
  for (let e of ['pointerenter', 'focus']) card.addEventListener(e, () => preview(i));
}
function show(name) {
  if (name !== screen) Som.efeito('menu');
  byId('celebration').replaceChildren();
  clearTimeout(moodTimer);
  const voltando = screen === 'world';
  screen = name;
  document.body.dataset.screen = name;
  for (const id of ['home', 'selection', 'world']) byId('screen-' + id).hidden = id !== name;
  byId('back-button').hidden = name === 'home';
  byId('back-label').textContent = name === 'world' ? 'Universos' : 'Início';
  if (name !== 'world') {
    WorldScene.stop();
    if (model) {
      model.dispose();
      model = null;
    }
  }
  window.scrollTo(0, 0);
  Som.abrir(name === 'world' ? active.id : 'portal');
  if (name === 'selection') {
    const escolha = voltando
      ? byId('universes').querySelector('[data-world-choice="' + active.id + '"]')
      : byId('universes').querySelector('button');
    escolha?.focus({ preventScroll: true });
    if (voltando) escolha?.scrollIntoView({ block: 'nearest' });
  } else if (name === 'home') byId('start-button').focus({ preventScroll: true });
  else byId('back-button').focus({ preventScroll: true });
}
function enter(i) {
  active = worlds[i];
  document.body.dataset.world = active.id;
  document.body.style.setProperty('--scene', 'url("' + asset(active.name + '.webp') + '")');
  byId('screen-world').setAttribute('aria-label', active.title);
  byId('buddy-name').textContent = active.name;
  byId('species').textContent = active.species;
  byId('play-label').textContent = active.play;
  for (const id of ['buddy-crest', 'calc-crest']) byId(id).innerHTML = icon(active.id);
  byId('play-icon').innerHTML = icon(active.effect);
  byId('frame-detail').innerHTML = frameArt(active.id);
  clearTimeout(moodTimer);
  byId('buddy-message').textContent = active.msg;
  if (model) {
    model.dispose();
    model = null;
  }
  show('world');
  Calculator.reset(false);
  WorldScene.set(i);
  model = makeModel(active);
}
byId('start-button').onclick = () => show('selection');
byId('brand-home').onclick = () => show('home');
byId('back-button').onclick = () => show(screen === 'world' ? 'selection' : 'home');
const falas = {
  nubi: {
    pet: ['Faz carinho entre as orelhas?', 'Ai, que cosquinha!', 'Mais um pouquinho, vai…'],
    play: 'Vou espalhar pétalas pelo jardim!',
    happy: 'Acertei ou foi magia?',
    thinking: 'Só um instante, estou contando as pétalas.',
  },
  mizu: {
    pet: [
      'Bem aqui, entre as pintinhas!',
      'Dá até vontade de boiar…',
      'Outra vez? Faço bolhas pra você!',
    ],
    play: 'Quantas bolhas você consegue contar?',
    happy: 'Essa eu fiz num mergulho!',
    thinking: 'Deixa eu juntar as conchinhas…',
  },
  mori: {
    pet: [
      'Pode fazer carinho devagarinho?',
      'Até as minhas folhas arrepiaram!',
      'Que gostoso… vou cochilar.',
    ],
    play: 'Olha as folhinhas dançando!',
    happy: 'Mais uma pra nossa coleção!',
    thinking: 'Uma semente, duas sementes…',
  },
  drackar: {
    pet: [
      'Eu só deixo porque é você.',
      'Tá… atrás dos chifres também.',
      'Se contar que eu gostei, eu nego.',
    ],
    play: 'Só um pouquinho de neve. Prometo.',
    happy: 'Eu sabia. Você também, né?',
    thinking: 'Hmm… deixa comigo.',
  },
};
const contagem = {};
function react(mood, message) {
  const f = falas[active.id],
    key = active.id + mood,
    n = contagem[key] || 0;
  contagem[key] = n + 1;
  if (!message) {
    if (mood === 'pet') message = f.pet[n % f.pet.length];
    if (mood === 'play' || mood === 'thinking') message = f[mood];
    if (mood === 'happy' && n % 2) message = f.happy;
  }
  clearTimeout(moodTimer);
  byId('buddy-message').textContent =
    message ||
    {
      idle: active.msg,
      thinking: 'Deixe-me pensar um pouquinho...',
      happy: active.happy,
      angry: active.angry,
      confused: 'Falta um número nessa conta.',
      pet: active.pet,
      play: active.happy,
    }[mood] ||
    active.msg;
  model?.react(mood);
  if (['pet', 'play', 'happy', 'angry', 'confused'].includes(mood)) Som.efeito(mood);
  if (mood === 'happy' || mood === 'play' || mood === 'pet')
    particles(
      mood === 'pet' ? 'heart' : mood === 'play' && active.id === 'nubi' ? 'nubi' : active.effect,
      mood === 'pet',
    );
  if (mood !== 'idle' || message)
    moodTimer = setTimeout(() => {
      if (screen === 'world') {
        byId('buddy-message').textContent = active.msg;
        model?.react('idle');
      }
    }, 3100);
}
window.addEventListener('buddy:react', (e) => {
  if (screen === 'world') react(e.detail.mood, e.detail.message);
});
byId('pet-button').onclick = () => react('pet');
byId('spin-button').onclick = () => {
  Som.efeito('spin');
  model?.spin();
  react('idle', 'Quer me ver de todos os lados?');
};
byId('play-button').onclick = () => react('play');
show('home');
