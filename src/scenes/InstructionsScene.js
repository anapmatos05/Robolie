// =====================================================================
// InstructionsScene – Explica o objetivo e os controlos ao jogador.
// =====================================================================

class InstructionsScene extends Phaser.Scene {
  constructor() {
    super('InstructionsScene');
  }

  create() {
    const { width, height } = this.scale;

    this.add.text(width / 2, 60, 'INSTRUÇÕES', {
      fontFamily: 'monospace', fontSize: '36px', fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(0.5);

    // Um único texto com várias linhas (cada elemento do array é uma linha).
    const linhas = [
      'OBJETIVO',
      'Apanha todas as caixas e leva-as à ZONA DE ENTREGA',
      'antes que o tempo acabe.',
      '',
      'CONTROLOS',
      '[WASD / Setas]  Mover o robô',
      '[ESPAÇO]        Agarrar / largar caixa',
      '',
      'CUIDADO',
      'Cones de vigilância ativam o alarme: o tempo corre 3x mais depressa.',
      'Manchas de óleo fazem o robô derrapar.',
      'Com carga, o robô fica mais lento e derrapa mais nas curvas.'
    ];

    this.add.text(width / 2, 280, linhas, {
      fontFamily: 'monospace', fontSize: '18px', color: '#d6deeb',
      align: 'center', lineSpacing: 6
    }).setOrigin(0.5);

    // Botão para voltar ao menu (clique/toque ou tecla ESC)
    const voltar = this.add.text(width / 2, height - 40, '[ VOLTAR ]', {
      fontFamily: 'monospace', fontSize: '22px', fontStyle: 'bold', color: '#4f8cff'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    voltar.on('pointerdown', () => this.scene.start('MenuScene'));
    this.input.keyboard.once('keydown-ESC', () => this.scene.start('MenuScene'));
  }
}