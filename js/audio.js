// Um único reprodutor alterna entre o tema do portal e o ambiente de cada mundo.
// Os efeitos breves usam Web Audio e não interrompem a faixa de fundo.
const Som = (() => {
  const fundo = document.getElementById('ambient-audio');
  const botao = document.getElementById('sound');
  const rotulo = document.getElementById('sound-label');
  const chave = 'littlebuddy-ambiente';
  let ligado = true;
  let bloqueado = false;
  let faixa = 'portal';
  let pedido = 0;
  let contexto, saida;
  // Cada universo tem seu próprio ambiente; a fauna é uma camada independente.
  const arquivos = {
    portal: 'portal',
    nubi: 'nubi',
    mizu: 'mizu-recife',
    mori: 'mori',
    drackar: 'drackar',
  };

  // Somente os áudios desta revisão recebem uma URL nova no GitHub Pages.
  // Portal e Mares continuam com os mesmos arquivos e os mesmos volumes.
  function recursoSonoro(nome) {
    const endereco = asset(nome + '.mp3');
    if (
      nome === 'portal' ||
      nome === 'mizu' ||
      nome === 'mizu-recife' ||
      !/^https?:/.test(endereco)
    )
      return endereco;
    const url = new URL(endereco);
    const preservados = /^(mori|fauna-(esquilo|ourico|passarinho)-)/;
    url.searchParams.set('v', preservados.test(nome) ? 'fauna-real-final' : 'clareira-r4');
    return url.href;
  }

  try {
    ligado = localStorage.getItem(chave) !== 'off';
  } catch {}

  function atualizarBotao() {
    const ativo = ligado && !bloqueado;
    botao.setAttribute('aria-pressed', String(ativo));
    rotulo.textContent = ativo ? 'Som ligado' : ligado ? 'Ativar som' : 'Som desligado';
    botao.firstElementChild.innerHTML = icon(ativo ? 'sound' : 'muted');
  }

  function sincronizar() {
    const vez = ++pedido;
    const ouvir = ligado && !document.hidden;
    if (saida) saida.gain.value = ouvir ? 1 : 0;
    if (!ouvir || fundo.dataset.world !== faixa) fundo.pause();
    if (!ouvir) {
      pararFauna();
      return;
    }
    if (fundo.dataset.world !== faixa) {
      fundo.dataset.world = faixa;
      fundo.src = recursoSonoro(arquivos[faixa]);
      fundo.volume = faixa === 'portal' || faixa === 'mizu' ? 0.85 : 0.72;
    }
    fundo
      .play()
      .then(() => {
        if (vez !== pedido) return;
        bloqueado = false;
        atualizarBotao();
      })
      .catch(() => {
        // Alguns navegadores só liberam o áudio após um gesto.
        if (vez !== pedido) return;
        bloqueado = true;
        atualizarBotao();
      });
  }

  function preparar() {
    if (!ligado || document.hidden) return;
    const Motor = window.AudioContext || window.webkitAudioContext;
    if (!Motor) return;
    if (!contexto) {
      contexto = new Motor();
      saida = contexto.createGain();
      saida.connect(contexto.destination);
    }
    carregarFauna();
    if (contexto.state === 'suspended') contexto.resume().catch(() => {});
  }

  function iniciarPorGesto(evento) {
    if (botao.contains(evento.target) || !ligado) return;
    preparar();
    if (bloqueado || fundo.paused) sincronizar();
  }

  function efeito(acao) {
    if (!ligado || document.hidden) return;
    preparar();
    if (!contexto) return;
    // Cliques e movimentos sem notas musicais.
    if (acao === 'tecla' || acao === 'apagar') chamado(180, 95, 0.035, 0.025);
  }

  function chamado(a, b, dur, volume, atraso = 0, pan = 0) {
    const inicio = contexto.currentTime + atraso;
    const o = contexto.createOscillator(),
      g = contexto.createGain();
    o.frequency.setValueAtTime(a, inicio);
    o.frequency.exponentialRampToValueAtTime(b, inicio + dur);
    g.gain.setValueAtTime(0, inicio);
    g.gain.linearRampToValueAtTime(volume, inicio + dur * 0.22);
    g.gain.exponentialRampToValueAtTime(0.0001, inicio + dur);
    const stereo = contexto.createStereoPanner?.();
    if (stereo) {
      stereo.pan.value = pan;
      o.connect(g).connect(stereo).connect(saida);
    } else o.connect(g).connect(saida);
    o.start(inicio);
    o.stop(inicio + dur);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
      stereo?.disconnect();
    };
  }
  // Os efeitos curtos são carregados uma vez e reutilizados.
  // A fauna acompanha o relógio das animações, não o tempo da música.
  const efeitosFauna = {
    nubi: [
      'nectar-1',
      'nectar-2',
      'coelho-1',
      'coelho-2',
      'coelho-comendo',
      'cerva-1',
      'cerva-2',
      'ave-fadas-1',
      'ave-fadas-2',
    ],
    mori: [
      'esquilo-1',
      'esquilo-2',
      'esquilo-3',
      'esquilo-4',
      'ourico-1',
      'ourico-2',
      'passarinho-1',
      'passarinho-2',
    ],
    drackar: [
      'raposa-suave',
      'coruja',
      'coruja-2',
      'coruja-3',
      'bando-1',
      'bando-2',
      'bando-3',
      'bando-4',
    ],
  };
  const amostras = new Map(),
    carregamentos = new Map(),
    eventos = new Map();
  const tocando = new Set();

  function carregarFauna() {
    if (!ligado || !contexto || !efeitosFauna[faixa]) return;
    for (const nome of efeitosFauna[faixa]) {
      if (carregamentos.has(nome)) continue;
      const tarefa = fetch(recursoSonoro('fauna-' + nome))
        .then((r) => {
          if (!r.ok) throw new Error('Áudio indisponível: ' + nome);
          return r.arrayBuffer();
        })
        .then((dados) => contexto.decodeAudioData(dados))
        .then((buffer) => amostras.set(nome, buffer))
        .catch(() => carregamentos.delete(nome));
      carregamentos.set(nome, tarefa);
    }
  }

  function podeTocar() {
    return ligado && !document.hidden && contexto?.state === 'running';
  }

  function reproduzirFauna(nome, volume, pan, loop = false) {
    if (!podeTocar() || !amostras.has(nome)) return null;
    const fonte = contexto.createBufferSource();
    fonte.buffer = amostras.get(nome);
    fonte.loop = loop;
    const ganho = contexto.createGain();
    ganho.gain.value = volume;
    const stereo = contexto.createStereoPanner?.();
    if (stereo) {
      stereo.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      fonte.connect(ganho).connect(stereo).connect(saida);
    } else fonte.connect(ganho).connect(saida);
    const som = { fonte, ganho, stereo };
    tocando.add(som);
    fonte.onended = () => {
      tocando.delete(som);
      fonte.disconnect();
      ganho.disconnect();
      stereo?.disconnect();
    };
    fonte.start();
    return som;
  }

  function pararFauna() {
    for (const som of tocando) {
      try {
        som.fonte.stop();
      } catch {}
    }
    tocando.clear();
    eventos.clear();
  }

  // Um efeito por ciclo, na janela em que o gesto acontece.
  function evento(nome, t, periodo, inicio, fim, opcoes, volume, pan) {
    const ciclo = Math.floor(t / periodo);
    const momento = t - ciclo * periodo;
    if (momento < inicio || momento > fim || eventos.get(nome) === ciclo) return;
    if (reproduzirFauna(opcoes[ciclo % opcoes.length], volume, pan)) eventos.set(nome, ciclo);
  }

  // Cada estalo é um contato real dos dentes do esquilo. Só toca na
  // fase em que a noz está junto à boca, exatamente no pico de cada mordida.
  function mastigar(t, pan) {
    const { fase, pulso, desdePico } = estadoEsquilo(t);
    if (fase < 1.1 || fase > 3.55 || desdePico > 0.12 || eventos.get('esquilo') === pulso) return;
    const variante = (((pulso % 4) + 4) % 4) + 1;
    const volume = [0.48, 0.43, 0.46, 0.4][variante - 1];
    if (reproduzirFauna('esquilo-' + variante, volume, pan)) {
      eventos.set('esquilo', pulso);
    }
  }

  function fauna(mundo, t, visao) {
    if (mundo !== faixa || !podeTocar()) return;
    const lado = (x) =>
      Math.max(-0.75, Math.min(0.75, ((x * visao.scale + visao.left) / visao.width) * 2 - 1));
    if (mundo === 'nubi') {
      const p = FlorestaFadas.posicoes(t, innerWidth <= 640);
      const v = Floradas.voo(t);
      // A chegada é o instante em que o bico encosta na flor.
      evento('nectar', t, 4.7, 0.14, 0.67, ['nectar-1', 'nectar-2'], 0.48, lado(v.x));
      evento('coelho', t, 16, 5.1, 5.7, ['coelho-1', 'coelho-2'], 0.54, lado(p[0].x));
      evento('coelho-comendo', t, 11, 3.26, 3.8, ['coelho-comendo'], 0.5, lado(p[1].x));
      evento('cerva', t, 16, 8.1, 8.56, ['cerva-1', 'cerva-2'], 0.5, lado(p[2].x));
      evento('ave-fadas', t, 17, 10.31, 10.85, ['ave-fadas-1', 'ave-fadas-2'], 0.34, lado(p[3].x));
    } else if (mundo === 'mori') {
      mastigar(t, lado(183));
      evento('ourico', t, 18, 6, 7, ['ourico-1', 'ourico-2'], 0.43, lado(375));
      evento('passarinho', t, 13, 3, 4, ['passarinho-1', 'passarinho-2'], 0.48, lado(164));
    } else if (mundo === 'drackar') {
      const periodo = 9.6,
        ciclo = Math.floor(t / periodo);
      const compacto = innerWidth <= 640,
        r = compacto ? 0.66 : Math.min(1, innerWidth / 1170);
      const x = (compacto ? 147 : 212) + (ciclo % 2 ? 76 : -55) * r;
      evento('raposa', t, periodo, 2.64, 3.02, ['raposa-suave'], 0.42, lado(x));
      evento('coruja', t, 11, 1.2, 1.67, ['coruja', 'coruja-2', 'coruja-3'], 0.46, lado(89));
      for (const ave of visao.aves || []) {
        // Nunca reproduz o chamado de uma ave escondida pela interface.
        const instante = [6.54, 10.5, 13.2, 16.3][ave.j];
        const fase = ave.fase;
        if (fase < instante || fase > instante + 0.42) continue;
        const chave = 'bando-' + ave.j;
        if (eventos.get(chave) === ave.ciclo) continue;
        const nome = 'bando-' + (1 + ((ave.j + ave.ciclo + 4) % 4));
        if (reproduzirFauna(nome, 0.33, lado(ave.x))) eventos.set(chave, ave.ciclo);
      }
    }
  }

  function iniciar() {
    atualizarBotao();
    botao.addEventListener('click', () => {
      ligado = bloqueado || !ligado;
      bloqueado = false;
      try {
        localStorage.setItem(chave, ligado ? 'on' : 'off');
      } catch {}
      atualizarBotao();
      sincronizar();
      if (ligado) efeito('menu');
    });
    for (const tipo of ['click', 'keydown', 'pointerdown', 'touchend']) {
      document.addEventListener(tipo, iniciarPorGesto, { capture: true, passive: true });
    }
    document.addEventListener('visibilitychange', sincronizar);
  }

  function abrir(nome) {
    if (faixa !== nome) pararFauna();
    faixa = nome;
    carregarFauna();
    sincronizar();
  }
  return { iniciar, abrir, efeito, fauna };
})();
