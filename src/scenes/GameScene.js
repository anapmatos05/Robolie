// =====================================================================
// GameScene – Cena principal do jogo.
// Passo 4: níveis (dados em niveis.js), cronómetro, manchas de óleo,
// sensores de vigilância com alarme (tempo x3) e progressão de nível.
// =====================================================================

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  // init() recebe os dados de this.scene.start('GameScene', dados)
  init(dados) {
    dados = dados || {};
    this.nivel = dados.nivel || 1;
    this.pontosIniciais = dados.pontos || 0;
  }

  create() {
    const { width, height } = this.scale;
    const cfg = NIVEIS[this.nivel - 1];
    this.cfg = cfg;

    // --- Estado do jogo ---
    this.pontos = this.pontosIniciais;
    this.entregues = 0;
    this.totalCaixas = cfg.totalCaixas;
    this.tempoRestante = cfg.tempo;
    this.relogio = 0;
    this.alarme = false;
    this.terminado = false;

    // Sons do jogo
    this.sons = new Sons(this);

    // A ORDEM importa: o que é criado primeiro fica por trás.
    this.desenharChao(width, height);
    this.criarZonaEntrega();
    this.criarOleos(cfg);
    this.criarParedes(cfg.paredes);
    this.criarSensores(cfg.sensores);

    Robot.criarTextura(this);
    Caixa.criarTextura(this);
    this.robo = new Robot(this, 100, 270);
    this.garra = new Garra(this, this.robo);
    this.criarCaixas(cfg);

    // Colisões (Arcade Physics)
    this.physics.add.collider(this.robo, this.paredes);
    this.physics.add.collider(this.robo, this.caixas);
    this.physics.add.collider(this.caixas, this.paredes);
    this.physics.add.collider(this.caixas, this.caixas);

    // Controlos de toque (só aparecem em ecrãs táteis) e teclas
    this.toque = new ControlosToque(this, () => this.usarGarra());
    this.teclas = {
      cursores: this.input.keyboard.createCursorKeys(),
      wasd: this.input.keyboard.addKeys('W,A,S,D'),
      toque: this.toque.estado
    };
    this.teclaGarra = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Tecla M liga/desliga o som
    this.input.keyboard.on('keydown-M', () => { this.sons.mudo = !this.sons.mudo; });

    // Película vermelha que pisca durante o alarme (começa invisível)
    this.pelicula = this.add.rectangle(width / 2, height / 2, width, height, 0xff0000, 0);

    this.criarHud(width, height);
    this.input.keyboard.once('keydown-ESC', () => this.scene.start('MenuScene'));
  }

  update(time, delta) {
    if (this.terminado) return;
    this.relogio += delta;

    // --- Óleo: o centro do robô está dentro de alguma mancha? ---
    const noOleo = this.oleos.some(o => o.contem(this.robo.x, this.robo.y));

    // --- Robô e garra ---
    this.robo.mover(this.teclas, delta, noOleo);
    this.garra.atualizar(this.paredes, this.caixas);
    if (Phaser.Input.Keyboard.JustDown(this.teclaGarra)) {
      this.usarGarra();
    }
    if (this.terminado) return; // a última caixa pode ter acabado o nível

    // Som de derrapagem: só se estiver no óleo E em movimento
    if (noOleo && this.robo.body.speed > 60) {
      this.sons.derrapar(this.relogio);
    }

    // --- Sensores: se algum detetar o robô, há alarme ---
    this.alarme = false;
    this.sensores.forEach(s => {
      s.atualizar(this.relogio, this.robo);
      if (s.detetou) this.alarme = true;
    });
    if (this.alarme) this.sons.alarme(this.relogio); // sirene enquanto detetado

    // --- Cronómetro: em alarme o tempo passa 3x mais depressa ---
    const fator = this.alarme ? 3 : 1;
    this.tempoRestante -= (delta / 1000) * fator;
    if (this.tempoRestante <= 0) {
      this.tempoRestante = 0;
      this.atualizarHud(noOleo);
      this.tempoEsgotado();
      return;
    }

    this.atualizarHud(noOleo);
  }

  // Garra: se tem carga, larga; se está vazia, tenta agarrar.
  // Chamada pelo ESPAÇO e também pelo botão GARRA do ecrã tátil.
  usarGarra() {
    if (this.terminado) return;

    if (this.garra.temCarga) {
      const caixa = this.garra.largar();
      this.sons.largar();
      if (this.zonaEntrega.contains(caixa.x, caixa.y)) {
        this.entregarCaixa(caixa);
      }
    } else {
      // agarrar() devolve true se conseguiu apanhar uma caixa
      if (this.garra.agarrar(this.caixas)) this.sons.agarrar();
    }
  }

  // Caixa entregue: som, pontos, efeito visual e verificação de fim.
  entregarCaixa(caixa) {
    caixa.disableBody(false, false);
    this.sons.entrega();
    this.pontos += 100;
    this.entregues += 1;

    const aviso = this.add.text(caixa.x, caixa.y - 10, '+100', {
      fontFamily: FONTE, fontSize: '22px', fontStyle: 'bold', color: '#fde047'
    }).setOrigin(0.5);
    this.tweens.add({
      targets: aviso, y: aviso.y - 40, alpha: 0, duration: 800,
      onComplete: () => aviso.destroy()
    });
    this.tweens.add({
      targets: caixa, scale: 0, alpha: 0, duration: 300,
      onComplete: () => caixa.destroy()
    });

    if (this.entregues >= this.totalCaixas) this.terminarNivel();
  }

  // Nível concluído dentro do tempo.
  terminarNivel() {
    this.terminado = true;
    this.robo.setVelocity(0, 0);
    this.sons.nivelConcluido();

    // Bónus: 2 pontos por cada segundo que sobrou
    const bonus = Math.floor(this.tempoRestante) * 2;
    this.pontos += bonus;
    const novoRecorde = this.guardarRecorde();
    const texto = 'SCORE: ' + this.pontos + '  (bónus de tempo: +' + bonus + ')';

    if (this.nivel >= NIVEIS.length) {
      // Último nível: mostra o painel e depois abre os Resultados
      this.mostrarPainel('NÍVEL ' + this.nivel + ' CONCLUÍDO!', texto, 'A abrir os resultados...');
      this.time.delayedCall(2200, () => this.scene.start('GameOverScene',
        { venceu: true, pontos: this.pontos, nivel: this.nivel, novoRecorde }));
    } else {
      // Passa ao nível seguinte com ENTER ou com um toque no ecrã
      this.mostrarPainel('NÍVEL ' + this.nivel + ' CONCLUÍDO!', texto,
        '[ENTER] ou toque para o próximo nível');
      const seguinte = () => this.scene.start('GameScene',
        { nivel: this.nivel + 1, pontos: this.pontos });
      this.input.keyboard.once('keydown-ENTER', seguinte);
      // O pequeno atraso evita que o toque na garra (que acabou o nível)
      // conte também como toque para avançar
      this.time.delayedCall(600, () => this.input.once('pointerdown', seguinte));
    }
  }

  // O tempo acabou antes de entregar todas as caixas.
  tempoEsgotado() {
    this.terminado = true;
    this.robo.setVelocity(0, 0);
    this.sons.falhou();
    const novoRecorde = this.guardarRecorde();

    this.mostrarPainel('TEMPO ESGOTADO!', 'SCORE: ' + this.pontos,
      'A abrir os resultados...', '#ff6b6b');
    this.time.delayedCall(1800, () => this.scene.start('GameOverScene',
      { venceu: false, pontos: this.pontos, nivel: this.nivel, novoRecorde }));
  }

  // Guarda o recorde no localStorage. Devolve true se for novo recorde.
  guardarRecorde() {
    const recorde = Number(localStorage.getItem(CHAVE_RECORDE)) || 0;
    if (this.pontos > recorde) {
      localStorage.setItem(CHAVE_RECORDE, this.pontos);
      return true;
    }
    return false;
  }

  // Painel central (depth alto = fica por cima de tudo)
  mostrarPainel(titulo, texto, rodape, corTitulo = '#ffffff') {
    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, 600, 230, 0x0f2744, 0.94)
      .setStrokeStyle(3, 0x8ec5ff).setDepth(100);
    this.add.text(width / 2, height / 2 - 65, titulo, {
      fontFamily: FONTE, fontSize: '30px', fontStyle: 'bold', color: corTitulo
    }).setOrigin(0.5).setDepth(101);
    this.add.text(width / 2, height / 2 - 5, texto, {
      fontFamily: FONTE, fontSize: '20px', color: '#fde047', align: 'center', lineSpacing: 6
    }).setOrigin(0.5).setDepth(101);
    this.add.text(width / 2, height / 2 + 80, rodape, {
      fontFamily: FONTE, fontSize: '16px', color: COR.textoSuave
    }).setOrigin(0.5).setDepth(101);
  }

  // Manchas de óleo: sorteia "numOleos" locais da lista do nível
  criarOleos(cfg) {
    Oleo.criarTextura(this);
    this.oleos = [];
    const locais = Phaser.Utils.Array.Shuffle([...cfg.locaisOleo]);
    locais.slice(0, cfg.numOleos).forEach(([x, y]) => {
      this.oleos.push(new Oleo(this, x, y));
    });
  }

  criarSensores(lista) {
    this.sensores = lista.map(c => new Sensor(this, c));
  }

  // Caixas em posições aleatórias, mas CONTROLADAS (locais livres)
  criarCaixas(cfg) {
    this.caixas = this.add.group();
    const locais = Phaser.Utils.Array.Shuffle([...cfg.locaisCaixas]);
    locais.slice(0, cfg.totalCaixas).forEach(([x, y]) => {
      this.caixas.add(new Caixa(this, x, y));
    });
  }

  // Barra de informação, desenhada em cima da parede superior
  criarHud(width, height) {
    const estilo = { fontFamily: FONTE, fontSize: '13px', fontStyle: 'bold', color: '#ffffff' };

    this.txtScore = this.add.text(36, 12, '', estilo).setOrigin(0, 0.5);
    this.txtNivel = this.add.text(170, 12, '', estilo).setOrigin(0, 0.5);
    this.txtCaixas = this.add.text(260, 12, '', estilo).setOrigin(0, 0.5);
    this.txtTempo = this.add.text(420, 12, '', estilo).setOrigin(0, 0.5);
    this.txtGarra = this.add.text(width - 36, 12, '', estilo).setOrigin(1, 0.5);

    this.txtDerrapagem = this.add.text(width / 2, 48, 'DERRAPAGEM!', {
      fontFamily: FONTE, fontSize: '20px', fontStyle: 'bold', color: '#fde047'
    }).setOrigin(0.5).setVisible(false);

    this.add.text(width / 2, height - 12,
      '[WASD / Setas] Mover   ·   [ESPAÇO] Garra   ·   [M] Som   ·   [ESC] Menu', {
        fontFamily: FONTE, fontSize: '13px', color: '#ffffff'
      }).setOrigin(0.5);

    this.atualizarHud(false);
  }

  atualizarHud(noOleo) {
    this.txtScore.setText('SCORE: ' + String(this.pontos).padStart(5, '0'));
    this.txtNivel.setText('NÍVEL ' + this.nivel);
    this.txtCaixas.setText('ENTREGUES: ' + this.entregues + '/' + this.totalCaixas);

    const t = this.formatarTempo(this.tempoRestante);
    if (this.alarme) {
      this.txtTempo.setText('TEMPO: ' + t + ' (ALARME ×3!)').setColor('#ff6b6b');
    } else {
      this.txtTempo.setText('TEMPO: ' + t).setColor('#ffffff');
    }

    // Sensor de carga da garra
    if (this.garra.temCarga) {
      this.txtGarra.setText('GARRA: COM CARGA').setColor('#ffb02e');
    } else {
      this.txtGarra.setText('GARRA: VAZIA').setColor('#a9bdd6');
    }

    this.txtDerrapagem.setVisible(noOleo);
    this.pelicula.setAlpha(this.alarme ? 0.08 + 0.06 * Math.sin(this.relogio / 90) : 0);
  }

  // Converte segundos em "mm:ss" (ex.: 84 -> "01:24")
  formatarTempo(segundos) {
    const total = Math.ceil(segundos);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  desenharChao(width, height) {
    const g = this.add.graphics();
    g.lineStyle(1, COR.grelha, 1);
    for (let x = 0; x <= width; x += 48) g.lineBetween(x, 0, x, height);
    for (let y = 0; y <= height; y += 48) g.lineBetween(0, y, width, y);
  }

  criarZonaEntrega() {
    this.zonaEntrega = new Phaser.Geom.Rectangle(770, 190, 150, 160);
    const z = this.zonaEntrega;

    this.add.rectangle(z.centerX, z.centerY, z.width, z.height, 0x3b82f6, 0.25)
      .setStrokeStyle(3, 0x8ec5ff);

    this.add.text(z.centerX, z.centerY, 'ZONA DE\nENTREGA', {
      fontFamily: FONTE, fontSize: '16px', fontStyle: 'bold',
      color: COR.destaque, align: 'center'
    }).setOrigin(0.5);
  }

  // Paredes do nível: cada item é [x, y, largura, altura]
  criarParedes(layout) {
    this.paredes = this.physics.add.staticGroup();

    layout.forEach(([x, y, w, h]) => {
      const parede = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0x475569)
        .setStrokeStyle(2, 0x1e293b);
      this.paredes.add(parede);
    });
  }
}