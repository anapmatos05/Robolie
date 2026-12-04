// GameOverScene – Ecrã de Resultados (Game Over / Jogo completo).
// Mostra a pontuação final, o recorde e permite Jogar Novamente.
// Recebe os dados da GameScene através de init(dados).

class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  // dados = { venceu, pontos, nivel, novoRecorde }
  init(dados) {
    this.venceu = !!dados.venceu;       // !! converte para true/false
    this.pontos = dados.pontos || 0;
    this.nivel = dados.nivel || 1;
    this.novoRecorde = !!dados.novoRecorde;
  }

  create() {
    const { width, height } = this.scale;

    // Grelha do chão, igual ao resto do jogo
    const g = this.add.graphics();
    g.lineStyle(1, COR.grelha, 1);
    for (let x = 0; x <= width; x += 48) g.lineBetween(x, 0, x, height);
    for (let y = 0; y <= height; y += 48) g.lineBetween(0, y, width, y);

    // Título: verde se ganhou, vermelho se perdeu
    this.add.text(width / 2, 90, this.venceu ? 'JOGO COMPLETO!' : 'GAME OVER', {
      fontFamily: FONTE, fontSize: '60px', fontStyle: 'bold',
      color: this.venceu ? '#4ade80' : '#ff6b6b'
    }).setOrigin(0.5);

    this.add.text(width / 2, 150,
      this.venceu ? 'Entregaste todas as caixas dos dois níveis!'
                  : 'O tempo acabou no nível ' + this.nivel + '.', {
        fontFamily: FONTE, fontSize: '20px', color: COR.texto
      }).setOrigin(0.5);

    // Cartão de resultados
    this.add.rectangle(width / 2, 265, 440, 130, 0x0f2744, 0.9)
      .setStrokeStyle(3, 0x8ec5ff);

    this.add.text(width / 2, 240, 'SCORE: ' + String(this.pontos).padStart(5, '0'), {
      fontFamily: FONTE, fontSize: '36px', fontStyle: 'bold', color: '#fde047'
    }).setOrigin(0.5);

    const recorde = Number(localStorage.getItem(CHAVE_RECORDE)) || 0;
    this.add.text(width / 2, 292,
      this.novoRecorde ? 'NOVO RECORDE!' : 'RECORDE: ' + String(recorde).padStart(5, '0'), {
        fontFamily: FONTE, fontSize: '22px', fontStyle: 'bold',
        color: this.novoRecorde ? '#4ade80' : COR.textoSuave
      }).setOrigin(0.5);

    // Botões. Reutilizamos o criarBotao da MenuScene com ".call(this, ...)":
    // o método só usa this.add, que esta cena também tem. Assim não
    // repetimos o código do botão.
    const botao = MenuScene.prototype.criarBotao;
    const jogar = () => this.scene.start('GameScene', { nivel: 1, pontos: 0 });
    const menu = () => this.scene.start('MenuScene');
    botao.call(this, width / 2 - 165, 420, 'JOGAR NOVAMENTE', true, jogar, 290);
    botao.call(this, width / 2 + 165, 420, 'MENU', false, menu, 290);

    this.add.text(width / 2, height - 30,
      '[ENTER] Jogar novamente   ·   [ESC] Menu', {
        fontFamily: FONTE, fontSize: '15px', color: COR.textoSuave
      }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ENTER', jogar);
    this.input.keyboard.once('keydown-ESC', menu);
  }
}