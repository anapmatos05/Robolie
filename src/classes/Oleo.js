// Oleo – Mancha de óleo no chão. Quando o robô passa por cima,
// perde aderência e derrapa (o efeito é aplicado pela GameScene + Robot).
// É só uma imagem; a deteção é feita por distância ao centro da mancha.

class Oleo extends Phaser.GameObjects.Image {
  constructor(scene, x, y) {
    super(scene, x, y, 'oleo');
    scene.add.existing(this);

    this.raio = 40; // raio da zona escorregadia (em píxeis)
    // Rotação aleatória, para as manchas não ficarem todas iguais
    this.setAngle(Phaser.Math.Between(0, 359));
  }

  // true se o ponto (px, py) está dentro da mancha
  contem(px, py) {
    return Phaser.Math.Distance.Between(this.x, this.y, px, py) < this.raio;
  }

  // Desenha a mancha com algumas elipses sobrepostas + reflexos
  static criarTextura(scene) {
    if (scene.textures.exists('oleo')) return;

    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // Várias elipses escuras sobrepostas = forma irregular
    g.fillStyle(0x0b1220, 0.9);
    g.fillEllipse(60, 45, 112, 78);
    g.fillEllipse(34, 38, 56, 44);
    g.fillEllipse(86, 54, 56, 44);

    // Reflexos coloridos, como o óleo real
    g.fillStyle(0x38bdf8, 0.22);
    g.fillEllipse(48, 34, 34, 16);
    g.fillStyle(0xa78bfa, 0.18);
    g.fillEllipse(78, 58, 30, 14);

    g.generateTexture('oleo', 120, 90);
    g.destroy();
  }
}