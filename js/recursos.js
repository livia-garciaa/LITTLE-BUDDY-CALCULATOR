// O Canvas e os sons curtos precisam de recursos incorporados ao abrir por duplo clique.
// Em um servidor, o navegador lê os arquivos diretamente da pasta assets.
function asset(name) {
  if (typeof embeddedWorlds !== 'undefined' && embeddedWorlds[name]) return embeddedWorlds[name];
  const folder = name.endsWith('.mp3') ? 'sounds' : 'images';
  // URLs absolutas evitam resolver imagens relativas dentro de css/style.css.
  const url = new URL('assets/' + folder + '/' + name, document.baseURI);
  if (name === 'Nubi.webp') url.searchParams.set('v', 'abertura-r6');
  else if (name.startsWith('fada-')) url.searchParams.set('v', 'jardim-r5');
  return url.href;
}
