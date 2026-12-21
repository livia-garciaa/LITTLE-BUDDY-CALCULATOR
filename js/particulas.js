// O desenho recebe uma borda clara e outra escura para aparecer em todos os cenários.
function particles(kind, love = false, point = null) {
  if (paused) return;
  const layer = byId('celebration');
  if (!point) layer.replaceChildren();
  if (layer.childElementCount >= 36) return;
  const box = byId('mascot-stage').getBoundingClientRect();
  const x = point?.x ?? box.left + box.width / 2;
  const y = point?.y ?? box.top + box.height * 0.46;
  const count = point ? 1 : love ? 8 : 14;
  const unit = Math.min(1, box.width / 300 + 0.14);
  for (let i = 0; i < count; i++) {
    const particle = document.createElement('span');
    particle.className = 'effect ' + kind;
    particle.innerHTML = icon(kind);
    const size = unit * (love ? 21 + Math.random() * 6 : 25 + Math.random() * 11);
    const side = i % 2 === 0 ? 1 : -1;
    const angle = ((i + Math.random() * 0.35) * Math.PI * 2) / count;
    const radius = unit * (100 + Math.random() * 61);
    // Os corações sobem em dois leques, deixando os olhos do mascote livres.
    const faixa = Math.floor(i / 2);
    const dx = love ? side * unit * (point ? 22 : 58 + faixa * 29) : Math.cos(angle) * radius;
    const dy = love ? -unit * (point ? 98 : 146 - faixa * 35) : Math.sin(angle) * radius - 26;
    const startX = x - size / 2 + (point ? 0 : dx * 0.35);
    const startY = y - size / 2 + (point ? 0 : dy * 0.22);
    Object.assign(particle.style, {
      width: size + 'px',
      height: size + 'px',
      left: startX + 'px',
      top: startY + 'px',
    });
    layer.append(particle);
    // A opacidade só cai no último quinto da trajetória.
    const animation = particle.animate(
      [
        { opacity: 0, transform: 'scale(.45)' },
        { offset: 0.09, opacity: 1, transform: 'scale(1.09)' },
        {
          offset: 0.8,
          opacity: 1,
          transform: `translate(${dx * 0.8}px,${dy * 0.8}px) rotate(${side * 15}deg) scale(1)`,
        },
        {
          opacity: 0,
          transform: `translate(${dx}px,${dy}px) rotate(${side * 26}deg) scale(.78)`,
        },
      ],
      { duration: point ? 1150 : 1750, delay: point ? 0 : i * 37, fill: 'both' },
    );
    animation.onfinish = () => particle.remove();
  }
}
