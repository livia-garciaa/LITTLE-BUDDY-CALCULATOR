// Testes locais sem dependências: node --test testes/calculadora.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../js/calculadora.js'), 'utf8');
function calculator() {
  const element = { textContent: '', classList: { toggle() {} }, addEventListener() {} };
  const ctx = vm.createContext({
    document: { getElementById: () => element, addEventListener() {} },
    window: { dispatchEvent() {} },
    CustomEvent: class {},
    Som: { efeito() {} },
  });
  return vm.runInContext(source + '\nCalculator;', ctx);
}
const cases = [
  ['8+2*3=', '14'],
  ['9-12=', '-3'],
  ['0.1+0.2=', '0.3'],
  ['8/2/2=', '2'],
  ['2+3*4-5=', '9'],
  ['2+3==', '8'],
  ['12<+3=', '4'],
  ['5/0=', '0', true],
  ['5/0=7+2=', '9'],
  ['2+*3=', '6'],
  ['2+3=+4=', '9'],
  ['123%', '1.23'],
  ['12345678901234+0=', '12345678901234'],
  ['7*~3=', '-21'],
  ['1.2.3+0=', '1.23'],
  ['8+2<4=', '12'],
  ['3+4<=', null],
  ['2+3=7', '7'],
  ['8/0=<5', '5'],
  ['200*10%=', '20'],
  ['4+5!2=', '2'],
  ['8/4*3=', '6'],
];
const actions = {
  '~': 'sign',
  '!': 'clear',
  '=': 'equals',
  '.': 'decimal',
  '<': 'backspace',
  '%': 'percent',
};
for (const [input, expected, error = false] of cases)
  test(input, () => {
    const calc = calculator();
    for (const key of input) calc.handle(key, actions[key]);
    assert.equal(calc.state.entry, expected);
    assert.equal(calc.state.error, error);
  });
