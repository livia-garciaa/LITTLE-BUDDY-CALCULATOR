# Revisão de 21 de dezembro de 2026

O projeto funciona nos cenários testados. Antes de publicar, consulte [as pendências de áudio](../CREDITOS-AUDIO.md) e confira se há registros da origem das artes. A licença de uso pessoal cobre a parte autoral do projeto. Cada recurso externo mantém suas próprias condições.

## O que mudou

- O número que você digita pode ter 14 algarismos. Antes, somar zero a `12345678901234` devolvia `12345678901200`. A conversão do resultado agora preserva esse exemplo. O cálculo continua usando números de ponto flutuante e pode arredondar resultados longos.
- Ao voltar da calculadora, o foco retorna ao cartão escolhido. Quem usa Tab e Enter consegue acionar o botão selecionado. Depois de digitar uma conta, Enter calcula.
- Cada mundo começa assim que recebe a própria imagem. Atrasos nas outras imagens não travam a cena. O arquivo de recursos incorporados só é solicitado ao abrir a pasta pelo disco.
- Na floresta da Nubi, o vento atua sobre os contornos já separados da pintura. Folhas pendentes, samambaias e hastes têm limites diferentes. Os pontos de apoio continuam fixos. As cortinas reiniciam na entrada, sem ficar abrindo e fechando durante a visita.
- Sem WebGL, os mascotes usam os desenhos 2D. O giro automático respeita a preferência de movimento reduzido. O som desligado evita carregar novas amostras de fauna ao trocar de mundo.
- O preparo do áudio do Bosque deixou de gerar versões antigas de Fadas e Gelo. Os arquivos de som em uso foram preservados.

## Como conferir

Com Node.js recente, execute na raiz:

```sh
node --test testes/calculadora.cjs testes/arquivos.cjs
```

São 22 casos da calculadora e três verificações de arquivos. Estas últimas conferem os caminhos, as cópias locais e a presença dos avisos de licença. Não verificam direitos de uso.

| Teste no Chromium | Resultado |
| --- | --- |
| 1366 × 768, WebGL por software | Quatro cenários, modelos 3D, controles e resultado 14 para 8 + 2 × 3 |
| 390 × 844, sem WebGL | Quatro cenários, desenhos alternativos e a mesma conta |
| 1024 × 720, servidor local, arquivo local e HTML independente | Quatro mundos e resultado 3,5 para 1,5 + 2 em cada modo |
| Bloqueio da imagem de Mares | A cena das Fadas continuou animada, com o controle de som funcional |
| Mudança de largura em Fadas | Sem rolagem horizontal a 320, 390, 768 e 1024 pixels |

Houve comparação de quadros em momentos diferentes e verificação do relógio de animação. Não reproduzi a parada dos animais nos testes curtos. Falta checar sessões longas e o consumo de bateria num celular físico. O carregamento das faixas foi testado, mas a mixagem ainda merece uma escuta com fones e no alto-falante do celular.

## Antes de enviar pelo GitHub Desktop

1. Guarde uma cópia da sua pasta atual. Mantenha a pasta oculta `.git` no repositório local.
2. Copie o conteúdo da pasta revisada para a raiz que já contém `index.html`. Evite criar uma segunda pasta com o mesmo nome dentro dela.
3. Uma cópia por cima deixa arquivos antigos no disco. Se ainda estiverem presentes e sem alterações próprias, remova apenas `script.js` e `style.css` da raiz e os arquivos `fauna-bando.mp3`, `fauna-raposa-1.mp3` e `fauna-raposa-2.mp3` de `assets/sounds`. Mantenha `css/style.css`, os quatro trechos numerados do bando e `fauna-raposa-suave.mp3`.
4. Confira os arquivos novos no GitHub Desktop. Entre eles estão `js/fadas.js`, `assets/images/fada-clareira.webp` e `assets/images/fada-ave.webp`. Mantenha os avisos em `vendor`, `CREDITOS-AUDIO.md` e `LICENSE.txt`.
5. Confira os direitos de uso dos arquivos novos e antigos antes de enviar. Alterar a pasta atual não apaga versões já registradas no histórico.
