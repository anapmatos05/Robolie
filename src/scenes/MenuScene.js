// =====================================================================
// MenuScene – Ecrã inicial
// Mostra o título, o RECORDE, uma ilustração do robô e os botões
// JOGAR e INSTRUÇÕES (por rato/toque ou com a tecla ENTER).
// =====================================================================

class MenuScene extends Phaser.Scene {
  constructor() {
    // O texto aqui é o "nome" da cena; é o que usamos em this.scene.start('...')
    super('MenuScene');
  }

  // create() corre UMA vez quando a cena arranca
  create() {
    // Largura e altura do jogo (960 x 540), para posicionar tudo relativamente
    const { width, height } = this.scale;

    // --- RECORDE ---------------------------------------------------
    // Lê o recorde guardado. Se não existir, getItem devolve null e usamos 0.
    const recorde = Number(localStorage.getItem(CHAVE_RECORDE)) || 0;

    // padStart(5, '0') escreve o número com 5 dígitos: 120 -> "00120"
    this.add.text(width - 24, 20, 'RECORDE: ' + String(recorde).padStart(5, '0'), {
      fontFamily: 'monospace', fontSize: '18px', color: '#9aa7bd'
    }).setOrigin(1, 0); // origem (1,0) = alinhado pelo canto superior direito

    // --- TÍTULO ----------------------------------------------------
    this.add.text(width / 2, 90, 'ROBOLINE: RESGATE NO ARMAZÉM', {
      fontFamily: 'monospace', fontSize: '38px', fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(0.5); // origem 0.5 = centrado no ponto (x, y)

    // --- ROBÔ (ilustração) ----------------------------------------
    this.desenharRobo(width / 2, 260);

    // --- BOTÕES ----------------------------------------------------
    this.criarBotao(width / 2 - 120, 410, 'JOGAR', () => this.scene.start('GameScene'));
    this.criarBotao(width / 2 + 120, 410, 'INSTRUÇÕES', () => this.scene.start('InstructionsScene'));

    // --- DICA DE CONTROLO ------------------------------------------
    this.add.text(width / 2, height - 40,
      'Pressione [ENTER] para Jogar ou clique para selecionar.', {
        fontFamily: 'monospace', fontSize: '16px', color: '#9aa7bd'
      }).setOrigin(0.5);

    // Tecla ENTER = atalho para jogar.
    // "once" faz com que só reaja à primeira vez que for carregada.
    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('GameScene'));
  }

  // Desenha o robô com formas simples (retângulos), vista de cima.
  // Assim não precisamos de imagens externas nesta fase.
  desenharRobo(x, y) {
    // Lagartas (esquerda e direita)
    this.add.rectangle(x - 55, y, 28, 100, 0x3a3f4b).setStrokeStyle(2, 0x8a93a6);
    this.add.rectangle(x + 55, y, 28, 100, 0x3a3f4b).setStrokeStyle(2, 0x8a93a6);
    // Corpo do robô
    this.add.rectangle(x, y + 5, 80, 76, 0x4f8cff).setStrokeStyle(2, 0xffffff);
    // Braço mecânico (sobe a partir do corpo)
    this.add.rectangle(x, y - 55, 14, 50, 0x8a93a6);
    // Garra (duas "pinças" na ponta do braço)
    this.add.rectangle(x - 18, y - 88, 8, 30, 0xffb02e);
    this.add.rectangle(x + 18, y - 88, 8, 30, 0xffb02e);
  }

  // Cria um botão reutilizável: retângulo + texto + reação ao rato/toque.
  criarBotao(x, y, texto, acao) {
    const fundo = this.add.rectangle(x, y, 210, 54, 0x2b3a55)
      .setStrokeStyle(2, 0x4f8cff)
      // setInteractive torna o retângulo "clicável" (também funciona com toque)
      .setInteractive({ useHandCursor: true });

    this.add.text(x, y, texto, {
      fontFamily: 'monospace', fontSize: '22px', fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(0.5);

    // Eventos: rato por cima, rato fora, clique
    fundo.on('pointerover', () => fundo.setFillStyle(0x3d5380));
    fundo.on('pointerout', () => fundo.setFillStyle(0x2b3a55));
    fundo.on('pointerdown', acao);
  }
}
