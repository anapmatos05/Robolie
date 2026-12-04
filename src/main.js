// =====================================================================
// main.js – Ponto de entrada do RoboLine
// Cria o objeto Phaser.Game com toda a configuração do jogo.
// =====================================================================

// Chave usada para guardar o RECORDE no localStorage do navegador.
// Fica numa variável global para todas as cenas usarem o MESMO nome.
const CHAVE_RECORDE = 'roboline_recorde';

// Paleta de cores partilhada por todas as cenas (para o jogo ter um aspeto consistente).
// Os textos usam o formato '#rrggbb'; os desenhos (Graphics) usam números 0xrrggbb.
// Paleta de cores partilhada por todas as cenas (tema azul-escuro).
// Os textos usam o formato '#rrggbb'; os desenhos (Graphics) usam números 0xrrggbb.
const COR = {
  fundo: '#254a7a',      // fundo azul-escuro do jogo e da página
  grelha: 0x35608f,      // linhas do "chão do armazém" (formato número)
  texto: '#f1f5f9',      // texto principal (quase branco)
  textoSuave: '#a9bdd6', // texto secundário (dicas, recorde)
  destaque: '#8ec5ff'    // azul claro para títulos
};

// Fonte usada em todos os textos do jogo
const FONTE = 'Verdana, Arial, sans-serif';

// Pinta o fundo da PÁGINA com a mesma cor do jogo.
// Assim, quando sobram faixas ao lado do jogo (por causa da proporção 16:9),
// elas ficam da mesma cor e o ecrã parece um só. A cor só existe aqui, em COR.fundo.
document.body.style.backgroundColor = COR.fundo;
const config = {
  // AUTO = usa WebGL se o navegador suportar, senão usa Canvas
  type: Phaser.AUTO,

  // Tamanho "lógico" do jogo (16:9). O Phaser depois escala para o ecrã.
  width: 960,
  height: 540,
  backgroundColor: COR.fundo,

  // Escala: FIT mantém a proporção e ajusta ao tamanho da janela
  // (importante para funcionar em Desktop E Mobile).
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
    
  },

  // Motor de física Arcade (colisões com paredes, caixas, etc.)
  // Sem gravidade, porque o jogo é visto de cima.
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false // põe true para ver as caixas de colisão durante o desenvolvimento
    }
  },
    // Permite até 3 toques em simultâneo (ex.: rodar + acelerar + garra)
  input: { activePointers: 3 },

  // Lista de cenas. A PRIMEIRA da lista é a que arranca automaticamente.
  scene: [MenuScene, InstructionsScene, GameScene, GameOverScene]
};

// Arranca o jogo
const jogo = new Phaser.Game(config);

