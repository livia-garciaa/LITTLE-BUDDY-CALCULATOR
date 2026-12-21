// Rode na raiz com node --test testes/*.cjs. Estes testes não precisam de internet.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const raiz = path.resolve(__dirname, '..');
const ler = (nome) => fs.readFileSync(path.join(raiz, nome), 'utf8');

// Windows tolera algumas diferenças de maiúsculas que quebram o GitHub Pages.
function conferirCaminho(nome) {
  let pasta = raiz;
  for (const parte of nome.split('/')) {
    assert.ok(fs.readdirSync(pasta).includes(parte), 'Confira o caminho: ' + nome);
    pasta = path.join(pasta, parte);
  }
  return pasta;
}
test('A página aponta para as pastas certas', () => {
  const html = ler('index.html');
  const caminhos = [...html.matchAll(/(?:src|href)="([^"?]+)/g)].map((m) => m[1]);
  assert.ok(caminhos.includes('css/style.css') && caminhos.includes('js/app.js'));
  for (const nome of caminhos) conferirCaminho(nome);
});
test('As imagens e os sons do modo local estão atualizados', () => {
  const arquivo = ler('gerado/imagens.js');
  const tabela = JSON.parse(arquivo.slice(arquivo.indexOf('{'), arquivo.lastIndexOf('}') + 1));
  for (const mascote of ['Nubi', 'Mizu', 'Mori', 'Drackar']) {
    conferirCaminho('assets/images/' + mascote.toLowerCase() + '.png');
    assert.ok(tabela[mascote + '.webp'], mascote);
  }
  for (const [nome, url] of Object.entries(tabela)) {
    const pasta = nome.endsWith('.mp3') ? 'sounds' : 'images';
    const original = fs.readFileSync(conferirCaminho('assets/' + pasta + '/' + nome));
    assert.ok(
      original.equals(Buffer.from(url.split(',')[1], 'base64')),
      nome + ' mudou. Rode ferramentas/gerar.py',
    );
  }
  const audio = ler('js/audio.js');
  const grupos = audio.split('const efeitosFauna = {')[1].split('};')[0];
  for (const [, nome] of grupos.matchAll(/'([^']+)'/g))
    assert.ok(tabela['fauna-' + nome + '.mp3'], nome);
  for (const faixa of ['portal', 'nubi', 'mizu-recife', 'mori', 'drackar'])
    conferirCaminho('assets/sounds/' + faixa + '.mp3');
});
test('Créditos e licenças acompanham a cópia', () => {
  for (const nome of ['LICENSE.txt', 'vendor/LICENSE-three.txt', 'CREDITOS-AUDIO.md'])
    assert.ok(ler(nome).trim());
});

test('A paisagem de abertura começa a carregar antes dos scripts e usa a mesma URL', () => {
  const html = ler('index.html');
  const preload = html.match(/<link rel="preload" as="image" href="([^"]+)"[^>]*>/);
  const imagem = html.match(/<div class="opening-landscape">\s*<img src="([^"]+)"/);
  assert.ok(preload && imagem);
  assert.equal(preload[1], imagem[1]);
  assert.ok(html.indexOf(preload[0]) < html.indexOf('js/app.js'));
  assert.ok(html.includes('id="seasons" data-view="0"'));
  const versao = new URL(preload[1], 'https://example.org/').searchParams.get('v');
  assert.ok(ler('js/recursos.js').includes("url.searchParams.set('v', '" + versao + "')"));
  assert.ok(ler('css/style.css').includes('data:image/webp;base64,'));
});
