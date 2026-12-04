// Sensor – Câmara/detetor de vigilância.
// Projeta um cone (triângulo) no chão. Se o robô entrar no cone,
// o cone fica vermelho e a GameScene ativa o alarme.
// Pode ser fixo ou rotativo (varre de um lado para o outro).

class Sensor {
  // cfg = { x, y, angulo (graus), abertura (graus), alcance (px),
  //         varrimento (graus, opcional), velocidade (opcional) }
  constructor(scene, cfg) {
    this.scene = scene;
    this.x = cfg.x;
    this.y = cfg.y;
    this.alcance = cfg.alcance;

    // O Phaser usa RADIANOS nos cálculos, por isso convertemos os graus
    this.anguloBase = Phaser.Math.DegToRad(cfg.angulo);
    this.meioAngulo = Phaser.Math.DegToRad(cfg.abertura / 2);
    this.varrimento = Phaser.Math.DegToRad(cfg.varrimento || 0); // 0 = fixo
    this.velocidade = cfg.velocidade || 0;

    this.detetou = false; // true quando o robô está dentro do cone

    // Graphics onde o cone é redesenhado a cada frame
    this.cone = scene.add.graphics();
    // Pequeno círculo que representa o aparelho na parede/chão
    this.corpo = scene.add.circle(this.x, this.y, 9, 0x4ade80)
      .setStrokeStyle(3, 0xf1f5f9);

    // Triângulo geométrico usado para testar se o robô está dentro
    this.triangulo = new Phaser.Geom.Triangle();
  }

  // Chamado em cada frame. "relogio" = milissegundos de jogo, "robo" = o robô.
  atualizar(relogio, robo) {
    // Ângulo atual: se for rotativo, oscila com um seno à volta do ângulo base
    const angulo = this.anguloBase +
      Math.sin((relogio / 1000) * this.velocidade) * this.varrimento;

    // Os dois cantos da ponta do cone, a +/- meia abertura
    const a1 = angulo - this.meioAngulo;
    const a2 = angulo + this.meioAngulo;
    this.p1 = { x: this.x + Math.cos(a1) * this.alcance, y: this.y + Math.sin(a1) * this.alcance };
    this.p2 = { x: this.x + Math.cos(a2) * this.alcance, y: this.y + Math.sin(a2) * this.alcance };

    // Atualiza o triângulo e pergunta se o centro do robô está lá dentro
    this.triangulo.setTo(this.x, this.y, this.p1.x, this.p1.y, this.p2.x, this.p2.y);
    this.detetou = Phaser.Geom.Triangle.Contains(this.triangulo, robo.x, robo.y);

    this.desenhar();
  }

  // Verde = vigia mas não viu nada; vermelho = detetou o robô
  desenhar() {
    const cor = this.detetou ? 0xff4d4d : 0x4ade80;

    this.cone.clear();
    this.cone.fillStyle(cor, this.detetou ? 0.38 : 0.25);
    this.cone.fillTriangle(this.x, this.y, this.p1.x, this.p1.y, this.p2.x, this.p2.y);
    this.cone.lineStyle(2, cor, 0.9);
    this.cone.strokeTriangle(this.x, this.y, this.p1.x, this.p1.y, this.p2.x, this.p2.y);

    this.corpo.setFillStyle(cor);
  }
}