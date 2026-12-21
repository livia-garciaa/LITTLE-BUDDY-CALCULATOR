# Uma conta por dentro do Little Buddy

## 1. Da tecla até o visor

Abra [index.html](../index.html) e busque por `data-value="8"`. Esse atributo informa qual número foi pressionado. O botão de multiplicar mostra ×, mas fornece `*` ao JavaScript.

Em [calculadora.js](../js/calculadora.js), procure `keypad.addEventListener`. Um único ouvinte atende o teclado inteiro. Ele procura o botão mais próximo do clique e chama `handle`. A partir daí, `digit` acrescenta um dígito, `operator` confirma um número e `update` atualiza o visor.

Experimente digitar **8 + 2 × 3** sem apertar igual. Abra o console do navegador e digite `Calculator.state` em cada etapa.

| Tecla | Parte confirmada em tokens | Número em edição em entry |
| --- | --- | --- |
| 8 | `[]` | `'8'` |
| + | `['8', '+']` | `null` |
| 2 | `['8', '+']` | `'2'` |
| × | `['8', '+', '2', '*']` | `null` |
| 3 | `['8', '+', '2', '*']` | `'3'` |

O valor fica em texto durante a digitação para preservar a vírgula e permitir apagar um caractere por vez. O código guarda o separador decimal como ponto. A função `numberText` mostra a vírgula na tela.

## 2. Por que o resultado é 14?

A função `equals` junta a parte confirmada ao último número e chama `evaluate`. Quando encontra o sinal de soma, o programa guarda o 8 em `total` e começa um novo termo com 2. A multiplicação transforma esse termo em 6. No fim, soma 8 e 6.

**Experimente** trocar o 3 por 5 e prever o resultado. Depois, faça `8 ÷ 0` e procure a mensagem de erro dentro de `evaluate`.

## 3. Do resultado à expressão do mascote

A calculadora dispara o evento `buddy:react` com uma emoção. Busque esse nome em [app.js](../js/app.js). A função `react` escolhe a fala, avisa o modelo 3D e, quando cabe, chama `particles`.

Em [mascotes.js](../js/mascotes.js), `down` inicia uma espera de 320 milissegundos. Se a pessoa arrastar antes desse tempo, o gesto gira o modelo. Se segurar, o mascote recebe carinho. Em `frame`, o código atualiza a inclinação, o sorriso e os olhos.

**Experimente** mudar uma frase de `falas.mori.pet` em `app.js`. Salve, recarregue e toque na Mori.

## 4. Desenhos e animação

Em [particulas.js](../js/particulas.js), `count` controla a quantidade e `duration` controla a duração em milissegundos. Um `offset` de 0.8 significa que o efeito chegou a 80% da duração. As cores estão no fim de [style.css](../css/style.css), nas regras `.effect`.

Em [fauna.js](../js/fauna.js), o desenho usa uma referência de 1280 por 720. A coordenada x cresce para a direita e y cresce para baixo. O galho fica perto de x = 164 e y = 99. A posição do corpo desconta a altura das pernas para que as patinhas encostem no galho.

A função `at` salva a posição atual antes de mover, girar ou redimensionar o desenho. A função `end` restaura o estado anterior. A minhoca fica no mesmo grupo da cabeça, então acompanha o bico. No ouriço, as patas são desenhadas antes de aplicar a respiração ao corpo.

**Experimente** mudar a velocidade de `sin(4 * t)` na variável `balanco`. Observe como o movimento muda sem deslocar o passarinho.

## 5. Revisão depois de uma alteração

- Confira se `8 + 2 × 3` resulta em 14 e se `1,5 + 2` resulta em 3,5.
- Digite 123 e apague uma vez. O visor deve mostrar 12.
- Faça uma divisão por zero e use AC para voltar a calcular.
- Visite os quatro mundos, desligue o som e troque de mascote.
- Teste o toque, o carinho contínuo e o giro. Confira se os desenhos somem ao voltar à seleção.
- Reduza a largura da janela e confira o teclado, as falas e a posição dos animais.

## 6. Como o som acompanha as telas

A função `show` em `js/app.js` envia o nome da faixa para `Som.abrir`. A abertura e a seleção usam a mesma faixa, `portal.mp3`. O mapa arquivos associa cada mundo à sua faixa. Para o mar, mizu-recife combina o original com a gravação de peixes. Um único elemento de áudio impede a sobreposição entre ambientes.

