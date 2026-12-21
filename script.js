// Copyright © 2026 Lívia Garcia — LIMEN Lab Criativo. Todos os direitos reservados.
// Little Buddy v2.7.1 — revisão técnica: teclado, fallback WebGL e layout responsivo.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const screens = {
    home: $('#screen-home'),
    selection: $('#screen-selection'),
    world: $('#screen-world')
};
const body = document.body;
const mascotStage = $('#mascot-stage');
const mascotFallback = $('#mascot-fallback');
const buddyMessage = $('#buddy-message');
const moodLabel = $('#mood-label');
const display = $('#display');
const expression = $('#expression');
const keypad = $('#keypad');
const celebrationLayer = $('#celebration-layer');
const interactionStatus = $('#interaction-status');
const settingsBackdrop = $('#settings-backdrop');
const paletteOptions = $('#palette-options');
const dimensions = {
    nubi: {
        name: 'Nubi', dimension: 'DIMENSÃO DAS FADAS', title: 'Bem-vinda ao mundo de Nubi',
        caption: 'feito de nuvens e curiosidade', footer: '♡ ✧ ♡', tip: 'Um pouquinho de magia em cada conta.',
        playLabel: 'Toque aqui e ganhe uma chuva de corações', playIcon: '♡',
        decorations: ['🦋', '✿', '✧', '🧚', '☁', '🌼', '✦', '♡', '🌙', '🪻', '✨', '🪷', '🦋', '✧', '🌸', '☁', '💫', '✿'],
        effect: ['♥', '♡', '✧', '♥', '✿'], effectColor: ['#e8a6d4', '#f4c6e8', '#b9a7ef', '#ffffff'],
        palettes: {
            original: { accent: '#a994e7', accent2: '#8db8e7', body: '#b9a8ef', light: '#d7ccfa', cheek: '#f0a9cf', eye: '#342d59' },
            quentes: { accent: '#e58f9f', accent2: '#efb66f', body: '#e9a9bd', light: '#f8d5df', cheek: '#d985a3', eye: '#563449' },
            frias: { accent: '#6f97d8', accent2: '#78c4d9', body: '#98bce8', light: '#d3e7fb', cheek: '#e8afc7', eye: '#34466e' },
            pastel: { accent: '#b6a1d8', accent2: '#a6d6c4', body: '#c6b6e9', light: '#e5ddf8', cheek: '#e9b6c7', eye: '#4d4668' }
        },
        copy: {
            idle: ['Que bom ter você por aqui!', 'Prontinho! Vamos espalhar um pouquinho de magia?'], curious: ['Opa! O que vamos calcular?', 'Estou todo curioso para ver essa conta!'],
            thinking: ['Deixa eu pensar com minhas estrelinhas...', 'Hmm... juntando os números!'], easy: ['Essa é fácil! Pode deixar comigo.', 'Uma continha tranquila para começar!'],
            big: ['Nossa, que cálculo grandão! Vamos nessa!', 'Uau! Essa conta veio cheia de números!'], huge: ['Esse número é quase do tamanho de uma galáxia!', 'Uau! Preciso de todas as minhas estrelinhas para essa!'],
            happy: ['ACERTAMOS! Uma chuva de estrelinhas!', 'Conseguimos! Você e eu somos uma ótima dupla!'], angry: ['Ops! Não dá para dividir por zero.', 'Essa conta fez minhas bochechas inflarem!'],
            confused: ['Hmm... escolha mais um número para mim.', 'Me perdi um pouquinho. Vamos tentar de novo?'], surprised: ['Uau! Essa eu não esperava!', 'Que resultado brilhante!'], sad: ['Esse resultado ficou grande demais para mim.', 'Opa... acho que precisamos tentar de outro jeitinho.']
        },
        labels: { idle: 'nas nuvens', curious: 'curioso', thinking: 'pensando...', easy: 'tranquilinho', big: 'concentrado', huge: 'impressionado', happy: 'feliz da vida!', angry: 'um pouquinho bravo', confused: 'confuso', surprised: 'surpreso!', sad: 'encabulado' }
    },
    mizu: {
        name: 'Mizu', dimension: 'DIMENSÃO DO OCEANO', title: 'Mergulhe no mundo de Mizu',
        caption: 'feito de marés e descobertas', footer: '〜 ○ 〜', tip: 'Respire fundo. O oceano tem tempo de sobra.',
        playLabel: 'Toque aqui e solte bolhas dançantes', playIcon: '○',
        decorations: ['🫧', '🐟', '🪼', '🐚', '〜', '✧', '🫧', '🪸', '🐠', '🪷', '🫧', '🪸', '🐚', '✨', '🐟', '◦', '🪼', '🫧'], effect: ['○', '◦', '🫧', '○', '✧'], effectColor: ['#8ce0df', '#b9f2ee', '#a9c9f3', '#ffffff'],
        palettes: {
            original: { accent: '#61c4c7', accent2: '#79aed9', body: '#69cbd0', light: '#a8eeeb', cheek: '#f4a9a4', eye: '#174b61' },
            quentes: { accent: '#e68e78', accent2: '#e8b65f', body: '#e7a08a', light: '#ffd6b9', cheek: '#ffb1a6', eye: '#5b3546' },
            frias: { accent: '#328eaf', accent2: '#719fe1', body: '#5aa9cc', light: '#a3d8ed', cheek: '#f2aeb6', eye: '#16465d' },
            pastel: { accent: '#89cfc8', accent2: '#b8addf', body: '#9ddbd2', light: '#d4f1ea', cheek: '#f4b8c2', eye: '#28545e' }
        },
        copy: {
            idle: ['Oii! Vamos mergulhar em algumas continhas?', 'Que bom que você chegou! A água está ótima!'], curious: ['Bolhas à vista! Qual é a próxima conta?', 'Estou nadando atrás dos números!'],
            thinking: ['Só um mergulhinho para pensar...', 'Deixa eu consultar as correntes matemáticas!'], easy: ['Essa é rasinha! Fácil como nadar!', 'Essa conta é uma marolinha!'],
            big: ['Uau, uma onda de números!', 'Essa conta veio em maré alta!'], huge: ['É um número gigantesco! Parece o fundo do oceano!', 'Preciso de um submarino para chegar ao fim dessa conta!'],
            happy: ['YAAAA! Acertamos! Splash de alegria!', 'Que resultado limpinho! Mais uma aventura!'], angry: ['Opa! Dividir por zero afunda qualquer conta.', 'Essa operação deu um caldo em mim!'],
            confused: ['Esqueci de um número... me ajuda?', 'A correnteza me confundiu. Vamos de novo?'], surprised: ['UAU! Que onda de resultado!', 'Essa foi mais funda do que eu esperava!'], sad: ['Hmm... esse resultado saiu da minha rota.', 'Vamos ajustar essa conta e tentar outra vez?']
        },
        labels: { idle: 'tranquilo como o mar', curious: 'explorando', thinking: 'mergulhando...', easy: 'marolinha', big: 'onda chegando', huge: 'nas profundezas', happy: 'radiante!', angry: 'emburrado', confused: 'desorientado', surprised: 'espantado!', sad: 'cabisbaixo' }
    },
    mori: {
        name: 'Mori', dimension: 'DIMENSÃO DO BOSQUE', title: 'Entre no bosque de Mori',
        caption: 'feito de folhas e tranquilidade', footer: '🍃 ✿ 🍃', tip: 'Até as menores sementes guardam grandes possibilidades.',
        playLabel: 'Toque aqui e faça flores crescerem', playIcon: '✿',
        decorations: ['🍄', '🍃', '🪲', '✿', '✨', '🌱', '🦋', '🌼', '🌿', '🍂', '🪵', '🌷', '🪻', '✨', '🍄', '🍃', '🦋', '🌱'], effect: ['✿', '🍃', '✧', '🌼', '❀'], effectColor: ['#a7ca8d', '#d9c98b', '#f1dba9', '#ffffff'],
        palettes: {
            original: { accent: '#8ebd82', accent2: '#d1b875', body: '#91bd7b', light: '#c3dda7', cheek: '#e5a5a0', eye: '#344b3a' },
            quentes: { accent: '#ca8759', accent2: '#d5ad62', body: '#c59a6d', light: '#ead0a0', cheek: '#e3a39a', eye: '#49392e' },
            frias: { accent: '#598b98', accent2: '#7e9ec0', body: '#7aa9a3', light: '#c1ddd4', cheek: '#d99fae', eye: '#294c50' },
            pastel: { accent: '#a6c995', accent2: '#d9b9a0', body: '#b9d4a7', light: '#e1edcf', cheek: '#e9b5ad', eye: '#3e5840' }
        },
        copy: {
            idle: ['Shhh... o bosque estava esperando por você.', 'Sinta o cheirinho de flores. Vamos calcular?'], curious: ['Que sementinha de ideia vamos plantar?', 'Estou prestando atenção em cada número!'],
            thinking: ['Vou consultar as árvores antigas...', 'Um instante. Preciso ouvir os vagalumes.'], easy: ['Essa é facinha, como colher uma flor!', 'Uma continha pequena floresce rapidinho!'],
            big: ['Nossa, quantos números! Vamos por partes.', 'Essa conta cresceu como uma árvore!'], huge: ['Esse número é uma floresta inteira!', 'Uau... acho que encontrei uma árvore de números gigantes!'],
            happy: ['Floresceu! Acertamos!', 'Que resultado bonito. Nosso bosque está em festa!'], angry: ['Ops... dividir por zero quebra até um galho.', 'Essa conta me deixou com as folhas arrepiadas!'],
            confused: ['Acho que pulei uma sementinha. Falta um número!', 'Me perdi entre as folhas. Vamos tentar de novo?'], surprised: ['Olha só o que floresceu dessa conta!', 'Uau! Uma surpresa brotando do nada!'], sad: ['Hmm... essa conta precisa de um cuidado extra.', 'Vamos podar esse errinho e tentar de novo?']
        },
        labels: { idle: 'em paz no bosque', curious: 'observando', thinking: 'consultando as árvores', easy: 'florescendo', big: 'concentrado', huge: 'impressionado', happy: 'floresceu!', angry: 'emburrado', confused: 'perdidinho', surprised: 'encantado!', sad: 'quietinho' }
    },
    drackar: {
        name: 'Drackar', dimension: 'DIMENSÃO SOMBRIA', title: 'Bem-vinda ao reino de Drackar',
        caption: 'feito de sombras e chamas azuis', footer: '☾ ◆ ☾', tip: 'Não tema a escuridão. Às vezes ela só quer fazer uma conta.',
        playLabel: 'Toque aqui e desperte uma chama azul', playIcon: '✦',
        decorations: ['☾', '◆', '🔥', '✦', '🦇', '◇', '✧', '♢', '🌘', '💎', '🕯️', '⚝', '🦇', '✦', '🗝️', '◆', '☄️', '◇'], effect: ['✦', '◆', '🔥', '◇', '✧'], effectColor: ['#80bce9', '#9ab0eb', '#92d8ef', '#b8a3ee'],
        palettes: {
            original: { accent: '#648ab9', accent2: '#8aa8d3', body: '#253752', light: '#526d93', cheek: '#567da4', eye: '#9ed5ee' },
            quentes: { accent: '#c27c64', accent2: '#e3a06c', body: '#372b39', light: '#79516b', cheek: '#995d71', eye: '#f0c0b5' },
            frias: { accent: '#4c9db9', accent2: '#729ed4', body: '#203b52', light: '#497e9e', cheek: '#557f9d', eye: '#a6e2f3' },
            pastel: { accent: '#9a84bd', accent2: '#b6a4d4', body: '#302b49', light: '#695e8d', cheek: '#77628e', eye: '#d4c7f1' }
        },
        copy: {
            idle: ['Hmph. Não é como se eu estivesse esperando por você.', 'Chegou. Tente não se impressionar com minhas chamas.'], curious: ['Que número é esse? Mostre logo.', 'Estou ouvindo. Não me faça esperar.'],
            thinking: ['Silêncio. Estou calculando.', 'Deixe a mente trabalhar. Dragões também fazem contas.'], easy: ['Tsc. Essa é fácil demais.', 'Nem precisei usar minhas chamas para essa.'],
            big: ['Hmm. Agora ficou um pouco interessante.', 'Uma conta respeitável. Finalmente.'], huge: ['Esse número é colossal. Quase digno de um dragão.', 'Pelos antigos cristais... que número absurdo.'],
            happy: ['Hmph. Acertamos. Mas eu já sabia.', 'Nada mal. Você está aprendendo a acompanhar meu raciocínio.'], angry: ['Divisão por zero? Até minhas chamas têm limites.', 'GRR. Essa operação não faz sentido!'],
            confused: ['Falta um número. Não me faça adivinhar.', 'Hmph... essa conta está incompleta.'], surprised: ['O quê?! Não esperava por esse resultado.', 'Ora, ora... isso foi melhor do que parecia.'], sad: ['Essa conta saiu do controle. Que inconveniente.', 'Não gostei desse resultado. Vamos tentar de novo.']
        },
        labels: { idle: 'à espreita', curious: 'observando', thinking: 'concentrado', easy: 'sem esforço', big: 'interessado', huge: 'impressionado', happy: 'satisfeito', angry: 'furioso', confused: 'impaciente', surprised: 'surpreso', sad: 'contrariado' }
    }
};
const operatorSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const paletteMemory = { nubi: 'original', mizu: 'original', mori: 'original', drackar: 'original' };
let activeWorld = 'nubi';
let activeMood = 'idle';
let moodTimer = null;
let celebrationTimer = null;
let threeModule = null;
let threeSceneController = null;
let mascotRequestId = 0;
// Trilhas originais do Little Buddy, sintetizadas localmente com Web Audio API.
// O portal mantém seu tema original. A seleção de dimensões fica em silêncio.
// Cada mundo usa ritmo, andamento, timbres e arranjo próprios — não é apenas
// a mesma melodia transposta para outras tonalidades.
const audioState = { musicMuted: false, effectsMuted: false, currentScene: null };
let audioContext = null;
let audioMaster = null;
let musicBus = null;
let effectsBus = null;
let musicTimer = null;
let musicStep = 0;
// Tema de entrada preservado da versão 2.5.
const introScore = {
    interval: 238, wave: 'triangle', leadVolume: .082, padVolume: .018, bassVolume: .052, filter: 4300,
    melody: [523.25, 659.25, 783.99, null, 659.25, 783.99, 880, null, 783.99, 880, 1046.5, null, 880, 783.99, 659.25, null, 587.33, 698.46, 880, null, 784, 698.46, 587.33, null, 659.25, 783.99, 987.77, 1046.5, 987.77, 783.99, 659.25, null],
    chords: [[261.63, 329.63, 392], [349.23, 440, 523.25], [392, 493.88, 587.33], [261.63, 329.63, 392]],
    bass: [130.81, 174.61, 196, 130.81]
};
// Nubi: valsa encantada em 3/4, com arpejos de sinos e pequenas cintilações.
const worldMusicScores = {
    nubi: {
        interval: 176, steps: 24, melodyWave: 'sine', melodyVolume: .071, melodyDuration: .13, filter: 5200,
        melody: [783.99, null, 987.77, 1174.66, null, 987.77, 880, null, 783.99, 659.25, null, 783.99, 987.77, null, 1174.66, 1318.51, null, 1174.66, 1046.5, null, 987.77, 880, 783.99, null],
        bass: [{ step: 0, note: 130.81 }, { step: 6, note: 174.61 }, { step: 12, note: 196 }, { step: 18, note: 164.81 }],
        arpeggios: [
            { step: 0, notes: [523.25, 659.25, 783.99] }, { step: 6, notes: [523.25, 698.46, 880] },
            { step: 12, notes: [587.33, 739.99, 880] }, { step: 18, notes: [493.88, 659.25, 783.99] }
        ],
        sparkles: [{ step: 5, note: 1567.98 }, { step: 11, note: 1760 }, { step: 17, note: 1567.98 }, { step: 23, note: 1975.53 }]
    },
    // Mizu: balanço aquático em 6/8, com notas arredondadas e glissandos de bolhas.
    mizu: {
        interval: 148, steps: 24, melodyWave: 'sine', melodyVolume: .066, melodyDuration: .17, filter: 3900,
        melody: [523.25, 659.25, null, 783.99, 659.25, null, 587.33, 698.46, 880, null, 783.99, 698.46, 523.25, null, 659.25, 783.99, 987.77, null, 880, 783.99, 659.25, null, 587.33, 659.25],
        bass: [{ step: 0, note: 98 }, { step: 6, note: 73.42 }, { step: 12, note: 82.41 }, { step: 18, note: 87.31 }],
        bubbles: [
            { step: 2, from: 440, to: 880 }, { step: 5, from: 523.25, to: 1046.5 }, { step: 8, from: 493.88, to: 987.77 },
            { step: 11, from: 587.33, to: 1174.66 }, { step: 14, from: 523.25, to: 1046.5 }, { step: 17, from: 659.25, to: 1318.51 },
            { step: 20, from: 587.33, to: 1174.66 }, { step: 23, from: 523.25, to: 1046.5 }
        ],
        plops: [{ step: 0, note: 392 }, { step: 9, note: 349.23 }, { step: 12, note: 440 }, { step: 21, note: 392 }]
    },
    // Mori: folk saltitante em 4/4, com cordas dedilhadas e batidas de madeira macia.
    mori: {
        interval: 208, steps: 16, melodyWave: 'triangle', melodyVolume: .062, melodyDuration: .18, filter: 3000,
        melody: [392, null, 523.25, 587.33, null, 523.25, 659.25, null, 587.33, 523.25, 392, null, 440, 523.25, 587.33, null],
        bass: [{ step: 0, note: 98 }, { step: 4, note: 130.81 }, { step: 8, note: 110 }, { step: 12, note: 87.31 }],
        strums: [
            { step: 0, notes: [196, 246.94, 293.66] }, { step: 4, notes: [220, 261.63, 329.63] },
            { step: 8, notes: [196, 246.94, 293.66] }, { step: 12, notes: [174.61, 220, 261.63] }
        ],
        wood: [{ step: 2, note: 293.66 }, { step: 6, note: 329.63 }, { step: 10, note: 293.66 }, { step: 14, note: 349.23 }],
        birds: [{ step: 7, note: 1174.66 }, { step: 15, note: 987.77 }]
    },
    // Drackar: fantasia sombria em meio-tempo, com pedal grave, pulsos e sinos distantes.
    drackar: {
        interval: 286, steps: 16, melodyWave: 'triangle', melodyVolume: .057, melodyDuration: .24, filter: 2250,
        melody: [293.66, null, null, 349.23, 392, null, 349.23, null, 261.63, null, 293.66, 349.23, null, 392, 349.23, null],
        bass: [{ step: 0, note: 73.42 }, { step: 8, note: 65.41 }],
        drones: [{ step: 0, notes: [146.83, 174.61, 220] }, { step: 8, notes: [130.81, 155.56, 196] }],
        pulses: [{ step: 0, note: 55 }, { step: 4, note: 65.41 }, { step: 8, note: 49 }, { step: 12, note: 58.27 }],
        embers: [{ step: 6, note: 783.99 }, { step: 14, note: 698.46 }]
    }
};
function ensureAudio() {
    if (audioContext) {
        if (audioContext.state === 'suspended')
            audioContext.resume().catch(() => { });
        return true;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass)
        return false;
    try {
        audioContext = new AudioContextClass();
        audioMaster = audioContext.createGain();
        audioMaster.gain.value = .72;
        audioMaster.connect(audioContext.destination);
        musicBus = audioContext.createGain();
        musicBus.gain.value = 0;
        musicBus.connect(audioMaster);
        effectsBus = audioContext.createGain();
        effectsBus.gain.value = .7;
        effectsBus.connect(audioMaster);
        audioContext.resume().catch(() => { });
        return true;
    }
    catch (error) {
        console.warn('Áudio indisponível neste navegador:', error);
        return false;
    }
}
function synthTone(frequency, duration = .22, options = {}) {
    if (!ensureAudio())
        return;
    const { wave = 'sine', volume = .06, bus = effectsBus, attack = .012, release = .12, detune = 0, filter = 4200, glideTo = null } = options;
    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    const lowpass = audioContext.createBiquadFilter();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(Math.max(30, frequency), now);
    if (glideTo)
        oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, glideTo), now + Math.max(.035, duration * .82));
    oscillator.detune.setValueAtTime(detune, now);
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(filter, now);
    envelope.gain.setValueAtTime(.0001, now);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), now + attack);
    envelope.gain.exponentialRampToValueAtTime(.0001, now + Math.max(attack + .025, duration + release));
    oscillator.connect(lowpass);
    lowpass.connect(envelope);
    envelope.connect(bus);
    oscillator.start(now);
    oscillator.stop(now + duration + release + .03);
    oscillator.onended = () => { oscillator.disconnect(); lowpass.disconnect(); envelope.disconnect(); };
}
function stopMusic() {
    if (musicTimer)
        clearInterval(musicTimer);
    musicTimer = null;
    audioState.currentScene = null;
    if (musicBus && audioContext) {
        musicBus.gain.cancelScheduledValues(audioContext.currentTime);
        musicBus.gain.setTargetAtTime(.0001, audioContext.currentTime, .16);
    }
}
function playIntroStep(score, step) {
    const bar = Math.floor(step / 8);
    const note = score.melody[step];
    if (note) {
        synthTone(note, .12, { wave: score.wave, volume: score.leadVolume, bus: musicBus, attack: .008, release: .17, filter: score.filter });
        if (step % 8 === 2 || step % 8 === 6) {
            synthTone(note * 2, .07, { wave: 'sine', volume: .018, bus: musicBus, attack: .004, release: .11, filter: 5200 });
        }
    }
    if (step % 8 === 0) {
        score.chords[bar].forEach((frequency, index) => {
            synthTone(frequency, .62, { wave: 'sine', volume: score.padVolume / (index === 0 ? 1 : 1.25), bus: musicBus, attack: .07, release: .42, filter: 1800 });
        });
        synthTone(score.bass[bar], .22, { wave: 'triangle', volume: score.bassVolume, bus: musicBus, attack: .012, release: .2, filter: 850 });
        synthTone(104, .055, { wave: 'sine', volume: .018, bus: musicBus, attack: .003, release: .09, filter: 500 });
    }
    else if (step % 8 === 4) {
        synthTone(score.bass[bar] * 1.5, .11, { wave: 'sine', volume: score.bassVolume * .42, bus: musicBus, attack: .008, release: .12, filter: 1200 });
    }
    if (step % 4 === 2 || step % 4 === 3) {
        synthTone(1760, .035, { wave: 'sine', volume: .012, bus: musicBus, attack: .003, release: .055, filter: 5000 });
    }
}
function playScoreNote(frequency, duration, wave, volume, filter, extra = {}) {
    synthTone(frequency, duration, { wave, volume, bus: musicBus, attack: extra.attack ?? .008, release: extra.release ?? .13, filter, glideTo: extra.glideTo ?? null, detune: extra.detune ?? 0 });
}
function playDimensionStep(worldId, score, step) {
    const lead = score.melody[step];
    if (lead)
        playScoreNote(lead, score.melodyDuration, score.melodyWave, score.melodyVolume, score.filter, { release: .15 });
    for (const event of score.bass || []) {
        if (event.step === step)
            playScoreNote(event.note, .25, worldId === 'drackar' ? 'triangle' : 'sine', worldId === 'drackar' ? .047 : .043, worldId === 'drackar' ? 850 : 1250, { release: .2 });
    }
    // Nubi's harp-like arpeggios: notes are staggered instead of stacked as a chord.
    for (const event of score.arpeggios || []) {
        if (event.step === step)
            event.notes.forEach((note, index) => window.setTimeout(() => {
                if (audioState.currentScene === worldId && !audioState.musicMuted)
                    playScoreNote(note, .22, 'sine', .034, 5400, { release: .18, detune: index === 1 ? 4 : 0 });
            }, index * 48));
    }
    for (const event of score.sparkles || []) {
        if (event.step === step)
            playScoreNote(event.note, .12, 'sine', .021, 5600, { release: .15, detune: 5 });
    }
    // Mizu's bubbles rise in pitch, creating a watery glissando rather than a bell melody.
    for (const event of score.bubbles || []) {
        if (event.step === step)
            playScoreNote(event.from, .19, 'sine', .038, 3900, { glideTo: event.to, release: .16 });
    }
    for (const event of score.plops || []) {
        if (event.step === step)
            playScoreNote(event.note, .11, 'sine', .035, 1700, { release: .12, detune: -7 });
    }
    // Mori's soft strums and wooden taps give the track a folk/acoustic pulse.
    for (const event of score.strums || []) {
        if (event.step === step)
            event.notes.forEach((note, index) => window.setTimeout(() => {
                if (audioState.currentScene === worldId && !audioState.musicMuted)
                    playScoreNote(note, .29, 'triangle', .027, 2600, { release: .22, detune: index === 2 ? 3 : 0 });
            }, index * 54));
    }
    for (const event of score.wood || []) {
        if (event.step === step)
            playScoreNote(event.note, .055, 'triangle', .025, 950, { attack: .003, release: .07 });
    }
    for (const event of score.birds || []) {
        if (event.step === step)
            playScoreNote(event.note, .12, 'sine', .018, 4700, { glideTo: event.note * .92, release: .13 });
    }
    // Drackar's sustained minor chords and low pulses create a slower dark-fantasy bed.
    for (const event of score.drones || []) {
        if (event.step === step)
            event.notes.forEach((note, index) => playScoreNote(note, .95, 'triangle', index === 0 ? .025 : .018, 1450, { attack: .11, release: .65, detune: index === 2 ? -4 : 0 }));
    }
    for (const event of score.pulses || []) {
        if (event.step === step)
            playScoreNote(event.note, .19, 'sawtooth', .025, 620, { attack: .015, release: .22 });
    }
    for (const event of score.embers || []) {
        if (event.step === step)
            playScoreNote(event.note, .2, 'sine', .024, 3100, { glideTo: event.note * .72, release: .23 });
    }
}
function startMusicScene(sceneId) {
    if (!sceneId || audioState.musicMuted || !ensureAudio())
        return;
    const isIntro = sceneId === 'intro';
    const score = isIntro ? introScore : worldMusicScores[sceneId];
    if (!score)
        return;
    if (audioState.currentScene === sceneId && musicTimer)
        return;
    if (musicTimer)
        clearInterval(musicTimer);
    musicTimer = null;
    audioState.currentScene = sceneId;
    musicStep = 0;
    const now = audioContext.currentTime;
    musicBus.gain.cancelScheduledValues(now);
    musicBus.gain.setValueAtTime(Math.max(.0001, musicBus.gain.value), now);
    musicBus.gain.setTargetAtTime(.78, now, .28);
    const playStep = () => {
        if (!audioContext || audioContext.state !== 'running' || audioState.musicMuted || audioState.currentScene !== sceneId)
            return;
        const length = isIntro ? 32 : score.steps;
        const step = musicStep % length;
        if (isIntro)
            playIntroStep(score, step);
        else
            playDimensionStep(sceneId, score, step);
        musicStep += 1;
    };
    playStep();
    musicTimer = window.setInterval(playStep, score.interval);
}
function musicSceneForScreen(screenName = body.dataset.screen) {
    if (screenName === 'home')
        return 'intro';
    if (screenName === 'world')
        return activeWorld;
    return null; // A seleção de dimensões fica sem trilha sonora.
}
function syncMusicForScreen(screenName = body.dataset.screen) {
    if (audioState.musicMuted) {
        stopMusic();
        return;
    }
    const sceneId = musicSceneForScreen(screenName);
    if (!sceneId) {
        stopMusic();
        return;
    }
    startMusicScene(sceneId);
}
function updateMusicButton() {
    const button = $('#music-toggle');
    const label = $('#music-toggle-label');
    if (!button || !label)
        return;
    button.setAttribute('aria-pressed', String(!audioState.musicMuted));
    button.setAttribute('aria-label', audioState.musicMuted ? 'Ativar música' : 'Silenciar música');
    button.title = audioState.musicMuted ? 'Ativar música' : 'Silenciar música';
    label.textContent = audioState.musicMuted ? 'Som desligado' : 'Som ligado';
    $('.music-toggle-icon', button).textContent = audioState.musicMuted ? '♫̸' : '♫';
}
function playEffect(name) {
    if (audioState.effectsMuted || !ensureAudio())
        return;
    const sets = {
        key: [[880, .07, 'sine', .052], [1320, .075, 'sine', .018]],
        operator: [[587.33, .075, 'triangle', .045], [783.99, .1, 'sine', .04], [987.77, .08, 'sine', .022]],
        utility: [[698.46, .08, 'sine', .045], [880, .1, 'triangle', .025]],
        delete: [[880, .065, 'sine', .04], [659.25, .085, 'triangle', .04], [523.25, .1, 'sine', .026]],
        clear: [[783.99, .08, 'sine', .04], [659.25, .09, 'sine', .04], [523.25, .15, 'triangle', .035]],
        success: [[659.25, .12, 'sine', .055], [783.99, .13, 'sine', .052], [987.77, .16, 'triangle', .05], [1174.66, .19, 'sine', .046], [1567.98, .28, 'sine', .032]],
        error: [[493.88, .09, 'triangle', .045], [440, .1, 'triangle', .04], [493.88, .14, 'sine', .035]],
        pet: [[880, .1, 'sine', .05], [1174.66, .13, 'sine', .046], [1567.98, .2, 'triangle', .034]],
        tap: [[987.77, .07, 'sine', .04], [1318.51, .12, 'sine', .032]],
        spin: [[523.25, .075, 'triangle', .04], [698.46, .085, 'sine', .046], [880, .11, 'sine', .05], [1174.66, .18, 'sine', .034]],
        interaction: [[698.46, .1, 'sine', .04], [880, .12, 'triangle', .035], [1174.66, .16, 'sine', .03]]
    };
    const notes = sets[name] || sets.interaction;
    notes.forEach(([frequency, duration, wave, volume], index) => {
        window.setTimeout(() => synthTone(frequency, duration, { wave, volume, bus: effectsBus, attack: .006, release: .085, filter: 4700 }), index * 58);
    });
}
function playWorldEffect(action = 'interaction') {
    if (audioState.effectsMuted || !ensureAudio())
        return;
    const motifs = {
        nubi: { pet: [[987.77, .1, 'sine', .052], [1318.51, .13, 'sine', .048], [1567.98, .2, 'triangle', .038]], tap: [[1174.66, .08, 'sine', .045], [1567.98, .13, 'sine', .035]], spin: [[659.25, .08, 'sine', .04], [880, .09, 'sine', .048], [1174.66, .11, 'sine', .05], [1567.98, .2, 'sine', .038]], interaction: [[783.99, .1, 'sine', .045], [1174.66, .16, 'sine', .04]] },
        mizu: { pet: [[659.25, .12, 'sine', .045], [880, .14, 'sine', .04], [1174.66, .2, 'sine', .034]], tap: [[880, .08, 'sine', .04], [1174.66, .1, 'triangle', .034]], spin: [[523.25, .1, 'sine', .04], [783.99, .12, 'sine', .044], [987.77, .16, 'sine', .038]], interaction: [[659.25, .1, 'sine', .04], [880, .14, 'sine', .036]] },
        mori: { pet: [[587.33, .13, 'triangle', .046], [783.99, .15, 'sine', .04], [987.77, .19, 'sine', .032]], tap: [[659.25, .09, 'sine', .04], [880, .12, 'triangle', .034]], spin: [[440, .1, 'triangle', .038], [587.33, .12, 'sine', .042], [783.99, .17, 'sine', .034]], interaction: [[587.33, .12, 'triangle', .04], [783.99, .16, 'sine', .035]] },
        drackar: { pet: [[392, .12, 'triangle', .044], [523.25, .14, 'sine', .038], [659.25, .18, 'triangle', .032]], tap: [[311.13, .1, 'triangle', .044], [392, .14, 'sine', .034]], spin: [[261.63, .1, 'triangle', .04], [349.23, .12, 'triangle', .042], [466.16, .16, 'sine', .036]], interaction: [[349.23, .12, 'triangle', .04], [466.16, .16, 'sine', .034]] }
    };
    const set = motifs[activeWorld] || motifs.nubi;
    const notes = set[action] || set.interaction;
    notes.forEach(([frequency, duration, wave, volume], index) => {
        window.setTimeout(() => synthTone(frequency, duration, { wave, volume, bus: effectsBus, attack: .008, release: .12, filter: worldAudioFilter(activeWorld) }), index * 68);
    });
}
function worldAudioFilter(worldId) { return worldId === 'drackar' ? 2100 : worldId === 'mizu' ? 3300 : 4300; }
$('#music-toggle').addEventListener('click', () => {
    audioState.musicMuted = !audioState.musicMuted;
    if (audioState.musicMuted)
        stopMusic();
    else
        syncMusicForScreen();
    updateMusicButton();
});
updateMusicButton();
// Desbloqueia o áudio na primeira interação permitida pelo navegador.
let audioUnlocked = false;
function unlockAudioOnGesture() {
    if (audioUnlocked)
        return;
    audioUnlocked = true;
    if (ensureAudio() && !audioState.musicMuted)
        syncMusicForScreen();
}
document.addEventListener('pointerdown', unlockAudioOnGesture, { once: true, capture: true });
document.addEventListener('keydown', unlockAudioOnGesture, { once: true, capture: true });
// Navegação entre as três telas principais.
function showScreen(screenName) {
    body.dataset.screen = screenName;
    // A interface de entrada e a seleção têm identidade própria: não herdam a paleta do último mundo.
    if (screenName === 'world') {
        body.dataset.world = activeWorld;
        body.dataset.palette = paletteMemory[activeWorld] || 'original';
    }
    else {
        body.dataset.world = 'interface';
        body.dataset.palette = 'original';
    }
    Object.entries(screens).forEach(([name, element]) => {
        const active = name === screenName;
        element.hidden = !active;
        element.classList.toggle('is-visible', active);
    });
    if (screenName !== 'world')
        stopMascotScene();
    syncMusicForScreen(screenName);
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
$('#brand-home').addEventListener('click', (event) => {
    event.preventDefault();
    showScreen('home');
});
$('#start-button').addEventListener('click', () => showScreen('selection'));
$('#back-home').addEventListener('click', () => showScreen('home'));
$('#back-selection').addEventListener('click', () => {
    closeSettings();
    showScreen('selection');
});
$$('[data-world-choice]').forEach((card) => {
    card.addEventListener('click', () => enterWorld(card.dataset.worldChoice));
});
function enterWorld(worldId) {
    if (!dimensions[worldId])
        return;
    activeWorld = worldId;
    closeSettings();
    const info = dimensions[worldId];
    $('#world-kicker').textContent = info.dimension;
    $('#world-title').innerHTML = `${info.title} <span>${worldId === 'drackar' ? '◆' : worldId === 'mizu' ? '〜' : worldId === 'mori' ? '❀' : '✧'}</span>`;
    $('#buddy-name').innerHTML = `${info.name} <span class="name-sparkle">${worldId === 'drackar' ? '◆' : worldId === 'mizu' ? '〜' : worldId === 'mori' ? '❀' : '✧'}</span>`;
    $('#buddy-world-caption').textContent = info.caption;
    $('#buddy-footer-symbol').textContent = info.footer;
    $('#world-tip').textContent = info.tip;
    $('#play-button-label').textContent = info.playLabel;
    $('.play-button-icon').textContent = info.playIcon;
    body.dataset.world = worldId;
    body.dataset.palette = paletteMemory[worldId];
    renderPaletteSelection();
    renderWorldAmbience(worldId);
    resetCalculator();
    showScreen('world');
    setBuddyMood('idle', chooseCopy('idle'));
    startMascotScene();
    updateMusicButton();
}
function renderWorldAmbience(worldId) {
    const container = $('#world-ambience');
    container.replaceChildren();
    const items = dimensions[worldId].decorations;
    const positions = [
        [2, 9], [10, 28], [97, 12], [91, 31], [3, 54], [98, 59], [18, 5], [79, 5], [25, 94],
        [73, 94], [1, 82], [99, 83], [43, 2], [57, 97], [7, 42], [94, 44], [33, 89], [84, 76]
    ];
    items.forEach((symbol, index) => {
        const item = document.createElement('span');
        const [left, top] = positions[index % positions.length];
        item.className = `ambient-creature ambient-creature-${index % 4}`;
        item.textContent = symbol;
        item.style.left = `${left}%`;
        item.style.top = `${top}%`;
        item.style.setProperty('--size', `${17 + (index % 5) * 5}px`);
        item.style.setProperty('--duration', `${6.2 + (index % 5) * 1.55}s`);
        item.style.setProperty('--delay', `${-index * .63}s`);
        item.style.setProperty('--drift', `${(index % 2 ? -1 : 1) * (8 + index * .75)}px`);
        container.appendChild(item);
    });
    renderCardDecorations('#buddy-decoration-layer', items.slice(0, 8), 'buddy');
    renderCardDecorations('#calculator-decoration-layer', items.slice(8, 16), 'calculator');
}
function renderCardDecorations(selector, symbols, area) {
    const container = $(selector);
    if (!container)
        return;
    container.replaceChildren();
    const spots = area === 'buddy'
        ? [[7, 17], [89, 25], [6, 67], [91, 76], [23, 91], [76, 9], [50, 84], [96, 49]]
        : [[8, 15], [91, 20], [5, 74], [92, 78], [76, 9], [22, 92], [96, 48], [50, 4]];
    symbols.forEach((symbol, index) => {
        const item = document.createElement('span');
        const [left, top] = spots[index % spots.length];
        item.className = `card-deco card-deco-${index % 4}`;
        item.textContent = symbol;
        item.style.left = `${left}%`;
        item.style.top = `${top}%`;
        item.style.setProperty('--deco-size', `${18 + (index % 3) * 6}px`);
        item.style.setProperty('--deco-delay', `${-index * .8}s`);
        item.style.setProperty('--deco-duration', `${7 + (index % 4) * 1.25}s`);
        container.appendChild(item);
    });
}
// Mensagens variam de acordo com a criatura e com a dimensão da conta.
function chooseCopy(mood) {
    const lines = dimensions[activeWorld].copy[mood] || dimensions[activeWorld].copy.idle;
    return lines[Math.floor(Math.random() * lines.length)];
}
function setBuddyMood(mood, customMessage = null, resetAfter = 0) {
    const info = dimensions[activeWorld];
    activeMood = mood;
    moodLabel.textContent = info.labels[mood] || info.labels.idle;
    buddyMessage.textContent = customMessage || chooseCopy(mood);
    mascotStage.dataset.mood = mood;
    window.dispatchEvent(new CustomEvent('limen:mascot-mood', { detail: { mood } }));
    if (moodTimer)
        clearTimeout(moodTimer);
    if (resetAfter > 0)
        moodTimer = setTimeout(() => setBuddyMood('idle'), resetAfter);
}
// Motor da calculadora — visor contínuo e edição do número atual.
let displayValue = '0';
let firstOperand = null;
let pendingOperator = null;
let waitingForOperand = false;
let lastOperator = null;
let lastOperand = null;
let hasError = false;
let expressionText = '';
function formatNumber(value) {
    if (!Number.isFinite(value))
        return 'Erro';
    if (Object.is(value, -0))
        return '0';
    return String(Number.parseFloat(value.toPrecision(12)));
}
function localNumber(value) {
    const number = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(number))
        return String(value);
    return new Intl.NumberFormat('pt-BR', {
        maximumSignificantDigits: 12,
        maximumFractionDigits: 10,
        useGrouping: true
    }).format(number);
}
function displayNumber(value) {
    if (value === 'Erro')
        return 'Erro';
    if (value.endsWith('.'))
        return `${localNumber(value.slice(0, -1))},`;
    return localNumber(value);
}
function getLiveExpression() {
    if (pendingOperator !== null && firstOperand !== null) {
        const left = localNumber(firstOperand);
        const operator = operatorSymbols[pendingOperator];
        return waitingForOperand ? `${left} ${operator}` : `${left} ${operator} ${displayNumber(displayValue)}`;
    }
    return expressionText;
}
function updateDisplay() {
    display.textContent = displayNumber(displayValue);
    display.classList.toggle('is-long', display.textContent.length > 12);
    display.classList.toggle('is-error', hasError);
    expression.textContent = getLiveExpression();
}
function resetCalculator() {
    displayValue = '0';
    firstOperand = null;
    pendingOperator = null;
    waitingForOperand = false;
    lastOperator = null;
    lastOperand = null;
    hasError = false;
    expressionText = '';
    updateDisplay();
}
function clearErrorState() {
    if (hasError)
        resetCalculator();
}
function inputDigit(digit) {
    playEffect('key');
    clearErrorState();
    if (waitingForOperand) {
        displayValue = digit;
        waitingForOperand = false;
        if (pendingOperator === null) {
            firstOperand = null;
            lastOperator = null;
            lastOperand = null;
            expressionText = '';
        }
    }
    else if (displayValue === '0') {
        displayValue = digit;
    }
    else if (displayValue.replace('-', '').replace('.', '').length < 14) {
        displayValue += digit;
    }
    const numeric = Math.abs(Number(displayValue));
    if (numeric >= 1e9)
        setBuddyMood('huge', chooseCopy('huge'));
    else if (numeric >= 1e6)
        setBuddyMood('big', chooseCopy('big'));
    else
        setBuddyMood('curious', chooseCopy('curious'));
    updateDisplay();
}
function inputDecimal() {
    playEffect('key');
    clearErrorState();
    if (waitingForOperand) {
        displayValue = '0.';
        waitingForOperand = false;
        if (pendingOperator === null) {
            firstOperand = null;
            lastOperator = null;
            lastOperand = null;
            expressionText = '';
        }
    }
    else if (!displayValue.includes('.')) {
        displayValue += '.';
    }
    setBuddyMood('curious');
    updateDisplay();
}
function calculatePair(left, right, operator) {
    switch (operator) {
        case '+': return left + right;
        case '-': return left - right;
        case '*': return left * right;
        case '/': return right === 0 ? { error: 'divide-by-zero' } : left / right;
        default: return right;
    }
}
function showError(message) {
    playEffect('error');
    displayValue = 'Erro';
    expressionText = message;
    hasError = true;
    waitingForOperand = true;
    firstOperand = null;
    pendingOperator = null;
    lastOperator = null;
    lastOperand = null;
    setBuddyMood('angry', chooseCopy('angry'), 2800);
    interactionStatus.textContent = message;
    updateDisplay();
}
function chooseOperator(operator) {
    playEffect('operator');
    clearErrorState();
    const inputValue = Number(displayValue);
    if (!Number.isFinite(inputValue))
        return;
    if (pendingOperator !== null && !waitingForOperand) {
        const result = calculatePair(firstOperand, inputValue, pendingOperator);
        if (typeof result === 'object') {
            showError('Não é possível dividir por zero.');
            return;
        }
        if (!Number.isFinite(result)) {
            showError('Esse número é grande demais.');
            return;
        }
        displayValue = formatNumber(result);
        firstOperand = Number(displayValue);
    }
    else if (firstOperand === null || pendingOperator === null) {
        firstOperand = inputValue;
    }
    pendingOperator = operator;
    waitingForOperand = true;
    lastOperator = null;
    lastOperand = null;
    expressionText = '';
    setBuddyMood('thinking');
    updateDisplay();
}
function calculationCopy(left, right, result) {
    const largest = Math.max(Math.abs(left), Math.abs(right), Math.abs(result));
    const digitCount = `${Math.trunc(Math.abs(left))}${Math.trunc(Math.abs(right))}`.replace(/[^0-9]/g, '').length;
    if (largest >= 1e9)
        return { mood: 'huge', message: chooseCopy('huge') };
    if (largest >= 1e6 || digitCount >= 10)
        return { mood: 'big', message: chooseCopy('big') };
    if (Math.max(Math.abs(left), Math.abs(right)) < 1000 && digitCount <= 6)
        return { mood: 'happy', message: chooseCopy('easy') };
    return { mood: 'happy', message: chooseCopy('happy') };
}
function calculate() {
    if (hasError)
        return;
    if (pendingOperator === null) {
        if (lastOperator !== null && lastOperand !== null) {
            const previous = Number(displayValue);
            const result = calculatePair(previous, lastOperand, lastOperator);
            if (typeof result === 'object' || !Number.isFinite(result)) {
                showError('Algo deu errado.');
                return;
            }
            displayValue = formatNumber(result);
            expressionText = `${localNumber(previous)} ${operatorSymbols[lastOperator]} ${localNumber(lastOperand)} = ${localNumber(result)}`;
            playEffect('success');
            const copy = calculationCopy(previous, lastOperand, result);
            setBuddyMood('happy', copy.message, 2500);
            launchCelebration();
            updateDisplay();
        }
        return;
    }
    if (waitingForOperand) {
        setBuddyMood('confused', chooseCopy('confused'), 1800);
        updateDisplay();
        return;
    }
    const left = firstOperand;
    const right = Number(displayValue);
    const operator = pendingOperator;
    const result = calculatePair(left, right, operator);
    if (typeof result === 'object' && result.error === 'divide-by-zero') {
        showError('Não é possível dividir por zero.');
        return;
    }
    if (!Number.isFinite(result)) {
        showError('Esse número é grande demais.');
        return;
    }
    displayValue = formatNumber(result);
    expressionText = `${localNumber(left)} ${operatorSymbols[operator]} ${localNumber(right)} = ${localNumber(result)}`;
    lastOperator = operator;
    lastOperand = right;
    firstOperand = result;
    pendingOperator = null;
    waitingForOperand = true;
    playEffect('success');
    const copy = calculationCopy(left, right, result);
    setBuddyMood('happy', copy.message, 2800);
    launchCelebration();
    interactionStatus.textContent = `Resultado: ${localNumber(result)}`;
    updateDisplay();
}
function clearAll() {
    playEffect('clear');
    resetCalculator();
    setBuddyMood('idle');
}
function backspace() {
    playEffect('delete');
    if (hasError) {
        clearAll();
        return;
    }
    // Se o operador acabou de ser escolhido, apaga o primeiro número do próximo operando.
    if (waitingForOperand && pendingOperator !== null) {
        displayValue = '0';
        waitingForOperand = false;
    }
    else if (waitingForOperand) {
        // Depois de um resultado, o visor volta a ser editável e deixa de repetir a última conta.
        waitingForOperand = false;
        lastOperator = null;
        lastOperand = null;
        firstOperand = null;
        expressionText = '';
        displayValue = displayValue.length > 1 ? displayValue.slice(0, -1) : '0';
    }
    else {
        displayValue = displayValue.length > 1 ? displayValue.slice(0, -1) : '0';
    }
    if (displayValue === '-' || displayValue === '')
        displayValue = '0';
    setBuddyMood('curious');
    updateDisplay();
}
function toggleSign() {
    playEffect('utility');
    if (hasError || Number(displayValue) === 0)
        return;
    displayValue = displayValue.startsWith('-') ? displayValue.slice(1) : `-${displayValue}`;
    setBuddyMood('curious');
    updateDisplay();
}
function applyPercent() {
    playEffect('utility');
    if (hasError)
        return;
    const before = Number(displayValue);
    const value = before / 100;
    if (!Number.isFinite(value)) {
        showError('Essa porcentagem é grande demais.');
        return;
    }
    displayValue = formatNumber(value);
    waitingForOperand = false;
    expressionText = `${localNumber(before)}% = ${localNumber(value)}`;
    setBuddyMood('surprised');
    updateDisplay();
}
keypad.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button)
        return;
    const { action, value } = button.dataset;
    if (value !== undefined) {
        if (/^\d$/.test(value))
            inputDigit(value);
        else if (Object.hasOwn(operatorSymbols, value))
            chooseOperator(value);
        return;
    }
    switch (action) {
        case 'clear':
            clearAll();
            break;
        case 'decimal':
            inputDecimal();
            break;
        case 'backspace':
            backspace();
            break;
        case 'sign':
            toggleSign();
            break;
        case 'percent':
            applyPercent();
            break;
        case 'equals':
            calculate();
            break;
        default: break;
    }
});
document.addEventListener('keydown', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const isEditingText = target?.closest('input,textarea,select,[contenteditable="true"]');
    if (event.ctrlKey || event.metaKey || event.altKey || screens.world.hidden || !settingsBackdrop.hidden || isEditingText)
        return;
    if (/^\d$/.test(event.key)) {
        inputDigit(event.key);
        event.preventDefault();
    }
    else if (event.key === '.' || event.key === ',') {
        inputDecimal();
        event.preventDefault();
    }
    else if (Object.hasOwn(operatorSymbols, event.key)) {
        chooseOperator(event.key);
        event.preventDefault();
    }
    else if (event.key === 'Enter' || event.key === '=') {
        calculate();
        event.preventDefault();
    }
    else if (event.key === 'Backspace') {
        backspace();
        event.preventDefault();
    }
    else if (event.key === 'Escape') {
        clearAll();
        event.preventDefault();
    }
    else if (event.key === '%') {
        applyPercent();
        event.preventDefault();
    }
});
// Celebrações de resultado e brincadeiras temáticas.
function clearCelebration() {
    if (celebrationTimer)
        clearTimeout(celebrationTimer);
    celebrationLayer.replaceChildren();
}
function spawnParticles(symbols, colors, amount = 26, mode = 'rise') {
    clearCelebration();
    for (let index = 0; index < amount; index += 1) {
        const particle = document.createElement('span');
        particle.className = 'effect-particle';
        particle.textContent = symbols[index % symbols.length];
        particle.style.setProperty('--x', `${12 + Math.random() * 76}%`);
        particle.style.setProperty('--y', `${62 + Math.random() * 28}%`);
        particle.style.setProperty('--dx', `${(Math.random() - .5) * (mode === 'rise' ? 180 : 280)}px`);
        particle.style.setProperty('--dy', `${-120 - Math.random() * 300}px`);
        particle.style.setProperty('--rotation', `${Math.random() * 100 - 50}deg`);
        particle.style.setProperty('--particle-color', colors[index % colors.length]);
        particle.style.setProperty('--particle-size', `${13 + Math.random() * 20}px`);
        particle.style.setProperty('--particle-duration', `${1250 + Math.random() * 1100}ms`);
        particle.style.setProperty('--particle-delay', `${Math.random() * 480}ms`);
        celebrationLayer.appendChild(particle);
    }
    celebrationTimer = setTimeout(() => celebrationLayer.replaceChildren(), 2700);
}
function spawnFromMascot(symbols, colors, amount = 18) {
    const rect = mascotStage.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height * .66;
    for (let index = 0; index < amount; index += 1) {
        const particle = document.createElement('span');
        particle.className = 'effect-particle mascot-particle';
        particle.textContent = symbols[index % symbols.length];
        particle.style.left = `${originX + (Math.random() - .5) * Math.min(150, rect.width * .55)}px`;
        particle.style.top = `${originY + (Math.random() - .5) * 36}px`;
        particle.style.setProperty('--dx', `${(Math.random() - .5) * 190}px`);
        particle.style.setProperty('--dy', `${-110 - Math.random() * 230}px`);
        particle.style.setProperty('--rotation', `${Math.random() * 150 - 75}deg`);
        particle.style.setProperty('--particle-color', colors[index % colors.length]);
        particle.style.setProperty('--particle-size', `${13 + Math.random() * 17}px`);
        particle.style.setProperty('--particle-duration', `${1200 + Math.random() * 900}ms`);
        particle.style.setProperty('--particle-delay', `${Math.random() * 260}ms`);
        celebrationLayer.appendChild(particle);
    }
    if (celebrationTimer)
        clearTimeout(celebrationTimer);
    celebrationTimer = setTimeout(() => celebrationLayer.replaceChildren(), 2450);
}
function launchCelebration() {
    const palette = dimensions[activeWorld].palettes[paletteMemory[activeWorld]];
    const colors = [palette.accent, palette.accent2, '#f2c9e6', '#ffffff'];
    const symbols = activeWorld === 'drackar' ? ['◆', '✦', '◇'] : activeWorld === 'mori' ? ['✿', '✧', '🍃'] : activeWorld === 'mizu' ? ['○', '✧', '🫧'] : ['✦', '✧', '♡'];
    spawnParticles(symbols, colors, 30);
    for (let burstIndex = 0; burstIndex < 3; burstIndex += 1) {
        const burst = document.createElement('span');
        burst.className = 'firework-burst';
        burst.style.setProperty('--x', `${30 + burstIndex * 20 + Math.random() * 8}%`);
        burst.style.setProperty('--y', `${24 + Math.random() * 25}%`);
        burst.style.setProperty('--delay', `${burstIndex * 90}ms`);
        for (let rayIndex = 0; rayIndex < 12; rayIndex += 1) {
            const ray = document.createElement('span');
            ray.className = 'firework-ray';
            ray.style.setProperty('--angle', `${rayIndex * 30}deg`);
            ray.style.setProperty('--ray-color', colors[(rayIndex + burstIndex) % colors.length]);
            burst.appendChild(ray);
        }
        celebrationLayer.appendChild(burst);
    }
}
function playWithBuddy() {
    const info = dimensions[activeWorld];
    playWorldEffect('interaction');
    const reactions = {
        nubi: ['Obaaa! Chuvinha de carinho chegando!', 'Pegue um coraçãozinho! ♡'],
        mizu: ['Bolhas para todo lado! Glub glub!', 'Olha as bolhas dançando!'],
        mori: ['Uma florzinha para você!', 'Veja só o que floresceu!'],
        drackar: ['Não se aproxime demais... brincadeira.', 'Uma chama azul. Só para você.']
    };
    const symbols = info.effect;
    const colors = info.effectColor;
    setBuddyMood(activeWorld === 'drackar' ? 'surprised' : 'happy', reactions[activeWorld][Math.floor(Math.random() * 2)], 2200);
    window.dispatchEvent(new CustomEvent('limen:mascot-action', { detail: { world: activeWorld, action: 'pet' } }));
    spawnFromMascot(symbols, colors, activeWorld === 'mizu' ? 32 : 25);
    mascotStage.classList.remove('is-playing');
    void mascotStage.offsetWidth;
    mascotStage.classList.add('is-playing');
    setTimeout(() => mascotStage.classList.remove('is-playing'), 900);
    interactionStatus.textContent = reactions[activeWorld][0];
}
$('#play-button').addEventListener('click', playWithBuddy);
const buddyActions = {
    nubi: {
        pet: ['Nubi fechou os olhinhos e ganhou um brilho extra. ♡', 'Um carinho cheio de magia!'],
        tap: ['Nubi deu uma piscadinha para você!', 'Parece que alguém adorou sua visita!'],
        spin: ['Uau! As asinhas de Nubi acompanharam a volta!', 'Uma voltinha entre as estrelas!']
    },
    mizu: {
        pet: ['Mizu fez uma bolhinha de felicidade.', 'Um carinho quentinho no fundo do mar!'],
        tap: ['Mizu nadou na sua direção!', 'Uma bolha escapou quando você tocou nele!'],
        spin: ['Mizu girou como um redemoinho!', 'Que volta refrescante!']
    },
    mori: {
        pet: ['Mori se aconchegou como uma folhinha ao sol.', 'Um carinho, e uma flor nasceu por aqui.'],
        tap: ['Mori inclinou a cabecinha para você.', 'Um vagalume veio acompanhar a visita!'],
        spin: ['As folhinhas de Mori rodopiaram!', 'Uma dança tranquila pelo bosque.']
    },
    drackar: {
        pet: ['Drackar fingiu que não gostou. A cauda entregou tudo.', 'Hmph... talvez mais um carinho.'],
        tap: ['Drackar ergueu uma sobrancelha. O que foi?', 'Uma faísca azul escapou do focinho dele.'],
        spin: ['Drackar deu uma volta no ar e soltou uma faísca!', 'Não conte a ninguém que ele achou isso divertido.']
    }
};
function triggerBuddyAction(action) {
    playWorldEffect(action);
    const lines = buddyActions[activeWorld]?.[action];
    if (!lines)
        return;
    const message = lines[Math.floor(Math.random() * lines.length)];
    const mood = action === 'pet' ? 'happy' : action === 'spin' ? 'surprised' : activeWorld === 'drackar' ? 'curious' : 'happy';
    setBuddyMood(mood, message, 2100);
    window.dispatchEvent(new CustomEvent('limen:mascot-action', { detail: { world: activeWorld, action } }));
    mascotStage.classList.remove('is-playing');
    mascotStage.classList.toggle('is-spinning', action === 'spin');
    void mascotStage.offsetWidth;
    mascotStage.classList.add('is-playing');
    setTimeout(() => { mascotStage.classList.remove('is-playing', 'is-spinning'); }, 1150);
    if (action === 'spin') {
        const palette = dimensions[activeWorld].palettes[paletteMemory[activeWorld]];
        spawnFromMascot(dimensions[activeWorld].effect, [palette.accent, palette.accent2, '#ffffff'], 14);
    }
    else {
        threeSceneController?.react(action);
        const symbols = action === 'pet'
            ? (activeWorld === 'drackar' ? ['✦', '◆', '✧'] : activeWorld === 'mizu' ? ['🫧', '○', '◦'] : activeWorld === 'mori' ? ['🍃', '✿', '✧'] : ['♡', '♥', '✧'])
            : dimensions[activeWorld].effect;
        const palette = dimensions[activeWorld].palettes[paletteMemory[activeWorld]];
        spawnFromMascot(symbols, [palette.accent, palette.accent2, '#ffffff'], action === 'pet' ? 10 : 12);
    }
    interactionStatus.textContent = message;
}
$('#pet-button').addEventListener('click', () => triggerBuddyAction('pet'));
$('#spin-button').addEventListener('click', () => triggerBuddyAction('spin'));
window.addEventListener('limen:mascot-tap', () => triggerBuddyAction('tap'));
// Personalização de cores por dimensão.
function renderPaletteSelection() {
    $$('.palette-option', paletteOptions).forEach((button) => {
        button.classList.toggle('is-selected', button.dataset.paletteChoice === paletteMemory[activeWorld]);
    });
}
function applyPalette(choice) {
    if (!['original', 'quentes', 'frias', 'pastel'].includes(choice))
        return;
    paletteMemory[activeWorld] = choice;
    body.dataset.palette = choice;
    renderPaletteSelection();
    window.dispatchEvent(new CustomEvent('limen:mascot-palette', { detail: { world: activeWorld, palette: dimensions[activeWorld].palettes[choice] } }));
}
paletteOptions.addEventListener('click', (event) => {
    const button = event.target.closest('[data-palette-choice]');
    if (button)
        applyPalette(button.dataset.paletteChoice);
});
function openSettings() { settingsBackdrop.hidden = false; $('#close-settings').focus(); }
function closeSettings() { settingsBackdrop.hidden = true; $('#open-settings').focus({ preventScroll: true }); }
$('#open-settings').addEventListener('click', openSettings);
$('#close-settings').addEventListener('click', closeSettings);
settingsBackdrop.addEventListener('click', (event) => { if (event.target === settingsBackdrop)
    closeSettings(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !settingsBackdrop.hidden)
    closeSettings(); });
