# Little Buddy — LIMEN Lab Criativo

**Projeto 001 do LIMEN.** Uma calculadora interativa que transforma operações matemáticas em uma visita a pequenos universos fantásticos, cada um acompanhado por uma criatura 3D com personalidade própria.

## Experiência

O projeto é dividido em três telas:

1. **Portal de entrada:** apresenta o Little Buddy, traz pequenas ilustrações vetoriais dos quatro mascotes e convida a pessoa a começar.
2. **Seleção de dimensões:** permite escolher entre quatro mundos.
3. **Dimensão escolhida:** abre a calculadora, o mascote 3D, as reações, as brincadeiras e as opções de aparência daquele universo.

## Dimensões e mascotes

| Dimensão | Mascote | Identidade |
| --- | --- | --- |
| Fadas | Nubi | Lavanda, lilás, azul, flores e pequenas criaturas mágicas. |
| Oceano | Mizu* | Turquesa, azul, bolhas, corais e vida marinha. |
| Bosque | Mori* | Verde, musgo, folhas, cogumelos e vagalumes. |
| Sombria | Drackar | Preto, azul-noturno, cristais, névoa e chamas azuis. |

*Mizu e Mori estão como nomes de trabalho nesta versão e podem ser renomeados durante a revisão do projeto.*

Cada mascote tem uma aparência 3D, expressões, falas, reações aos cálculos e uma interação temática própria:

- **Nubi:** chuva de corações.
- **Mizu:** bolhas dançantes.
- **Mori:** flores e folhas crescendo.
- **Drackar:** partículas e chamas azuis.

Os cenários também recebem pequenos elementos animados relacionados à dimensão selecionada.

## Funcionalidades

- Calculadora com adição, subtração, multiplicação e divisão.
- Porcentagem, inversão de sinal, vírgula decimal, apagar e limpar.
- Suporte ao teclado do computador.
- Mensagens contextuais para contas simples, grandes e números muito altos.
- Reações específicas para erros e resultados.
- Confetes e fogos de artifício ao concluir cálculos.
- Interação lúdica individual para cada mascote, com efeitos que partem da posição do personagem.
- Arrastar o mascote com mouse ou toque para observar sua rotação em 360°; botão para executar uma volta completa.
- Toque direto no personagem para receber uma reação, além do botão de carinho.
- Cenografia temática animada distribuída pelo fundo e pelos dois painéis de cada dimensão.
- Halo luminoso e efeitos de ambiente adaptados à paleta de cada universo.
- Quatro paletas por dimensão: Original, Quentes, Frias e Pastel, com mudanças visíveis na interface, no ambiente e no personagem 3D.
- Identidade visual neutra e independente nas telas de entrada e seleção, sem herdar a paleta do último universo visitado.
- Interface responsiva para computador e celular.
- Ilustrações vetoriais próprias dos quatro mascotes na tela inicial, sem depender de imagens externas.
- Personagens 3D criados proceduralmente com Three.js.

## Tecnologias

- **HTML5:** estrutura das telas e componentes.
- **CSS3:** identidade visual, responsividade, cenários e animações.
- **JavaScript:** navegação, lógica da calculadora, personalização e interações.
- **Three.js:** renderização dos mascotes em 3D.

## Como executar

1. Abra a pasta `Little-Buddy-Calculato` no Visual Studio Code.
2. Inicie a página com um servidor local, por exemplo, a extensão **Live Server**.
3. Acesse o endereço local aberto pelo Live Server.

É necessária uma conexão com a internet para carregar o Three.js pelo jsDelivr e as fontes do Google Fonts. O projeto não usa um processo de instalação de dependências: o HTML, CSS e JavaScript são executados diretamente no navegador.

O navegador precisa ter suporte a WebGL para renderizar os mascotes em 3D.

## Estrutura

```text
Little-Buddy-Calculato/
├── index.html
├── style.css
├── script.js
├── README.md
├── .gitignore
└── assets/
    ├── images/
    ├── models/
    └── sounds/
```

## Autoria e uso