Em [audio.js](../js/audio.js), `efeito` escolhe os sons curtos de cada ação. A função `chamado` recebe duas frequências, duração, volume e, opcionalmente, atraso e posição estéreo. O volume sobe nos primeiros milissegundos e cai gradualmente para evitar estalos. Para experimentar, diminua um pouco a frequência da tecla e compare com o som de apagar.

Os sons dos animais usam arquivos separados com o prefixo fauna-. A função Som.fauna recebe o tempo de animação; evento seleciona o trecho e evita repetições no mesmo ciclo. O bando usa posicaoBando, que também orienta o desenho em fauna.js. O volume e a posição estéreo acompanham a visibilidade na tela. O ambiente do mar e a música da abertura continuam em seus arquivos próprios.

Em `ferramentas/preparar_audio.py` estão os filtros, a atenuação de ruído, a normalização e o crossfade que preparam as gravações reais. A função `estadoEsquilo(t)` em universos.js controla a fase e o pulso da mastigação; `mastigar` em audio.js usa esse mesmo relógio para disparar um estalo real no pico de cada mordida, dentro da fase em que a noz está junto à boca. A floresta das Fadas usa uma mixagem própria de cachoeira, riacho e copas; os coelhos, a cerva e a ave usam recortes separados. Em fadas.js, os animais têm âncoras independentes e a animação da água usa máscaras em universos.js. Em preparar_fadas_gelo.py ficam os filtros e transições da revisão atual. A cascata do Bosque preserva sua fonte e ganho, com junção de loop corrigida.

## Água, animais e som

Em `js/fauna.js`, `Floradas.voo(t)` calcula a posição do beija-flor usando os centros das flores da ilustração. As coordenadas se referem à grade de 1280 × 720. O desenho do pássaro e o som da visita usam a mesma posição.

Em `js/fadas.js`, `enquadrar` ajusta as posições à largura disponível. A função `preparar` separa a folha de ilustrações `assets/images/fada-clareira.webp` em peças de Canvas, armazenadas em memória para reaproveitar a cada quadro. A função `girar` define o ponto de articulação. Cada parte se move em torno do seu próprio eixo. Para experimentar, altere o ângulo da orelha do coelho e observe que a posição dos pés continua igual.

Em `js/universos.js`, `leitoNubi` delimita a água da pintura. A máscara vermelha indica a correnteza, a verde indica as quedas. O Bosque e a floresta da Nubi usam o mesmo programa WebGL. Se WebGL estiver indisponível, `rioSemWebGL` aplica a máscara ao desenho da Nubi em Canvas 2D. Os recortes de folhas são animados separadamente em `jardimLocal`.

Em Gelo, `posicaoBando(t, j)` informa onde cada ave está. A função `audioDaCena` descarta pontos fora da tela e atrás dos controles antes de enviar as posições ao áudio. As raposas alternam o chamado. A coruja acompanha o próprio ciclo.


## 7. Como observar o vento

Procure por `jardimLocal` em `js/universos.js`. Imagine uma samambaia presa à terra. O par `p.x, p.y` marca a raiz. O código move a origem do desenho até ali, gira a folha e restaura o sistema de coordenadas antes da próxima planta. A distância da raiz até a ponta é o alcance.

Experimente reduzir o limite da samambaia de 10,2 para 5 no código, usando ponto decimal. Recarregue a página e observe a ponta. Se mover o fundo junto, confira se `end()` continua logo depois do desenho de cada recorte.

## 8. Ferramentas opcionais

Os arquivos de áudio entregues já estão prontos. Para estudar a edição, use uma cópia da pasta, pois os scripts escrevem em `assets/sounds`. É preciso ter os originais, Python, NumPy, SciPy e FFmpeg.

1. `preparar_audio.py` prepara o Bosque e uma amostra intermediária de beija-flor. Lê MP3 nomeados pelo número do Freesound.
2. `preparar_fadas_gelo.py` prepara Fadas e Gelo. Lê a amostra do beija-flor e os arquivos externos `cascade.mp3`, `creek.mp3`, `trees.mp3`, `snow.mp3`, `fox-low.wav`, `owlmale.mp3`, `songbird.mp3`, `rabbitvoice.mp3`, `rabbit.mp3` e `deer.mp3`.
3. Passe a pasta dos originais como argumento de cada script. Depois, rode `python ferramentas/gerar.py` e confira os testes de arquivos.

Veja o [mapa das faixas por tela](GRAVACOES.md) e a [ficha de créditos](../CREDITOS-AUDIO.md).