// Three.js: cada criatura tem uma silhueta, materiais e detalhes próprios.
const threePromise = import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js')
    .then((module) => { threeModule = module; return module; })
    .catch((error) => { console.error('Não foi possível carregar Three.js:', error); return null; });
function showMascotFallback(message) {
    mascotStage.replaceChildren(mascotFallback);
    mascotFallback.hidden = false;
    const messageNode = mascotFallback.querySelector('span:last-child');
    if (messageNode)
        messageNode.textContent = message;
}
function createMascotSceneSafely(THREE, worldId) {
    try {
        return createMascotScene(THREE, worldId);
    }
    catch (error) {
        console.error('Não foi possível renderizar o mascote 3D:', error);
        showMascotFallback('Seu navegador não conseguiu abrir o mascote 3D. Verifique o suporte a WebGL 2 e atualize a página.');
        return null;
    }
}
function stopMascotScene() {
    mascotRequestId += 1;
    if (threeSceneController) {
        threeSceneController.dispose();
        threeSceneController = null;
    }
}
async function startMascotScene() {
    stopMascotScene();
    const requestId = mascotRequestId;
    if (threeModule) {
        threeSceneController = createMascotSceneSafely(threeModule, activeWorld);
        return;
    }
    showMascotFallback('Chamando nosso amiguinho...');
    const loaded = await threePromise;
    if (requestId !== mascotRequestId || screens.world.hidden)
        return;
    if (!loaded) {
        showMascotFallback('Não consegui abrir o portal 3D. Confira sua conexão e atualize a página.');
        return;
    }
    if (!screens.world.hidden)
        threeSceneController = createMascotSceneSafely(loaded, activeWorld);
}
function createMascotScene(THREE, worldId) {
    const info = dimensions[worldId];
    const palette = info.palettes[paletteMemory[worldId]];
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
    camera.position.set(0, .08, 6.15);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    mascotStage.replaceChildren(renderer.domElement);
    mascotFallback.hidden = true;
    scene.add(new THREE.HemisphereLight(0xffffff, worldId === 'drackar' ? 0x243858 : 0xb0b2d3, 2.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.7);
    keyLight.position.set(-3, 4, 5);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(new THREE.Color(palette.light), worldId === 'drackar' ? 28 : 34, 12);
    fillLight.position.set(3, .3, 3);
    scene.add(fillLight);
    const rimLight = new THREE.PointLight(new THREE.Color(palette.accent2), 25, 11);
    rimLight.position.set(-3, -1, -2);
    scene.add(rimLight);
    const creature = new THREE.Group();
    scene.add(creature);
    creature.position.y = -.11;
    const body = new THREE.Group();
    creature.add(body);
    const materialList = [];
    const makePhysical = (color, options = {}) => {
        const mat = new THREE.MeshPhysicalMaterial({ color, roughness: .35, metalness: .015, clearcoat: .65, clearcoatRoughness: .22, sheen: .65, sheenColor: new THREE.Color(options.sheen || palette.light), ...options });
        materialList.push(mat);
        return mat;
    };
    const makeBasic = (color, options = {}) => { const mat = new THREE.MeshBasicMaterial({ color, ...options }); materialList.push(mat); return mat; };
    const bodyMaterial = makePhysical(palette.body, { roughness: worldId === 'drackar' ? .48 : .31, metalness: worldId === 'drackar' ? .12 : .015, sheenColor: new THREE.Color(palette.light) });
    const lightMaterial = makePhysical(palette.light, { roughness: .38, clearcoat: .55 });
    const accentMaterial = makePhysical(palette.accent2, { roughness: .3, clearcoat: .6 });
    const darkMaterial = makePhysical(worldId === 'drackar' ? '#111a2a' : palette.eye, { roughness: .36, metalness: worldId === 'drackar' ? .18 : .02 });
    const eyeMaterial = makePhysical(palette.eye, { roughness: .22, metalness: worldId === 'drackar' ? .18 : 0, emissive: worldId === 'drackar' ? new THREE.Color(palette.eye) : new THREE.Color('#000000'), emissiveIntensity: worldId === 'drackar' ? .18 : 0 });
    const whiteMaterial = makeBasic('#ffffff');
    const cheekMaterial = makeBasic(palette.cheek, { transparent: true, opacity: .58 });
    const mouthMaterial = makeBasic(worldId === 'drackar' ? '#a9c8e7' : '#51436d');
    const tongueMaterial = makeBasic('#f0a0c9');
    function addSphere(parent, material, position, scale, geometry = new THREE.SphereGeometry(1, 40, 28)) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(...position);
        mesh.scale.set(...scale);
        parent.add(mesh);
        return mesh;
    }
    function addTube(parent, points, material, radius = .025, segments = 24) {
        const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
        const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, segments, radius, 8, false), material);
        parent.add(mesh);
        return mesh;
    }
    function addCone(parent, material, position, radius, height, rotation = [0, 0, 0]) {
        const mesh = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 24), material);
        mesh.position.set(...position);
        mesh.rotation.set(...rotation);
        parent.add(mesh);
        return mesh;
    }
    const appendages = [];
    if (worldId === 'nubi') {
        const core = addSphere(body, bodyMaterial, [0, -.02, 0], [1.02, .93, .8]);
        const puffs = [[-.58, .48, -.08, .34], [-.18, .72, -.12, .29], [.27, .70, -.12, .31], [.62, .43, -.08, .34], [.73, .02, -.12, .31], [.58, -.48, -.1, .35], [.17, -.68, -.12, .31], [-.3, -.67, -.1, .33], [-.68, -.4, -.08, .34], [-.76, .02, -.1, .29]];
        puffs.forEach(([x, y, z, r], index) => addSphere(body, index % 2 ? lightMaterial : bodyMaterial, [x, y, z], [r * 1.05, r * .92, r * .82]));
        addSphere(body, lightMaterial, [0, -.79, .12], [.27, .12, .22]);
        appendages.push(...createArms(THREE, creature, bodyMaterial));
    }
    if (worldId === 'mizu') {
        addSphere(body, bodyMaterial, [0, -.02, 0], [.91, 1.02, .82]);
        // Brânquias externas de axolote, com pequenas pontas arredondadas.
        const gillMat = makePhysical('#f3a9a4', { roughness: .36, clearcoat: .55 });
        const gillTipMat = makePhysical('#ffd5cc', { roughness: .4 });
        [-1, 1].forEach((side) => {
            const gill = new THREE.Group();
            gill.position.set(side * .75, .23, .02);
            body.add(gill);
            appendages.push(gill);
            for (let i = 0; i < 3; i += 1) {
                const angle = (i - 1) * .42;
                const stem = addTube(gill, [[0, 0, 0], [side * (.18 + Math.abs(angle) * .04), .16 + Math.cos(angle) * .07, .02], [side * (.24 + Math.abs(angle) * .05), .27 + Math.cos(angle) * .1, .02]], gillMat, .035, 14);
                addSphere(gill, gillTipMat, [side * (.24 + Math.abs(angle) * .05), .27 + Math.cos(angle) * .1, .02], [.075, .07, .07]);
            }
        });
        const tail = new THREE.Group();
        tail.position.set(0, -.42, -.48);
        tail.rotation.x = .35;
        body.add(tail);
        appendages.push(tail);
        addTube(tail, [[0, 0, 0], [.12, -.1, -.35], [.06, -.08, -.68]], bodyMaterial, .12, 20);
        addSphere(tail, accentMaterial, [.08, -.08, -.68], [.2, .3, .1]);
        [-1, 1].forEach(side => addSphere(creature, lightMaterial, [side * .39, -.85, .12], [.26, .12, .2]));
    }
    if (worldId === 'mori') {
        addSphere(body, bodyMaterial, [0, -.02, 0], [.93, .98, .82]);
        // Orelhas de cervinho e galhos com folhinhas.
        [-1, 1].forEach(side => {
            const ear = addSphere(body, bodyMaterial, [side * .76, .44, -.02], [.27, .42, .2]);
            ear.rotation.z = side * -.35;
            addSphere(body, cheekMaterial, [side * .76, .46, .15], [.13, .25, .05]);
            const hornMat = makePhysical('#927c57', { roughness: .68 });
            addTube(body, [[side * .27, .7, -.02], [side * .36, .96, -.04], [side * .48, 1.09, -.03]], hornMat, .045, 18);
            addTube(body, [[side * .4, .98, -.03], [side * .54, 1.04, -.03], [side * .59, 1.2, -.03]], hornMat, .032, 14);
            addSphere(body, makePhysical('#92bd78'), [side * .53, 1.08, 0], [.12, .08, .08]);
            addSphere(body, accentMaterial, [side * .55, 1.2, 0], [.1, .055, .04]);
        });
        addSphere(body, lightMaterial, [0, -.7, .25], [.45, .22, .58]);
        addSphere(body, accentMaterial, [-.58, -.2, .43], [.17, .11, .1]);
        addSphere(body, accentMaterial, [.6, .32, .34], [.12, .08, .1]);
        appendages.push(...createArms(THREE, creature, bodyMaterial));
    }
    if (worldId === 'drackar') {
        addSphere(body, bodyMaterial, [0, -.02, 0], [.88, .93, .8]);
        // Focinho, barriga escamada e pequenos espinhos.
        addSphere(body, lightMaterial, [0, -.27, .66], [.37, .24, .28]);
        addSphere(body, accentMaterial, [0, -.08, .76], [.28, .19, .22]);
        [-1, 1].forEach(side => {
            addSphere(body, darkMaterial, [side * .14, -.15, .91], [.045, .035, .025]);
            addCone(body, accentMaterial, [side * .49, .87, -.02], .13, .42, [0, 0, side * -.22]);
            addSphere(body, lightMaterial, [side * .62, .54, -.03], [.12, .15, .12]);
        });
        const wingMat = makePhysical('#18263c', { roughness: .55, metalness: .14, side: THREE.DoubleSide, clearcoat: .38 });
        const wingRim = makePhysical('#526f98', { roughness: .46, metalness: .14 });
        function createWing(side) {
            const wing = new THREE.Group();
            wing.position.set(side * .58, .19, -.28);
            body.add(wing);
            appendages.push(wing);
            const shape = new THREE.Shape();
            shape.moveTo(0, 0);
            shape.quadraticCurveTo(.26, .4, .72, .36);
            shape.quadraticCurveTo(.58, .1, .77, -.27);
            shape.quadraticCurveTo(.39, -.12, .18, -.48);
            shape.quadraticCurveTo(.14, -.12, 0, 0);
            const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape, 18), wingMat);
            mesh.scale.x = side;
            mesh.position.z = -.02;
            wing.add(mesh);
            addTube(wing, [[0, 0, .015], [side * .27, .23, .015], [side * .72, .35, .015]], wingRim, .018, 16);
            addTube(wing, [[side * .15, -.28, .015], [side * .36, -.12, .015], [side * .72, -.26, .015]], wingRim, .014, 16);
            return wing;
        }
        createWing(-1);
        createWing(1);
        const tail = new THREE.Group();
        tail.position.set(0, -.32, -.54);
        body.add(tail);
        appendages.push(tail);
        addTube(tail, [[0, 0, 0], [.18, -.1, -.3], [.28, -.24, -.59], [.1, -.31, -.85]], bodyMaterial, .105, 28);
        addCone(tail, accentMaterial, [.1, -.32, -.91], .15, .34, [Math.PI / 2, 0, .3]);
        for (let i = 0; i < 4; i += 1)
            addCone(body, accentMaterial, [-.35 + i * .23, .55, -.23], .09, .2, [0, 0, Math.PI]);
        addSphere(body, lightMaterial, [0, -.74, .12], [.32, .12, .28]);
    }
    // Rotação manual: arraste para observar o mascote por todos os lados.
    let manualRotationX = 0;
    let manualRotationY = 0;
    let spinRemaining = 0;
    let dragPointer = null;
    let dragged = false;
    const canvas = renderer.domElement;
    canvas.classList.add('mascot-canvas-interactive');
    canvas.removeAttribute('aria-hidden');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `${info.name}, personagem 3D. Arraste para girar e toque para interagir.`);
    function onPointerDown(event) {
        dragPointer = { id: event.pointerId, x: event.clientX, y: event.clientY, rotationX: manualRotationX, rotationY: manualRotationY };
        dragged = false;
        canvas.setPointerCapture?.(event.pointerId);
        canvas.classList.add('is-dragging');
    }
    function onPointerMove(event) {
        if (!dragPointer || dragPointer.id !== event.pointerId)
            return;
        const dx = event.clientX - dragPointer.x;
        const dy = event.clientY - dragPointer.y;
        if (Math.abs(dx) + Math.abs(dy) > 5)
            dragged = true;
        if (!dragged)
            return;
        manualRotationY = dragPointer.rotationY + dx * .012;
        manualRotationX = THREE.MathUtils.clamp(dragPointer.rotationX + dy * .009, -.72, .72);
        creature.rotation.y = manualRotationY;
        creature.rotation.x = manualRotationX;
    }
    function onPointerUp(event) {
        if (!dragPointer || dragPointer.id !== event.pointerId)
            return;
        canvas.classList.remove('is-dragging');
        if (!dragged)
            window.dispatchEvent(new CustomEvent('limen:mascot-tap'));
        dragPointer = null;
    }
    function onPointerCancel() { dragPointer = null; canvas.classList.remove('is-dragging'); }
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    // Olhos, brilho e bochechas comuns às quatro criaturas.
    const eyes = [];
    const cheeks = [];
    [-1, 1].forEach(side => {
        const eye = new THREE.Group();
        eye.position.set(side * .285, .11, worldId === 'drackar' ? .68 : .7);
        const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(.116, 32, 24), eyeMaterial);
        eyeBall.scale.set(.82, 1.14, .55);
        eye.add(eyeBall);
        const highlight = new THREE.Mesh(new THREE.SphereGeometry(.034, 20, 16), whiteMaterial);
        highlight.position.set(-.028, .045, .052);
        eye.add(highlight);
        const tiny = new THREE.Mesh(new THREE.SphereGeometry(.014, 16, 12), whiteMaterial);
        tiny.position.set(.032, -.032, .052);
        eye.add(tiny);
        body.add(eye);
        eyes.push(eye);
        const cheek = addSphere(body, cheekMaterial, [side * .47, -.12, worldId === 'drackar' ? .64 : .64], [.105, .072, .035]);
        cheeks.push(cheek);
    });
    const mouthGroup = new THREE.Group();
    body.add(mouthGroup);
    const browGroup = new THREE.Group();
    body.add(browGroup);
    function clearGroup(group) {
        [...group.children].forEach(child => {
            child.traverse(object => {
                if (object.geometry)
                    object.geometry.dispose();
                if (object.material && !materialList.includes(object.material)) {
                    if (Array.isArray(object.material))
                        object.material.forEach(mat => mat.dispose());
                    else
                        object.material.dispose();
                }
            });
        });
        group.clear();
    }
    function faceTube(group, points, radius = .023) {
        const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
        const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, radius, 8, false), mouthMaterial);
        group.add(mesh);
    }
    function setFace(mood) {
        clearGroup(mouthGroup);
        clearGroup(browGroup);
        const z = worldId === 'drackar' ? .94 : .96;
        if (mood === 'happy' || mood === 'easy') {
            faceTube(mouthGroup, [[-.105, -.27, z], [0, -.36, z + .015], [.105, -.27, z]], .026);
            addSphere(mouthGroup, tongueMaterial, [0, -.34, z + .015], [.045, .025, .012]);
        }
        else if (mood === 'angry' || mood === 'sad') {
            faceTube(mouthGroup, [[-.1, -.34, z], [0, -.28, z + .015], [.1, -.34, z]], .024);
        }
        else if (mood === 'surprised' || mood === 'huge') {
            addSphere(mouthGroup, mouthMaterial, [0, -.32, z], [.055, .075, .024]);
        }
        else if (mood === 'confused') {
            faceTube(mouthGroup, [[-.07, -.32, z], [0, -.3, z + .01], [.1, -.34, z]], .02);
        }
        else if (mood === 'thinking') {
            faceTube(mouthGroup, [[-.055, -.32, z], [.03, -.33, z + .01], [.08, -.31, z]], .018);
        }
        else {
            faceTube(mouthGroup, [[-.075, -.32, z], [0, -.34, z + .01], [.075, -.32, z]], .02);
        }
        if (mood === 'angry' || (worldId === 'drackar' && mood === 'thinking')) {
            faceTube(browGroup, [[-.42, .34, z - .1], [-.29, .29, z - .02], [-.18, .34, z - .1]], .035);
            faceTube(browGroup, [[.18, .34, z - .1], [.29, .29, z - .02], [.42, .34, z - .1]], .035);
        }
        else if (mood === 'confused' || mood === 'sad') {
            faceTube(browGroup, [[-.4, .34, z - .1], [-.29, .38, z - .02], [-.18, .34, z - .1]], .024);
            faceTube(browGroup, [[.18, .34, z - .1], [.29, .38, z - .02], [.4, .34, z - .1]], .024);
        }
        eyes.forEach((eye, index) => {
            eye.scale.set(1, mood === 'surprised' || mood === 'huge' ? 1.2 : mood === 'angry' ? .88 : mood === 'sad' ? .91 : 1, 1);
            eye.rotation.z = mood === 'confused' && index === 1 ? -.08 : 0;
        });
        cheeks.forEach(cheek => { cheek.material.opacity = mood === 'happy' || mood === 'easy' ? .8 : .58; });
    }
    let currentMood = 'idle';
    let celebrationUntil = 0;
    let petUntil = 0;
    let tapUntil = 0;
    let rafId = 0;
    let lastBlink = 0;
    let blinking = false;
    let blinkUntil = 0;
    function changeMood(mood) {
        currentMood = mood;
        setFace(mood);
        if (mood === 'happy' || mood === 'easy' || mood === 'surprised')
            celebrationUntil = performance.now() + 950;
    }
    const onMood = event => changeMood(event.detail.mood);
    const onAction = event => {
        if (event.detail?.world && event.detail.world !== worldId)
            return;
        if (event.detail?.action === 'pet')
            petUntil = performance.now() + 950;
        if (event.detail?.action === 'tap')
            tapUntil = performance.now() + 650;
        if (event.detail?.action === 'spin')
            spinRemaining += Math.PI * 2;
    };
    const onPalette = event => {
        if (event.detail.world !== worldId)
            return;
        const next = event.detail.palette;
        bodyMaterial.color.set(next.body);
        lightMaterial.color.set(next.light);
        accentMaterial.color.set(next.accent2);
        cheekMaterial.color.set(next.cheek);
        eyeMaterial.color.set(next.eye);
        fillLight.color.set(next.light);
        rimLight.color.set(next.accent2);
    };
    window.addEventListener('limen:mascot-mood', onMood);
    window.addEventListener('limen:mascot-palette', onPalette);
    window.addEventListener('limen:mascot-action', onAction);
    setFace('idle');
    let resizeObserver;
    function resize() {
        const width = Math.max(1, mascotStage.clientWidth);
        const height = Math.max(1, mascotStage.clientHeight);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
    }
    resize();
    if ('ResizeObserver' in window) {
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(mascotStage);
    }
    else
        window.addEventListener('resize', resize);
    const clock = new THREE.Clock();
    function animate() {
        rafId = requestAnimationFrame(animate);
        const delta = Math.min(clock.getDelta(), .05);
        const elapsed = clock.elapsedTime;
        const now = performance.now();
        const celebrating = now < celebrationUntil;
        creature.position.y = -.1 + Math.sin(elapsed * 1.8) * .045 + (celebrating ? Math.abs(Math.sin(elapsed * 10)) * .11 : 0);
        if (spinRemaining > 0 && !dragPointer) {
            const step = Math.min(spinRemaining, delta * 5.4);
            manualRotationY += step;
            spinRemaining -= step;
        }
        if (!dragPointer) {
            creature.rotation.y = manualRotationY + Math.sin(elapsed * .7) * .075;
            creature.rotation.x = manualRotationX + Math.sin(elapsed * .8) * .012;
        }
        const beingPetted = now < petUntil;
        const reactingToTap = now < tapUntil;
        creature.rotation.z = Math.sin(elapsed * (beingPetted ? 12 : 1.2)) * (beingPetted ? .105 : .018)
            + (reactingToTap ? Math.sin(elapsed * 10) * .065 : 0);
        body.scale.set(1 + Math.sin(elapsed * (beingPetted ? 8 : 2.1)) * (beingPetted ? .025 : .012), 1 + Math.sin(elapsed * (beingPetted ? 8 : 2.1) + 1) * (beingPetted ? .032 : .016), 1);
        appendages.forEach((part, index) => {
            if (worldId === 'drackar' && part.parent === body)
                part.rotation.z = Math.sin(elapsed * 4.2 + index) * .13;
            else if (worldId === 'mizu')
                part.rotation.z = Math.sin(elapsed * 2.8 + index) * .09;
            else if (part.position.x !== undefined)
                part.rotation.z = Math.sin(elapsed * 2 + index) * .055;
        });
        if (!blinking && now - lastBlink > 3200 + Math.random() * 1700) {
            blinking = true;
            blinkUntil = now + 130;
            lastBlink = now;
        }
        if (blinking) {
            const amount = now < blinkUntil ? .12 : 1;
            eyes.forEach(eye => { eye.scale.y = amount; });
            if (now >= blinkUntil)
                blinking = false;
        }
        if (celebrating && !dragPointer)
            creature.rotation.z += Math.sin(elapsed * 9) * .018;
        renderer.render(scene, camera);
    }
    animate();
    return {
        dispose() {
            cancelAnimationFrame(rafId);
            window.removeEventListener('limen:mascot-mood', onMood);
            window.removeEventListener('limen:mascot-palette', onPalette);
            window.removeEventListener('limen:mascot-action', onAction);
            canvas.removeEventListener('pointerdown', onPointerDown);
            canvas.removeEventListener('pointermove', onPointerMove);
            canvas.removeEventListener('pointerup', onPointerUp);
            canvas.removeEventListener('pointercancel', onPointerCancel);
            if (resizeObserver)
                resizeObserver.disconnect();
            else
                window.removeEventListener('resize', resize);
            scene.traverse(object => {
                if (object.geometry)
                    object.geometry.dispose();
                if (object.material) {
                    const materials = Array.isArray(object.material) ? object.material : [object.material];
                    materials.forEach(mat => { if (!mat.disposed)
                        mat.dispose(); });
                }
            });
            renderer.dispose();
            renderer.domElement.remove();
        },
        spin() { spinRemaining += Math.PI * 2; },
        react(action) {
            if (action === 'pet') {
                celebrationUntil = performance.now() + 700;
            }
        }
    };
}
function createArms(THREE, parent, material) {
    const arms = [];
    [-1, 1].forEach(side => {
        const arm = new THREE.Group();
        arm.position.set(side * .78, -.24, .08);
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(.18, 28, 22), material);
        mesh.scale.set(.72, 1.2, .72);
        mesh.rotation.z = side * -.4;
        arm.add(mesh);
        parent.add(arm);
        arms.push(arm);
        const foot = new THREE.Mesh(new THREE.SphereGeometry(.22, 28, 20), material);
        foot.position.set(side * .36, -.79, .1);
        foot.scale.set(1.08, .62, .82);
        parent.add(foot);
    });
    return arms;
}
// Estado inicial da calculadora (ela só aparece depois da escolha de uma dimensão).
updateDisplay();
// Tenta iniciar a trilha do portal assim que a aplicação é carregada.
// Alguns navegadores permitem autoplay; outros mantêm o AudioContext suspenso
// até a primeira interação do usuário, por política de reprodução automática.
function attemptIntroAutoplay() {
    if (body.dataset.screen !== 'home' || audioState.musicMuted)
        return;
    startMusicScene('intro');
}
// O script é um módulo carregado após o HTML; a tela inicial já está disponível.
attemptIntroAutoplay();
window.addEventListener('pageshow', () => {
    if (body.dataset.screen === 'home' && !audioState.musicMuted)
        attemptIntroAutoplay();
});