Criado por **Lívia Garcia**, sob a identidade **LIMEN Lab Criativo**. O projeto inclui um aviso de direitos autorais e uma permissão limitada para visualização, download e execução local para avaliação pessoal e estudo não comercial. Consulte `LICENSE.txt` antes de reutilizar qualquer parte.

Atenção: um repositório público no GitHub pode ser visualizado e receber forks por outros usuários conforme os Termos de Serviço do GitHub. Um aviso de direitos autorais não impede cópias técnicas nem substitui o registro formal. O código e os elementos autorais originais são protegidos pela legislação aplicável, mas ideias genéricas e métodos, por si só, não são protegidos por direito autoral.

## Próximas etapas

- Revisar os quatro personagens e seus detalhes visuais.
- Refinar as falas e as reações após testes de uso.
- Revisar acessibilidade, responsividade e desempenho.
- Avaliar o registro do programa de computador e da marca, conforme a estratégia da criadora.
- Registrar a evolução do projeto no GitHub.

---

Criado com imaginação por **Lívia Garcia · LIMEN Lab Criativo**.


## Áudio por dimensão

As trilhas e os efeitos sonoros são sintetizados em tempo real com a Web Audio API. O portal inicial tenta iniciar sua música original assim que a aplicação é carregada. A tela de seleção de dimensões permanece silenciosa e não exibe controle de áudio. Cada dimensão tem uma composição realmente diferente em ritmo, andamento, timbre e arranjo: Nubi usa uma valsa mágica com arpejos; Mizu, um balanço aquático em 6/8 com glissandos de bolhas; Mori, uma melodia folk em 4/4 com cordas dedilhadas e batidas suaves; e Drackar, uma fantasia sombria em meio-tempo com pedal grave e sinos distantes. Os efeitos de botões, resultados e interações também mudam conforme o mascote. O controle “Som ligado” fica no rodapé, no canto inferior direito das telas com música, e silencia apenas a trilha; os efeitos interativos permanecem ativos. **Limitação de navegador:** a aplicação solicita autoplay na entrada, mas navegadores como Chrome, Safari e Firefox podem bloquear áudio audível até uma primeira interação do visitante. Quando isso acontece, a música começa após a primeira interação permitida pelo navegador. Não há arquivos de áudio de terceiros no projeto.

## Assinatura da autora

A marca LIMEN permanece limpa no cabeçalho. A assinatura manuscrita “Lívia Garcia” aparece uma única vez no rodapé geral, para evitar repetição de marcas d’água.


## Atualização 2.6 — trilhas distintas por dimensão

- A música original do portal inicial foi preservada.
- A tela de seleção das dimensões agora fica silenciosa.
- Nubi recebeu uma valsa mágica em 3/4 com arpejos cintilantes.
- Mizu recebeu um balanço aquático em 6/8 com bolhas ascendentes.
- Mori recebeu uma melodia folk em 4/4 com cordas dedilhadas e batidas suaves.
- Drackar recebeu uma trilha dark fantasy em meio-tempo, com pedal grave e sinos distantes.
- As quatro composições usam estruturas rítmicas, timbres e arranjos distintos; não são apenas transposições da mesma música.
- O controle de música continua no canto inferior direito do rodapé.

## Atualização 2.7

- A trilha original do portal é solicitada automaticamente ao carregar a aplicação.
- A tela de seleção permanece silenciosa e agora oculta o botão de música.
- O controle de música continua disponível no portal inicial e dentro das dimensões.
- O autoplay audível depende da política do navegador; quando bloqueado, a trilha começa após a primeira interação permitida.


## Revisão técnica — versão 2.7.1

- Corrigido o atalho de teclado da calculadora para continuar funcionando mesmo quando um botão permanece em foco após um clique.
- Adicionado tratamento de falha de renderização 3D: quando o navegador não consegue criar o contexto WebGL 2, a aplicação apresenta uma mensagem de fallback em vez de interromper a tela.
- Reforçado o recorte horizontal do documento para evitar rolagem lateral causada por elementos decorativos nas telas menores.
- Revisados os fluxos de navegação, paletas, decoração, ações dos mascotes e principais operações da calculadora.
