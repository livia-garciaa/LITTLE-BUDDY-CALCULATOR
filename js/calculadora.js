// Implementação do teclado, sem eval. Mantém cada caractere editável.
const Calculator = (() => {
  const display = document.getElementById('display'),
    expression = document.getElementById('expression'),
    keypad = document.getElementById('keypad');
  const ops = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  // Em 8 + 2, tokens contém ['8', '+'] e entry contém '2'.
  // Depois do sinal de igual, repeat permite repetir a última operação.
  let tokens = [],
    entry = '0',
    fresh = true,
    done = false,
    error = false,
    history = '',
    repeat = null;
  function numberText(x) {
    if (x === null || x === '') return '';
    const s = String(x);
    if (s.includes('e')) return s.replace('.', ',').replace('e-', 'e−');
    let [a, b] = s.split('.');
    a = a.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return b === undefined ? a : a + ',' + b;
  }
  function pretty(seq) {
    return seq.map((v, i) => (i % 2 ? ops[v] : numberText(v))).join(' ');
  }
  function format(n) {
    if (!Number.isFinite(n)) throw Error('O resultado é grande demais.');
    // A entrada aceita 14 algarismos. Preserve-os ao somar zero, por exemplo.
    const x = Number(n.toPrecision(15));
    if (!Number.isFinite(x)) throw Error('O resultado é grande demais.');
    return String(Object.is(x, -0) ? 0 : x);
  }
  function emit(mood, message) {
    window.dispatchEvent(new CustomEvent('buddy:react', { detail: { mood, message } }));
  }
  function update() {
    const shown = error ? 'Erro' : numberText(entry ?? tokens[tokens.length - 2] ?? '0');
    display.textContent = shown;
    display.classList.toggle('long', shown.length > 12);
    display.classList.toggle('very-long', shown.length > 19);
    display.classList.toggle('error', error);
    expression.textContent = history || pretty([...tokens, ...(entry === null ? [] : [entry])]);
    if (!history && !tokens.length) expression.textContent = '';
  }
  function reset(notify = true) {
    tokens = [];
    entry = '0';
    fresh = true;
    done = false;
    error = false;
    history = '';
    repeat = null;
    update();
    if (notify) emit('idle');
  }
  function newInput() {
    if (done || error) reset(false);
  }
  function digit(k) {
    newInput();
    if (entry === null || entry === '0' || fresh || entry.includes('e')) entry = k;
    else if (entry === '-0') entry = '-' + k;
    else if (entry.replace(/[^0-9]/g, '').length < 14) entry += k;
    fresh = false;
    history = '';
    update();
  }
  function decimal() {
    newInput();
    if (entry === null || fresh || entry.includes('e')) entry = '0.';
    else if (!entry.includes('.') && !entry.includes('e')) entry += '.';
    fresh = false;
    history = '';
    update();
  }
  function operator(k) {
    if (error) return;
    if (done) {
      done = false;
      repeat = null;
      tokens = [];
    }
    history = '';
    if (entry === null) {
      tokens[tokens.length - 1] = k;
    } else {
      if (tokens.length >= 78) {
        fail('A conta ficou muito longa.');
        return;
      }
      tokens.push(entry, k);
      entry = null;
    }
    fresh = true;
    update();
    emit('thinking');
  }
  function minus() {
    if (error) return;
    if (done) {
      done = false;
      repeat = null;
      history = '';
      tokens = [];
    }
    if (entry === null) {
      entry = '-0';
      fresh = false;
    } else {
      entry = entry.startsWith('-') ? entry.slice(1) : '-' + entry;
      fresh = false;
    }
    history = '';
    update();
  }
  function percent() {
    if (error || entry === null) return;
    try {
      const old = entry;
      entry = format(Number(entry) / 100);
      if (done) {
        done = false;
        repeat = null;
        tokens = [];
      }
      fresh = true;
      history = tokens.length ? '' : numberText(old) + '% = ' + numberText(entry);
      update();
    } catch (e) {
      fail(e.message);
    }
  }
  function erase() {
    if (error) {
      reset();
      return;
    }
    if (done) {
      done = false;
      repeat = null;
      history = '';
      tokens = [];
    }
    if (entry === null) {
      tokens.pop();
      entry = tokens.pop() ?? '0';
    } else if (entry.includes('e')) {
      entry = '0';
    } else {
      entry = entry.slice(0, -1);
      if (!entry || entry === '-') {
        if (tokens.length) entry = null;
        else entry = '0';
      }
    }
    fresh = entry === null;
    history = '';
    update();
  }
  // A soma só recebe um termo depois das multiplicações e divisões dele.
  function evaluate(seq) {
    let total = 0,
      term = Number(seq[0]),
      sign = 1;
    for (let i = 1; i < seq.length; i += 2) {
      const op = seq[i],
        n = Number(seq[i + 1]);
      if (op === '*') term *= n;
      else if (op === '/') {
        if (n === 0) throw Error('Não é possível dividir por zero.');
        term /= n;
      } else {
        total += sign * term;
        term = n;
        sign = op === '+' ? 1 : -1;
      }
    }
    return total + sign * term;
  }
  function fail(msg) {
    error = true;
    done = false;
    tokens = [];
    entry = '0';
    repeat = null;
    history = msg;
    update();
    emit('angry', msg);
  }
  function equals() {
    if (error) return;
    if (entry === null) {
      emit('confused', 'Falta um número nessa conta.');
      return;
    }
    const seq = done && repeat ? [entry, ...repeat] : [...tokens, entry];
    if (seq.length < 3) return;
    try {
      entry = format(evaluate(seq));
      history = pretty(seq) + ' = ' + numberText(entry);
      repeat = seq.slice(-2);
      tokens = [];
      done = true;
      fresh = true;
      update();
      emit('happy');
    } catch (e) {
      fail(e.message);
    }
  }
  const actions = { clear: () => reset(), sign: minus, percent, decimal, backspace: erase, equals };
  function handle(value, action) {
    if (action !== 'equals') {
      Som.efeito(['clear', 'backspace'].includes(action) ? 'apagar' : 'tecla');
    }
    if (action && Object.hasOwn(actions, action)) actions[action]();
    else if (/^\d$/.test(value ?? '')) digit(value);
    else if (Object.hasOwn(ops, value)) operator(value);
  }
  keypad.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) handle(b.dataset.value, b.dataset.action);
  });
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented) return;
    if (
      document.body.dataset.screen !== 'world' ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.target.closest('input,textarea,select,[contenteditable=true]')
    )
      return;
    let k = e.key,
      a;
    if (/^\d$/.test(k) || Object.hasOwn(ops, k)) handle(k);
    else if (k === 'Enter' && e.target.closest('button') && e.target.matches(':focus-visible'))
      return;
    else if (
      (a = {
        Enter: 'equals',
        '=': 'equals',
        Backspace: 'backspace',
        Delete: 'clear',
        Escape: 'clear',
        '%': 'percent',
        ',': 'decimal',
        '.': 'decimal',
      }[k])
    )
      handle(null, a);
    else return;
    // Após digitar, Enter calcula. Ao navegar com Tab, Enter aciona o botão focado.
    if (e.target.closest('button')) display.focus({ preventScroll: true });
    e.preventDefault();
  });
  reset(false);
  return {
    reset,
    handle,
    get state() {
      return { tokens: [...tokens], entry, error, done, history };
    },
  };
})();
