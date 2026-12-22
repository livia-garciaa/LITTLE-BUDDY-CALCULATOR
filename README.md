<div align="center">

<a href="https://github.com/livia-garciaa"><img src="https://raw.githubusercontent.com/livia-garciaa/livia-garciaa/main/limen-banner.png" width="560" alt="LIMEN · Lab Criativo"></a>

# ✦ LITTLE BUDDY CALCULATOR ✦

Quatro universos encantados, quatro companheiros e uma maneira mais leve de fazer contas.

**LIMEN · Lab Criativo** &nbsp;·&nbsp; Calculadora interativa &nbsp;·&nbsp; 2026

[**✧ Acessar o projeto**](https://livia-garciaa.github.io/LITTLE-BUDDY-CALCULATOR/) &nbsp;·&nbsp; [**Ver código-fonte**](https://github.com/livia-garciaa/LITTLE-BUDDY-CALCULATOR/tree/main) &nbsp;·&nbsp; [**Baixar ZIP**](https://github.com/livia-garciaa/LITTLE-BUDDY-CALCULATOR/archive/refs/heads/main.zip)

<a href="https://livia-garciaa.github.io/LITTLE-BUDDY-CALCULATOR/docs/apresentacao/demonstracao.mp4"><img src="docs/apresentacao/preview.jpg" width="850" alt="Bosque encantado · Mori"></a>

[▶ Assistir à demonstração (até 10 s · Full HD)](https://livia-garciaa.github.io/LITTLE-BUDDY-CALCULATOR/docs/apresentacao/demonstracao.mp4) · [Arquivo MP4](docs/apresentacao/demonstracao.mp4)

<sub>Captura do projeto em execução · Full HD (1920 × 1080) · Demonstração sem áudio</sub>

</div>

## ✧ Os quatro universos

<table align="center">
<tr><td align="center"><a href="docs/apresentacao/fadas.jpg"><img src="docs/apresentacao/fadas.jpg" alt="Fadas · Nubi" width="420"></a><br><sub>Fadas · Nubi</sub></td><td align="center"><a href="docs/apresentacao/mares.jpg"><img src="docs/apresentacao/mares.jpg" alt="Mares · Mizu" width="420"></a><br><sub>Mares · Mizu</sub></td></tr>
<tr><td align="center"><a href="docs/apresentacao/bosque.jpg"><img src="docs/apresentacao/bosque.jpg" alt="Bosque Encantado · Mori" width="420"></a><br><sub>Bosque Encantado · Mori</sub></td><td align="center"><a href="docs/apresentacao/gelo.jpg"><img src="docs/apresentacao/gelo.jpg" alt="Gelo · Drackar" width="420"></a><br><sub>Gelo · Drackar</sub></td></tr>
</table>

<details>
<summary>✧ Tela de seleção</summary>
<br>
<div align="center"><a href="docs/apresentacao/selecao.jpg"><img src="docs/apresentacao/selecao.jpg" alt="Seleção dos quatro universos" width="850"></a></div>
</details>

---

## Como abrir

Extraia o ZIP, abra a pasta **LITTLE BUDDY CALCULATOR** e dê dois cliques em `index.html`. No VS Code, use **Arquivo → Abrir Pasta** para ver o projeto inteiro. O uso normal dispensa instalação e internet.

- Clique nas teclas ou use os números do teclado. Vírgula e ponto separam os decimais.
- Enter calcula, Backspace apaga um caractere e Esc limpa. A tecla % divide o valor atual por 100.
- Toque no mascote para fazer carinho. Segure por um instante e deslize para continuar. Para girar, arraste imediatamente.
- O botão de som controla a música da abertura e seleção, os ambientes e os efeitos de toque. Caso o navegador restrinja a reprodução automática, toque em **Ativar som**. Ao entrar num universo, o ambiente muda para o cenário escolhido. A escolha fica salva quando o navegador permite.
- O navegador usa WebGL para os modelos 3D. Se esse recurso estiver indisponível, exibe ilustrações com interações simplificadas. A preferência do sistema por menos movimento também reduz os efeitos.

## ✧ Estrutura do projeto

Comece por `index.html`, depois leia `js/calculadora.js` para acompanhar a lógica das operações. As interações, animações, modelos e sons estão em módulos separados.

| Arquivo | Função |
| --- | --- |
| [index.html](index.html) | Telas, botões, visor e ordem dos scripts |
| [css/style.css](css/style.css) | Temas, formatos das teclas, efeitos e adaptação ao celular |
| [js/calculadora.js](js/calculadora.js) | Números, operadores, prioridade e erros |
| [js/app.js](js/app.js) | Navegação, mensagens, áudio e ações |
| [js/audio.js](js/audio.js) | Música do portal, sons ambientes, efeitos e controle de volume |
| [js/particulas.js](js/particulas.js) | Quantidade, trajetórias e duração dos desenhos |
| [js/mascotes.js](js/mascotes.js) | Toque, rotação e expressões |
| [js/modelos.js](js/modelos.js) | Construção dos quatro modelos em Three.js |
| [js/fauna.js](js/fauna.js) | Pássaros, ouriço, borboletas, coruja e cavalos-marinhos |
| [js/fadas.js](js/fadas.js) | Desenhos articulados de animais e movimentos da floresta da Nubi |
| [js/universos.js](js/universos.js) | Cenários, água, luz, folhas, raposas, esquilo, tartaruga e peixes |
| [js/recursos.js](js/recursos.js) | Caminhos das imagens e dos sons |

## Recursos e publicação

As ilustrações estão em `assets/images` e os sons em `assets/sounds`. A biblioteca Three.js e sua licença ficam em `vendor`. Só ao abrir pelo disco, o arquivo `gerado/imagens.js` permite usar as texturas e efeitos sonoros curtos localmente por duplo clique. Evite editar esse arquivo à mão.

Ao trocar uma imagem WebP ou um arquivo fauna-*.mp3, execute `python ferramentas/gerar.py` na raiz com Python 3. O comando atualiza as imagens incorporadas e cria uma versão independente em `dist/Little-Buddy.html`. No Windows, também é possível usar `py ferramentas/gerar.py`. Depois de mudar o código, abra o próprio `index.html` para testar. Execute o gerador novamente para atualizar a cópia independente.

O projeto já está publicado pelo [GitHub Pages](https://livia-garciaa.github.io/LITTLE-BUDDY-CALCULATOR/). Para atualizar, mantenha `index.html` na raiz junto de `assets`, `css`, `js`, `gerado` e `vendor`. Preserve os nomes e as maiúsculas. Mantenha a pasta oculta `.git` do seu repositório local. Ela guarda o histórico e fica fora deste pacote.

## Créditos

Consulte a [licença de Lívia Garcia](LICENSE.txt) e a [licença do Three.js](vendor/LICENSE-three.txt).

A [ficha de áudio](CREDITOS-AUDIO.md) reúne a origem das faixas, os créditos das gravações e as condições de uso registradas.

## Testes

Para conferir as contas e os arquivos do projeto, execute `node --test testes/calculadora.cjs testes/arquivos.cjs`. O navegador não precisa de Node.js para abrir a calculadora.

Os testes também são executados automaticamente em cada atualização da branch `main` e em pull requests pelo [GitHub Actions](https://github.com/livia-garciaa/LITTLE-BUDDY-CALCULATOR/actions).

## Imagens e demonstração

As capturas e o vídeo de apresentação ficam em `docs/apresentacao/`, separados dos arquivos utilizados pela calculadora.
