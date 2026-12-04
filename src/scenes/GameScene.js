// =====================================================================
// GameScene – Cena principal do jogo (PROVISÓRIA)
// Nesta fase serve apenas para testar a navegação Menu -> Jogo -> Menu.
// No Passo 2 vamos construir aqui o armazém e o robô.
// =====================================================================

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    const { width, height } = this.scale;

    this.add.text(width / 2, height / 2, 'GameScene – em construção', {
      fontFamily: 'monospace', fontSize: '32px', color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 50, 'Prime [ESC] para voltar ao menu', {
      fontFamily: 'monospace', fontSize: '18px', color: '#9aa7bd'
    }).setOrigin(0.5);

    // ESC volta ao menu inicial
    this.input.keyboard.once('keydown-ESC', () => this.scene.start('MenuScene'));
  }
}