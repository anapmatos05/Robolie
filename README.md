# Robolie

**Jogo online:** https://anapmatos05.github.io/Robolie/

# Diário de Desenvolvimento – RoboLine

## Sessão 1 – 3 de dezembro de 2026

**Objetivo:** preparar o projeto e criar o menu inicial.

**Atividades realizadas:**
- Cloné o repositório do GitHub (`git clone`) para o computador.
- Usei o XAMPP e coloquei o projeto na pasta `htdocs`, para o servir em `http://localhost/Robolie/`.
- Criei a estrutura de pastas (`src`, `src/scenes`) e os ficheiros `index.html`, `main.js`, `MenuScene.js`, `InstructionsScene.js` e uma `GameScene.js` provisória.
- No `main.js` configurei o Phaser: tamanho 960×540, escala `FIT` (para Desktop e Mobile) e Arcade Physics sem gravidade.
- No menu usei `localStorage` para ler o recorde e criei botões clicáveis (rato/toque) e a tecla ENTER.

**Uso de IA:** Claude (Anthropic) para a estrutura base.

## Sessão 2 – 3 de dezembro de 2026

**Objetivo:** melhorar o aspeto do menu.

**Atividades realizadas:**
- Pedi um robô mais apelativo e menos quadrado e um fundo claro. Redesenhei o robô com `Graphics` e `fillRoundedRect`, com cabeça, olhos, antena e lagartas, e adicionei uma animação de flutuação com `tweens`.
- Criei botões com cantos redondos (desenhados com `Graphics`, com uma `Zone` por cima para receber os cliques).
- Defini uma paleta de cores (`COR`) e uma fonte (`FONTE`) partilhadas por todas as cenas.

**Uso de IA:** Claude para gerar o desenho do robô e dos botões. Fui eu que escolhi o estilo pretendido e, mais tarde, a cor final do fundo.

**Problemas:** (1) o menu continuava com o aspeto antigo, porque o `MenuScene.js` ainda tinha o código antigo; (2) o ecrã parecia ter "dois ecrãs", porque as faixas laterais da página tinham uma cor diferente da do jogo; (3) o `index.html` ficou sem a etiqueta `</style>`, o que fazia o navegador ler o resto da página como CSS.

**Solução:** substituí o ficheiro `MenuScene.js` pelo código novo; passei a pintar o fundo da página a partir do `main.js` com `document.body.style.backgroundColor = COR.fundo`, para a cor existir só num sítio; acrescentei o `</style>` em falta.

**Decisões:** achei desnecessário um ficheiro `cores.js` à parte, por isso juntei a paleta ao `main.js`; escolhi o tema azul-escuro para o jogo.

## Sessão 3 – 4 de dezembro de 2026

**Objetivo:** criar o armazém e o movimento do robô.

**Atividades realizadas:**
- Criei a classe `Robot` (estende `Phaser.Physics.Arcade.Sprite`), com a textura desenhada por código e corpo de colisão circular.
- Implementei os motores do robô: rotação com `←/→` (ou A/D) e aceleração com `↑/↓` (ou W/S), na direção em que o robô está virado.
- Implementei a derrapagem: a velocidade real aproxima-se da velocidade desejada consoante a "aderência".
- Construí o armazém com paredes e divisórias (`staticGroup`) e as colisões com Arcade Physics (sem travagem automática).

**Uso de IA:** Claude para gerar a classe `Robot` e a `GameScene` e explicar o uso de `delta`, `cos`/`sin` e do `staticGroup`. Testei e ajustei os valores de velocidade e aderência.

**Problemas:** o `index.html` tinha o `MenuScene.js` carregado duas vezes, depois de acrescentar o `Robot.js`.

**Solução:** apaguei a linha repetida e deixei cada script uma só vez, na ordem Phaser → classes → cenas → `main.js`.

**Decisões:** corpo de colisão circular, porque o corpo do Arcade Physics não roda com o sprite; usar `delta` para o movimento ser igual em qualquer computador.

## Sessão 4 – 4 de dezembro de 2026

**Objetivo:** caixas, garra e sistema de pontuação.

**Atividades realizadas:**
- Criei as classes `Caixa` e `Garra`.
- Implementei o **sensor de carga**: `garra.temCarga` indica se a garra está vazia ou com caixa, e o HUD mostra o estado.
- Com carga, o robô fica mais lento, roda mais devagar e derrapa mais nas curvas (`aplicarCarga`).
- Criei a Zona de Entrega com `Phaser.Geom.Rectangle` e a verificação `contains`; cada caixa entregue soma 100 pontos.
- Posição das caixas com aleatoriedade controlada: baralho (`Shuffle`) uma lista de locais livres e uso só alguns.

**Uso de IA:** Claude para gerar as classes e explicar `disableBody`/`enableBody`, `JustDown` e `Shuffle`. Testei no navegador e ajustei os valores.

**Problemas:**  Ao testar, reparei que a caixa agarrada atravessava as paredes e outras caixas; resolvido na Sessão 7.

**Decisões:** a garra é uma classe separada do robô; as caixas só contam se forem largadas dentro da zona de entrega.

## Sessão 5 – 4 de dezembro de 2026

**Objetivo:** tempo, obstáculos, sensores de vigilância e níveis.

