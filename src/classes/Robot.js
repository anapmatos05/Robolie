// =====================================================================
// Robot – O robô de carga controlado pelo jogador.
// Estende Phaser.Physics.Arcade.Sprite, ou seja, é um sprite que já
// vem com corpo de física (velocidade, colisões, etc.).
// =====================================================================

class Robot extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    // 'robo' é o nome da textura (imagem) que criamos em criarTextura()
    super(scene, x, y, 'robo');

    // Estas duas linhas colocam o robô no ecrã e ativam a física nele
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Impede o robô de sair do ecrã
    this.setCollideWorldBounds(true);

    // Corpo de colisão CIRCULAR (raio 22) centrado na imagem de 64x48.
    // Usamos um círculo porque o corpo do Arcade Physics não roda com o sprite;
    // um círculo é igual em qualquer direção, por isso a colisão fica certa.
    // Os valores 10 e 2 são o deslocamento para o círculo ficar ao centro.
    this.body.setCircle(22, 10, 2);

        // Valores base (robô sem carga)
    this.velMaxBase = 220;      // velocidade máxima (píxeis por segundo)
    this.velRotacaoBase = 3;    // rotação (radianos por segundo)
    this.aderenciaBase = 6;     // aderência: alto = pega bem, baixo = derrapa

    // Valores atuais (mudam com a carga e, mais tarde, com o óleo)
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

  // Desenha a imagem do robô (visto de cima, virado para a DIREITA)
  // e guarda-a como textura. Static = chama-se com Robot.criarTextura(...)
  static criarTextura(scene) {
    // Se a textura já existir (ao reiniciar a cena), não a criamos outra vez
    if (scene.textures.exists('robo')) return;

    // add:false = o Graphics serve só para desenhar, não aparece no ecrã
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // Lagartas (em cima e em baixo)
    g.fillStyle(0x2f3b52, 1);
    g.fillRoundedRect(4, 0, 48, 12, 6);
    g.fillRoundedRect(4, 36, 48, 12, 6);

    // Braço e garra (na frente, à direita), a laranja
    g.fillStyle(0x94a3b8, 1);
    g.fillRoundedRect(44, 20, 12, 8, 3);
    g.fillStyle(0xffb02e, 1);
    g.fillRoundedRect(52, 11, 12, 6, 3);
    g.fillRoundedRect(52, 31, 12, 6, 3);

    // Corpo azul com um reflexo de luz
    g.fillStyle(0x3b82f6, 1);
    g.fillRoundedRect(8, 8, 40, 32, 10);
    g.fillStyle(0xffffff, 0.25);
    g.fillRoundedRect(12, 11, 32, 7, 4);

    // "Olho" do robô, para se perceber para onde está virado
    g.fillStyle(0xffffff, 1);
    g.fillCircle(34, 24, 7);
    g.fillStyle(0x2f3b52, 1);
    g.fillCircle(36, 24, 3.5);

    // Transforma o desenho numa textura de 64x48 chamada 'robo'
    g.generateTexture('robo', 64, 48);
    g.destroy(); // já não precisamos do Graphics
  }

  // Chamado em cada frame pela GameScene.
  // "delta" = milissegundos desde o frame anterior (para o movimento
  // ser igual em computadores rápidos e lentos).
  mover(teclas, delta, noOleo = false) {
        const dt = delta / 1000; // converte para segundos

    // Lê as teclas: setas OU WASD
    const esquerda = teclas.cursores.left.isDown || teclas.wasd.A.isDown;
    const direita = teclas.cursores.right.isDown || teclas.wasd.D.isDown;
    const frente = teclas.cursores.up.isDown || teclas.wasd.W.isDown;
    const tras = teclas.cursores.down.isDown || teclas.wasd.S.isDown;

    // --- ROTAÇÃO (motor de rotação) ---
    if (esquerda) this.rotation -= this.velRotacao * dt;
    if (direita) this.rotation += this.velRotacao * dt;

    // --- ACELERADOR: 1 = frente, -0.5 = marcha atrás (mais lenta), 0 = parado ---
    let acelerador = 0;
    if (frente) acelerador = 1;
    else if (tras) acelerador = -0.5;

    // Velocidade que o robô "quer" ter: na direção para onde está virado
    // (cos e sin transformam o ângulo numa direção x/y)
    const alvoX = Math.cos(this.rotation) * this.velMax * acelerador;
    const alvoY = Math.sin(this.rotation) * this.velMax * acelerador;

    // --- DERRAPAGEM ---
    // Em vez de saltar logo para a velocidade desejada, a velocidade real
    // aproxima-se dela aos poucos. Com aderência alta, aproxima-se depressa
    // (robô agarrado ao chão). Com aderência baixa, demora (robô derrapa).
    // Quando largas o acelerador, o robô também desliza até parar.
        // Em cima de óleo a aderência cai para 15% do valor normal: o robô
    // continua a deslizar na direção antiga e responde muito devagar.
    const aderenciaAtual = noOleo ? this.aderencia * 0.15 : this.aderencia;
    const f = Math.min(1, aderenciaAtual * dt);
    const vx = this.body.velocity.x + (alvoX - this.body.velocity.x) * f;
    const vy = this.body.velocity.y + (alvoY - this.body.velocity.y) * f;
    this.setVelocity(vx, vy);
  }
}