// =====================================================================
// GameScene – Cena principal do jogo.
// Passo 3: caixas (posição aleatória controlada), garra com sensor de
// carga, entrega na zona azul, pontuação e HUD.
// =====================================================================

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    const { width, height } = this.scale;

    // --- Estado do jogo (volta ao início sempre que a cena arranca) ---
    this.pontos = 0;
    this.entregues = 0;
    this.totalCaixas = 4;
    this.terminado = false;

    // A ORDEM importa: o que é criado primeiro fica por trás.
    this.desenharChao(width, height);
    this.criarZonaEntrega();
    this.criarParedes();

    // Texturas e objetos do jogo
    Robot.criarTextura(this);
    Caixa.criarTextura(this);
    this.robo = new Robot(this, 100, 270);
    this.garra = new Garra(this, this.robo);
    this.criarCaixas(this.totalCaixas);

    // Colisões (Arcade Physics)
    this.physics.add.collider(this.robo, this.paredes);   // robô vs paredes
    this.physics.add.collider(this.robo, this.caixas);    // robô empurra caixas
    this.physics.add.collider(this.caixas, this.paredes); // caixas vs paredes
    this.physics.add.collider(this.caixas, this.caixas);  // caixas entre si

    // Teclas: setas, WASD e ESPAÇO (garra)
    this.teclas = {
      cursores: this.input.keyboard.createCursorKeys(),
      wasd: this.input.keyboard.addKeys('W,A,S,D')
    };
    this.teclaGarra = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    this.criarHud(width, height);
    this.input.keyboard.once('keydown-ESC', () => this.scene.start('MenuScene'));
  }

  // update() corre em CADA frame (cerca de 60 vezes por segundo).
  update(time, delta) {
    if (this.terminado) return; // nível acabado: o robô fica parado

    this.robo.mover(this.teclas, delta);
    this.garra.atualizar();

    // JustDown = true só no frame em que a tecla foi carregada
    // (assim, um toque no ESPAÇO = uma ação, mesmo que a tecla fique premida)
    if (Phaser.Input.Keyboard.JustDown(this.teclaGarra)) {
      this.usarGarra();
    }

    this.atualizarHud();
  }

  // ESPAÇO: se a garra tem carga, larga; se está vazia, tenta agarrar.
  usarGarra() {
    if (this.garra.temCarga) {
      const caixa = this.garra.largar();
      // Se a caixa foi largada dentro da zona de entrega, conta como entregue
      if (this.zonaEntrega.contains(caixa.x, caixa.y)) {
        this.entregarCaixa(caixa);
      }
    } else {
      this.garra.agarrar(this.caixas);
    }
  }

  // Processa uma caixa entregue: pontos, efeito visual e verificação de fim.
  entregarCaixa(caixa) {
    caixa.disableBody(false, false); // pára a física (já não pode ser empurrada)
    this.pontos += 100;
    this.entregues += 1;

    // "+100" a subir e a desaparecer
    const aviso = this.add.text(caixa.x, caixa.y - 10, '+100', {
      fontFamily: FONTE, fontSize: '22px', fontStyle: 'bold', color: '#fde047'
    }).setOrigin(0.5);
    this.tweens.add({
      targets: aviso, y: aviso.y - 40, alpha: 0, duration: 800,
      onComplete: () => aviso.destroy()
    });

    // A caixa encolhe e desaparece
    this.tweens.add({
      targets: caixa, scale: 0, alpha: 0, duration: 300,
      onComplete: () => caixa.destroy()
    });

    this.atualizarHud();
    if (this.entregues >= this.totalCaixas) this.terminarNivel();
  }

  // Todas as caixas entregues: guarda o recorde e mostra o resultado.
  terminarNivel() {
    this.terminado = true;
    this.robo.setVelocity(0, 0);

    const recorde = Number(localStorage.getItem(CHAVE_RECORDE)) || 0;
    const novoRecorde = this.pontos > recorde;
    if (novoRecorde) localStorage.setItem(CHAVE_RECORDE, this.pontos);

    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, 520, 200, 0x0f2744, 0.92)
      .setStrokeStyle(3, 0x8ec5ff);
    this.add.text(width / 2, height / 2 - 40, 'TODAS AS CAIXAS ENTREGUES!', {
      fontFamily: FONTE, fontSize: '28px', fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(0.5);
    this.add.text(width / 2, height / 2 + 5,
      'SCORE: ' + this.pontos + (novoRecorde ? '   NOVO RECORDE!' : ''), {
        fontFamily: FONTE, fontSize: '22px', color: '#fde047'
      }).setOrigin(0.5);
    this.add.text(width / 2, height / 2 + 55, '[ESC] Voltar ao menu', {
      fontFamily: FONTE, fontSize: '16px', color: COR.textoSuave
    }).setOrigin(0.5);
  }

  // Cria as caixas em posições aleatórias, mas CONTROLADAS:
  // só sorteamos entre locais que sabemos que estão livres de paredes.
  criarCaixas(total) {
    this.caixas = this.add.group(); // grupo simples, para guardar todas as caixas

    const locais = [
      [150, 130], [150, 430], [370, 120], [370, 420], [380, 280],
      [590, 140], [590, 400], [600, 280], [780, 450]
    ];
    Phaser.Utils.Array.Shuffle(locais); // baralha a lista

    // Usa só os primeiros "total" locais da lista baralhada
    locais.slice(0, total).forEach(([x, y]) => {
      this.caixas.add(new Caixa(this, x, y));
    });
  }

  // Barra de informação, desenhada em cima da parede superior
  criarHud(width, height) {
    const estilo = { fontFamily: FONTE, fontSize: '14px', fontStyle: 'bold', color: '#ffffff' };

    this.txtScore = this.add.text(40, 12, '', estilo).setOrigin(0, 0.5);
    this.txtCaixas = this.add.text(width / 2, 12, '', estilo).setOrigin(0.5);
    this.txtGarra = this.add.text(width - 40, 12, '', estilo).setOrigin(1, 0.5);

    // Dica de controlos, na parede inferior
    this.add.text(width / 2, height - 12,
      '[WASD / Setas] Mover   ·   [ESPAÇO] Garra   ·   [ESC] Menu', {
        fontFamily: FONTE, fontSize: '13px', color: '#ffffff'
      }).setOrigin(0.5);

    this.atualizarHud();
  }

  atualizarHud() {
    this.txtScore.setText('SCORE: ' + String(this.pontos).padStart(5, '0'));
    this.txtCaixas.setText('ENTREGUES: ' + this.entregues + '/' + this.totalCaixas);

    // Lê o SENSOR DE CARGA da garra e mostra o estado
    if (this.garra.temCarga) {
      this.txtGarra.setText('GARRA: COM CARGA');
      this.txtGarra.setColor('#ffb02e'); // laranja
    } else {
      this.txtGarra.setText('GARRA: VAZIA');
      this.txtGarra.setColor('#a9bdd6'); // cinzento-azulado
    }
  }

  // Grelha do chão
  desenharChao(width, height) {
    const g = this.add.graphics();
    g.lineStyle(1, COR.grelha, 1);
    for (let x = 0; x <= width; x += 48) g.lineBetween(x, 0, x, height);
    for (let y = 0; y <= height; y += 48) g.lineBetween(0, y, width, y);
  }

  // Zona de Entrega. Guardamos a área num Rectangle (formato geométrico)
  // para depois poder perguntar: "este ponto está dentro da zona?"
  criarZonaEntrega() {
    this.zonaEntrega = new Phaser.Geom.Rectangle(770, 190, 150, 160);
    const z = this.zonaEntrega;

    this.add.rectangle(z.centerX, z.centerY, z.width, z.height, 0x3b82f6, 0.25)
      .setStrokeStyle(3, 0x8ec5ff);

    this.add.text(z.centerX, z.centerY, 'ZONA DE\nENTREGA', {
      fontFamily: FONTE, fontSize: '16px', fontStyle: 'bold',
      color: COR.destaque, align: 'center'
    }).setOrigin(0.5);
  }

  // Paredes do armazém: moldura + divisórias.
  criarParedes() {
    this.paredes = this.physics.add.staticGroup();

    // Cada parede é [x, y, largura, altura], a partir do canto superior esquerdo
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
      const parede = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0x475569)
        .setStrokeStyle(2, 0x1e293b);
      this.paredes.add(parede);
    });
  }
}