**Atividades realizadas:**
- Criei o ficheiro `niveis.js` com os dados dos dois níveis (tempo, paredes, caixas, óleo e sensores), para a `GameScene` construir cada nível a partir dos dados.
- Criei a classe `Oleo`: ao passar por cima, a aderência do robô desce para 15% e ele derrapa.
- Criei a classe `Sensor`: cone de visão calculado com `cos`/`sin` e `Phaser.Geom.Triangle`; fica verde e passa a vermelho quando o robô entra. Há sensor fixo e sensor rotativo (oscilação com `Math.sin`).
- Cronómetro com limite de tempo; em alarme o tempo passa 3× mais depressa.
- Passagem do Nível 1 para o Nível 2 com `init(dados)`, mantendo a pontuação, e bónus de tempo.

**Uso de IA:** Claude para gerar o código e explicar a passagem de dados entre cenas e a deteção por triângulo. Testei os níveis e ajustei tempos e posições.

**Problemas:** limitação conhecida: os cones não são bloqueados pelas paredes.

**Decisões:** níveis definidos por dados; deteção do robô por triângulo geométrico; óleo detetado por distância ao centro.

## Sessão 6 – 4 de dezembro de 2026

**Objetivo:** sons, ecrã de resultados e animação do robô.

**Atividades realizadas:**
- Criei a classe `Sons`, que sintetiza os efeitos sonoros com a Web Audio API (garra, entrega, derrapagem, alarme, nível concluído e falhanço), sem ficheiros de áudio.
- Criei a `GameOverScene` (Game Over / Jogo completo, score, recorde e botões Jogar Novamente e Menu).
- Transformei o robô numa spritesheet de 4 frames com a animação `rodar` (lagartas a mexer), que só corre quando o robô se mexe.

**Uso de IA:** Claude para gerar o código e explicar osciladores, ganho e animações. Testei os sons e a animação.

**Problemas:** o navegador dava o erro "404 Not Found" no `GameOverScene.js` e a seguir "GameOverScene is not defined".

**Solução:** o ficheiro não estava na pasta `src/scenes`; ao colocá-lo no sítio certo, os dois erros desapareceram.

**Decisões:** sons gerados por código (originais, sem necessidade de créditos).

## Sessão 7 – 6 de dezembro de 2026

**Objetivo:** usar o Phaser em local e corrigir as colisões da caixa agarrada.

**Atividades realizadas:**
- Descarreguei o `phaser.min.js` e coloquei-o na raiz do projeto; no `index.html` troquei a CDN pelo ficheiro local, para o jogo funcionar sem depender de um site externo.
- Enviei as alterações para o GitHub (`git add`, `git commit`, `git push`).
- Corrigi a caixa agarrada, que atravessava paredes e outras caixas: a cada frame, o método `atualizar()` da `Garra` compara o retângulo da caixa com o de cada parede e de cada outra caixa e, se houver sobreposição, empurra o robô para trás pelo eixo de menor sobreposição.

**Uso de IA:** Claude para sugerir a solução da colisão e explicar o método da sobreposição por eixo. Testei no jogo.

**Problemas:** (1) o `git push` foi rejeitado ("fetch first"), porque o GitHub tinha alterações que o computador não tinha; (2) a caixa agarrada atravessava paredes e outras caixas, porque durante o transporte a sua física está desligada.

**Solução:** (1) `git pull --rebase` seguido de `git push`; (2) verificação de sobreposição em cada frame, com o robô a recuar, como descrito acima.

**Decisões:** corrigir a posição do robô em vez de ligar outra vez a física da caixa, para manter o controlo da garra simples.

## Sessão 8 – 6 de dezembro de 2026

**Objetivo:** fazer o jogo funcionar no telemóvel (Mobile).

**Atividades realizadas:**
- Criei a classe `ControlosToque`, com botões no ecrã (◀ ▶ ▲ ▼ e GARRA) que só aparecem em ecrãs táteis e alimentam o mesmo sistema de controlo do robô que o teclado.
- Publiquei o jogo com o **GitHub Pages** (Settings → Pages, ramo `main`, pasta raiz), para o abrir no telemóvel em https://anapmatos05.github.io/Robolie/.
- Testei no telemóvel e transformei o jogo numa **web app instalável (PWA)**: criei o `manifest.json` (nome, ícones, ecrã inteiro e orientação horizontal), o `sw.js` (service worker que guarda o jogo em cache, com a estratégia "rede primeiro") e os ícones da app (robô do jogo), e liguei tudo no `index.html`.

**Uso de IA:** Claude para gerar os controlos de toque, o manifesto, o service worker e os ícones, e para explicar como funcionam. Testei no telemóvel.

**Problemas:** (1) com o telemóvel na horizontal, a barra do endereço do navegador ocupava espaço e o jogo ficava sem espaço para usar os botões; (2) o `git push` voltou a ser rejeitado ("fetch first").

**Solução:** (1) instalar o jogo como app, que abre em ecrã inteiro e na horizontal, sem a barra do navegador; (2) `git pull --rebase` seguido de `git push`.

**Decisões:** usar uma PWA em vez de forçar o ecrã inteiro por código (foi ideia minha, por ser mais simples e dar o mesmo resultado); botões de toque próprios em vez de um plugin.
