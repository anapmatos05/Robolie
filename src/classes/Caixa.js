// Caixa – Caixa de energia que o robô tem de transportar.
// É um sprite com física Arcade: pode ser empurrada pelo robô e
// pára sozinha por causa do "drag" (atrito com o chão).

class Caixa extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'caixa');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Não deixa a caixa sair do ecrã
    this.setCollideWorldBounds(true);
    // Atrito: quando empurrada, a caixa desacelera até parar
    this.setDrag(500);
  }

  // Desenha a caixa (madeira + símbolo de energia) e guarda como textura 'caixa'
  static criarTextura(scene) {
    if (scene.textures.exists('caixa')) return;

    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // Corpo de madeira com contorno
    g.fillStyle(0xc58b4a, 1);
    g.fillRoundedRect(0, 0, 32, 32, 5);
    g.lineStyle(2, 0x7a4b1e, 1);
    g.strokeRoundedRect(1, 1, 30, 30, 5);

    // Raio amarelo (feito com dois triângulos) = "Caixa de Energia"
    g.fillStyle(0xfde047, 1);
    g.fillTriangle(18, 5, 9, 18, 16, 18);
    g.fillTriangle(14, 27, 23, 14, 16, 14);

    g.generateTexture('caixa', 32, 32);
    g.destroy();
  }
}