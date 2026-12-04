// =====================================================================
// GameScene – Cena principal do jogo.
// Passo 2: chão, zona de entrega, paredes e robô controlável.
// =====================================================================

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    const { width, height } = this.scale;

    // A ORDEM importa: o que é criado primeiro fica por trás.
    this.desenharChao(width, height);
    this.criarZonaEntrega();
    this.criarParedes();

    // Cria a textura do robô e depois o próprio robô
    Robot.criarTextura(this);
    this.robo = new Robot(this, 100, 270);

    // Collider = o robô não atravessa as paredes. Não há travagem automática:
    // se o jogador for contra uma parede a toda a velocidade, bate mesmo.
    this.physics.add.collider(this.robo, this.paredes);

    // Teclas: setas (createCursorKeys) e W, A, S, D (addKeys)
    this.teclas = {
      cursores: this.input.keyboard.createCursorKeys(),
      wasd: this.input.keyboard.addKeys('W,A,S,D')
    };

    // Dica de controlos, escrita por cima da parede inferior
    this.add.text(width / 2, height - 12, '[WASD / Setas] Mover   ·   [ESC] Menu', {
      fontFamily: FONTE, fontSize: '13px', color: '#ffffff'
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ESC', () => this.scene.start('MenuScene'));
  }

  // update() corre em CADA frame (cerca de 60 vezes por segundo).
  // "delta" é passado pelo Phaser (ms desde o último frame).
  update(time, delta) {
    this.robo.mover(this.teclas, delta);
  }

  // Grelha do chão (mesma ideia do menu, mas mais discreta)
  desenharChao(width, height) {
    const g = this.add.graphics();
    g.lineStyle(1, COR.grelha, 1);
    for (let x = 0; x <= width; x += 48) g.lineBetween(x, 0, x, height);
    for (let y = 0; y <= height; y += 48) g.lineBetween(0, y, width, y);
  }

  // Zona de Entrega (por agora só visual; no Passo 3 vai detetar caixas)
  criarZonaEntrega() {
    // rectangle(centroX, centroY, largura, altura, cor, opacidade)
    this.add.rectangle(845, 270, 150, 160, 0x3b82f6, 0.18)
      .setStrokeStyle(3, 0x3b82f6);

    this.add.text(845, 270, 'ZONA DE\nENTREGA', {
      fontFamily: FONTE, fontSize: '16px', fontStyle: 'bold',
      color: COR.destaque, align: 'center'
    }).setOrigin(0.5);
  }

  // Paredes do armazém: moldura + divisórias.
  criarParedes() {
    // Grupo ESTÁTICO: objetos que têm física mas nunca se mexem
    this.paredes = this.physics.add.staticGroup();

    // Cada parede é [x, y, largura, altura], medidos a partir do canto
    // superior esquerdo.
    const layout = [
      [0, 0, 960, 24],     // parede de cima
      [0, 516, 960, 24],   // parede de baixo
      [0, 0, 24, 540],     // parede da esquerda
      [936, 0, 24, 540],   // parede da direita
      [250, 24, 24, 220],  // divisória pendurada no teto
      [480, 296, 24, 220], // divisória a subir do chão
      [680, 24, 24, 150]   // divisória junto à zona de entrega
    ];

    layout.forEach(([x, y, w, h]) => {
      // O rectangle é desenhado pelo CENTRO, por isso somamos metade da
      // largura/altura para que (x, y) seja o canto superior esquerdo.
      const parede = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0x475569)
        .setStrokeStyle(2, 0x1e293b);
      // Adicionar ao grupo estático dá-lhe automaticamente um corpo de física
      this.paredes.add(parede);
    });
  }
}