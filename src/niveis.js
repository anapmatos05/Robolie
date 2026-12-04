// niveis.js – Definição dos níveis do jogo.
// A GameScene lê estes dados e constrói o armazém correspondente.
// Para mudar a dificuldade basta alterar os números aqui.

// Moldura do armazém (igual nos dois níveis): [x, y, largura, altura]
const MOLDURA = [
  [0, 0, 960, 24],     // parede de cima
  [0, 516, 960, 24],   // parede de baixo
  [0, 0, 24, 540],     // parede da esquerda
  [936, 0, 24, 540]    // parede da direita
];

const NIVEIS = [
  // ---------------- NÍVEL 1: armazém simples, mais tempo ----------------
  {
    tempo: 90,          // segundos disponíveis
    totalCaixas: 3,     // caixas a entregar
    numOleos: 1,        // quantas manchas de óleo usar (sorteadas)
    paredes: [
      ...MOLDURA,       // "..." copia os itens da moldura para esta lista
      [250, 24, 24, 220],
      [480, 296, 24, 220],
      [680, 24, 24, 150]
    ],
    // Locais livres onde podem nascer caixas / óleo (sorteamos entre estes)
    locaisCaixas: [
      [150, 130], [150, 430], [370, 120], [370, 420], [380, 280],
      [590, 140], [590, 400], [600, 280], [780, 450]
    ],
    locaisOleo: [[370, 330], [580, 230], [360, 200]],
    sensores: []        // sem sensores no nível 1
  },

  // ------- NÍVEL 2: corredores estreitos, mais caixas, sensores -------
  {
    tempo: 75,
    totalCaixas: 5,
    numOleos: 2,
    paredes: [
      ...MOLDURA,
      [200, 24, 24, 260],   // as divisórias deixam passagens de ~96 px
      [200, 380, 24, 136],
      [400, 140, 24, 376],
      [600, 24, 24, 280],
      [600, 400, 24, 116]
    ],
    locaisCaixas: [
      [100, 110], [120, 430],
      [300, 90], [310, 200], [300, 450],
      [510, 80], [500, 230], [520, 440],
      [700, 90], [690, 300], [700, 450]
    ],
    // Óleo colocado nas passagens, onde derrapar é mais perigoso
    locaisOleo: [[260, 330], [400, 80], [570, 350], [680, 380]],
    sensores: [
      // Detetor fixo no teto, a olhar para baixo (ângulo 90º)
      { x: 312, y: 24, angulo: 90, abertura: 30, alcance: 230 },
      // Câmara rotativa no chão, a varrer para cima (ângulo -90º)
      { x: 512, y: 516, angulo: -90, abertura: 26, alcance: 200,
        varrimento: 20, velocidade: 1.3 }
    ]
  }
];