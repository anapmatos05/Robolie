// =====================================================================
// MenuScene – Ecrã inicial
// Fundo com "chão de armazém", robô arredondado que flutua,
// título em duas linhas e botões com cantos redondos.
// =====================================================================

class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const { width, height } = this.scale;

    // O fundo é desenhado primeiro, para ficar POR TRÁS de tudo o resto
    this.desenharFundo(width, height);

    // --- RECORDE ---------------------------------------------------
    const recorde = Number(localStorage.getItem(CHAVE_RECORDE)) || 0;
    this.add.text(width - 24, 20, 'RECORDE: ' + String(recorde).padStart(5, '0'), {
      fontFamily: FONTE, fontSize: '18px', fontStyle: 'bold', color: COR.textoSuave
    }).setOrigin(1, 0);

    // --- TÍTULO (duas linhas: nome do jogo + subtítulo) -------------
    this.add.text(width / 2, 72, 'ROBOLINE', {
      fontFamily: FONTE, fontSize: '64px', fontStyle: 'bold', color: COR.destaque
    }).setOrigin(0.5);

    this.add.text(width / 2, 124, 'RESGATE NO ARMAZÉM', {
      fontFamily: FONTE, fontSize: '24px', fontStyle: 'bold', color: COR.texto
    }).setOrigin(0.5);

    // --- ROBÔ ------------------------------------------------------
    this.desenharRobo(width / 2, 280);

    // --- BOTÕES ----------------------------------------------------
    // 4.º parâmetro: true = botão principal (azul cheio), false = secundário (branco)
    this.criarBotao(width / 2 - 130, 430, 'JOGAR', true, () => this.scene.start('GameScene'));
    this.criarBotao(width / 2 + 130, 430, 'INSTRUÇÕES', false, () => this.scene.start('InstructionsScene'));

    // --- DICA ------------------------------------------------------
    this.add.text(width / 2, height - 36,
      'Pressione [ENTER] para Jogar ou clique para selecionar.', {
        fontFamily: FONTE, fontSize: '15px', color: COR.textoSuave
      }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('GameScene'));
  }

  // Desenha uma grelha subtil que lembra o chão de um armazém.
  desenharFundo(width, height) {
    // Graphics = objeto onde desenhamos formas com código (linhas, círculos, etc.)
    const g = this.add.graphics();
    g.lineStyle(1, COR.grelha, 1); // espessura 1, cor da paleta, opacidade total

    // Linhas verticais a cada 48 píxeis
    for (let x = 0; x <= width; x += 48) {
      g.lineBetween(x, 0, x, height);
    }
    // Linhas horizontais a cada 48 píxeis
    for (let y = 0; y <= height; y += 48) {
      g.lineBetween(0, y, width, y);
    }
  }

  // Desenha o robô arredondado. As coordenadas dentro do desenho são
  // relativas ao centro do robô (0,0); o objeto é depois colocado em (x, y).
  desenharRobo(x, y) {
    // Sombra no chão (fica parada, enquanto o robô flutua por cima)
    const sombra = this.add.graphics();
    sombra.fillStyle(0x000000, 0.2);         // preto com 20% de opacidade
    sombra.fillEllipse(x, y + 100, 200, 22); // elipse achatada

    // Graphics já posicionado em (x, y)
    const r = this.add.graphics({ x: x, y: y });

    // Lagartas: retângulo muito arredondado (raio 20 = metade da altura 40)
    r.fillStyle(0x2f3b52, 1);
    r.fillRoundedRect(-95, 45, 190, 40, 20);

    // Rodas: círculos por cima das lagartas (forEach repete para cada posição)
    r.fillStyle(0x5b6b87, 1);
    [-60, -20, 20, 60].forEach(px => r.fillCircle(px, 65, 13));
    r.fillStyle(0xdfe7f3, 1);
    [-60, -20, 20, 60].forEach(px => r.fillCircle(px, 65, 5));

    // Braço mecânico (desenhado antes do corpo, para sair "de dentro" dele)
    r.fillStyle(0x94a3b8, 1);
    r.fillRoundedRect(70, 5, 60, 14, 7);

    // Garra: uma barra vertical + duas pinças, em laranja
    r.fillStyle(0xffb02e, 1);
    r.fillRoundedRect(122, -8, 9, 40, 4);
    r.fillRoundedRect(122, -8, 28, 9, 4);
    r.fillRoundedRect(122, 23, 28, 9, 4);

    // Corpo azul com cantos bem redondos + reflexo de luz no topo
    r.fillStyle(0x3b82f6, 1);
    r.fillRoundedRect(-80, -35, 160, 90, 28);
    r.fillStyle(0xffffff, 0.25);
    r.fillRoundedRect(-68, -28, 136, 20, 10);

    // Luzes indicadoras (verde e amarela)
    r.fillStyle(0x4ade80, 1);
    r.fillCircle(-45, 38, 5);
    r.fillStyle(0xfacc15, 1);
    r.fillCircle(-28, 38, 5);

    // Cabeça: branca com contorno
    r.fillStyle(0xffffff, 1);
    r.fillRoundedRect(-50, -72, 100, 48, 18);
    r.lineStyle(3, 0x2f3b52, 1);
    r.strokeRoundedRect(-50, -72, 100, 48, 18);

    // Olhos (com um pequeno brilho branco)
    r.fillStyle(0x2f3b52, 1);
    r.fillCircle(-20, -48, 8);
    r.fillCircle(20, -48, 8);
    r.fillStyle(0xffffff, 1);
    r.fillCircle(-17, -51, 3);
    r.fillCircle(23, -51, 3);

    // Antena com bolinha vermelha
    r.lineStyle(4, 0x2f3b52, 1);
    r.lineBetween(0, -72, 0, -90);
    r.fillStyle(0xff6b6b, 1);
    r.fillCircle(0, -96, 6);

    // Animação: o robô sobe e desce suavemente, para sempre
    this.tweens.add({
      targets: r,
      y: y - 8,              // sobe 8 píxeis
      duration: 1200,        // em 1,2 segundos
      yoyo: true,            // e volta ao ponto de partida
      repeat: -1,            // -1 = repete infinitamente
      ease: 'Sine.easeInOut' // movimento suave
    });
  }

  // Botão com cantos redondos.
  // Um Graphics não é "clicável" de forma simples, por isso usamos:
  //  - Graphics para o ASPETO (sombra + forma)
  //  - Zone (área invisível) por cima, para detetar rato/toque
  criarBotao(x, y, texto, primario, acao) {
    const w = 220, h = 56;
    const g = this.add.graphics();

    // Função que (re)desenha o botão; "hover" muda a cor quando o rato está por cima
    const desenhar = (hover) => {
      g.clear(); // apaga o desenho anterior

      // Sombra suave por baixo
      g.fillStyle(0x000000, 0.25);
      g.fillRoundedRect(x - w / 2, y - h / 2 + 5, w, h, h / 2);

      if (primario) {
        // Botão principal: azul cheio
        g.fillStyle(hover ? 0x2563eb : 0x3b82f6, 1);
        g.fillRoundedRect(x - w / 2, y - h / 2, w, h, h / 2);
      } else {
        // Botão secundário: branco com contorno azul
        g.fillStyle(hover ? 0xdbeafe : 0xffffff, 1);
        g.fillRoundedRect(x - w / 2, y - h / 2, w, h, h / 2);
        g.lineStyle(3, 0x3b82f6, 1);
        g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, h / 2);
      }
    };
    desenhar(false);

    // O botão principal tem texto branco (fundo azul);
    // o secundário tem texto azul-escuro (fundo branco).
    this.add.text(x, y, texto, {
      fontFamily: FONTE, fontSize: '22px', fontStyle: 'bold',
      color: primario ? '#ffffff' : '#1d4ed8'
    }).setOrigin(0.5);

    // Zona invisível com o mesmo tamanho do botão, que recebe os eventos
    const zona = this.add.zone(x, y, w, h).setInteractive({ useHandCursor: true });
    zona.on('pointerover', () => desenhar(true));
    zona.on('pointerout', () => desenhar(false));
    zona.on('pointerdown', acao);
  }
}