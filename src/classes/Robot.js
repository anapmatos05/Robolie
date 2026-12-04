// Robot – O robô de carga controlado pelo jogador.
// Estende Phaser.Physics.Arcade.Sprite: é um sprite com física.
// Tem uma spritesheet de 4 frames (lagartas a rodar) e uma animação.

class Robot extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    // 'robo_sheet' = a spritesheet; 0 = frame inicial (parado)
    super(scene, x, y, 'robo_sheet', 0);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);

    // Corpo de colisão CIRCULAR: o corpo do Arcade Physics não roda com o
    // sprite, e um círculo é igual em qualquer direção.
    this.body.setCircle(22, 10, 2);

    // Valores base (robô sem carga)
    this.velMaxBase = 220;      // velocidade máxima (píxeis por segundo)
    this.velRotacaoBase = 3;    // rotação (radianos por segundo)
    this.aderenciaBase = 6;     // aderência: alto = pega bem, baixo = derrapa

    // Valores atuais (mudam com a carga)
    this.velMax = this.velMaxBase;
    this.velRotacao = this.velRotacaoBase;
    this.aderencia = this.aderenciaBase;
  }

  // Chamado pela Garra quando agarra ou larga uma caixa.
  // Com carga: mais lento, roda mais devagar e derrapa mais nas curvas.
  aplicarCarga(carregado) {
    this.velMax = carregado ? 150 : this.velMaxBase;
    this.velRotacao = carregado ? 2.2 : this.velRotacaoBase;
    this.aderencia = carregado ? 3.5 : this.aderenciaBase;
  }

  // Cria a spritesheet (4 frames de 64x48 lado a lado = 256x48) e a animação.
  // Num projeto com ficheiros, faríamos load.spritesheet() de um PNG; aqui
  // desenhamos os frames por código, que dá o mesmo resultado.
  static criarTextura(scene) {
    if (scene.textures.exists('robo_sheet')) return;

    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    for (let f = 0; f < 4; f++) {
      Robot.desenharFrame(g, f * 64, f); // cada frame desloca-se 64 px para a direita
    }
    g.generateTexture('robo_sheet', 256, 48);
    g.destroy();

    // Diz ao Phaser onde está cada frame dentro da imagem grande:
    // add(nome, indiceFonte, x, y, largura, altura)
    const textura = scene.textures.get('robo_sheet');
    for (let f = 0; f < 4; f++) {
      textura.add(f, 0, f * 64, 0, 64, 48);
    }

    // Animação "rodar": percorre os 4 frames em ciclo, 14 frames por segundo
    scene.anims.create({
      key: 'rodar',
      frames: [0, 1, 2, 3].map(i => ({ key: 'robo_sheet', frame: i })),
      frameRate: 14,
      repeat: -1 // -1 = repete sempre
    });
  }

  // Desenha UM frame do robô. ox = deslocamento horizontal (onde começa o
  // frame na imagem), f = número do frame (0 a 3).
  static desenharFrame(g, ox, f) {
    // Lagartas (em cima e em baixo)
    g.fillStyle(0x2f3b52, 1);
    g.fillRoundedRect(ox + 4, 0, 48, 12, 6);
    g.fillRoundedRect(ox + 4, 36, 48, 12, 6);

    // Ressaltos das lagartas: cada frame desloca-os 2,5 px.
    // 4 frames x 2,5 = 10 px = distância entre ressaltos, por isso o
    // ciclo fecha na perfeição e parece que a lagarta anda.
    g.fillStyle(0x7b8aa6, 1);
    for (let k = 0; k < 4; k++) {
      const cx = ox + 8 + ((k * 10 + f * 2.5) % 40);
      g.fillRect(cx, 2, 3, 8);
      g.fillRect(cx, 38, 3, 8);
    }

    // Braço e garra (na frente, à direita)
    g.fillStyle(0x94a3b8, 1);
    g.fillRoundedRect(ox + 44, 20, 12, 8, 3);
    g.fillStyle(0xffb02e, 1);
    g.fillRoundedRect(ox + 52, 11, 12, 6, 3);
    g.fillRoundedRect(ox + 52, 31, 12, 6, 3);

    // Corpo azul com reflexo
    g.fillStyle(0x3b82f6, 1);
    g.fillRoundedRect(ox + 8, 8, 40, 32, 10);
    g.fillStyle(0xffffff, 0.25);
    g.fillRoundedRect(ox + 12, 11, 32, 7, 4);

    // "Olho" do robô
    g.fillStyle(0xffffff, 1);
    g.fillCircle(ox + 34, 24, 7);
    g.fillStyle(0x2f3b52, 1);
    g.fillCircle(ox + 36, 24, 3.5);
  }

  // Chamado em cada frame pela GameScene.
  // delta = ms desde o frame anterior; noOleo = está em cima de óleo?
  mover(teclas, delta, noOleo = false) {
    const dt = delta / 1000;
    const t = teclas.toque; // botões do ecrã tátil

    // Lê as teclas (setas OU WASD) OU os botões de toque
    const esquerda = teclas.cursores.left.isDown || teclas.wasd.A.isDown || t.esquerda;
    const direita = teclas.cursores.right.isDown || teclas.wasd.D.isDown || t.direita;
    const frente = teclas.cursores.up.isDown || teclas.wasd.W.isDown || t.frente;
    const tras = teclas.cursores.down.isDown || teclas.wasd.S.isDown || t.tras;

    // --- ROTAÇÃO (motor de rotação) ---
    if (esquerda) this.rotation -= this.velRotacao * dt;
    if (direita) this.rotation += this.velRotacao * dt;

    // --- ACELERADOR: 1 = frente, -0.5 = marcha atrás, 0 = parado ---
    let acelerador = 0;
    if (frente) acelerador = 1;
    else if (tras) acelerador = -0.5;

    // Velocidade desejada, na direção para onde o robô está virado
    const alvoX = Math.cos(this.rotation) * this.velMax * acelerador;
    const alvoY = Math.sin(this.rotation) * this.velMax * acelerador;

    // --- DERRAPAGEM ---
    // A velocidade real aproxima-se da desejada aos poucos. No óleo a
    // aderência cai para 15%: o robô desliza e responde devagar.
    const aderenciaAtual = noOleo ? this.aderencia * 0.15 : this.aderencia;
    const f = Math.min(1, aderenciaAtual * dt);
    const vx = this.body.velocity.x + (alvoX - this.body.velocity.x) * f;
    const vy = this.body.velocity.y + (alvoY - this.body.velocity.y) * f;
    this.setVelocity(vx, vy);

    // --- ANIMAÇÃO DAS LAGARTAS ---
    // Só anima quando o robô se mexe, e mais depressa quanto maior a velocidade.
    const velocidade = this.body.speed;
    if (velocidade > 25) {
      this.anims.timeScale = Phaser.Math.Clamp(velocidade / 150, 0.4, 2);
      this.anims.play('rodar', true); // true = não reinicia se já estiver a tocar
    } else {
      this.anims.stop();
      this.setFrame(0); // frame parado
    }
  }
}