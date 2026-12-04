
// ControlosToque – Botões no ecrã para jogar em telemóvel/tablet.
// ◀ ▶ rodam o robô, ▲ ▼ aceleram, GARRA agarra/larga.
// Só aparecem em ecrãs táteis. Para os veres no computador (para testar
// ou gravar o vídeo), abre o jogo com  ?toque  no fim do endereço:
//    http://localhost/Robolie/?toque

class ControlosToque {
  // aoGarra = função chamada quando se toca no botão GARRA
  constructor(scene, aoGarra) {
    // Este objeto é lido pelo Robot em cada frame (como se fossem teclas)
    this.estado = { esquerda: false, direita: false, frente: false, tras: false };

    // device.input.touch = true em dispositivos com ecrã tátil
    const tatil = scene.sys.game.device.input.touch;
    const forcado = new URLSearchParams(window.location.search).has('toque');
    if (!tatil && !forcado) return; // no computador não mostra nada

    // Setas de movimento, em cruz, no canto inferior esquerdo
    this.botao(scene, 60, 445, '◀', () => this.estado.esquerda = true, () => this.estado.esquerda = false);
    this.botao(scene, 200, 445, '▶', () => this.estado.direita = true, () => this.estado.direita = false);
    this.botao(scene, 130, 395, '▲', () => this.estado.frente = true, () => this.estado.frente = false);
    this.botao(scene, 130, 485, '▼', () => this.estado.tras = true, () => this.estado.tras = false);

    // Botão da garra, no canto inferior direito (maior)
    this.botao(scene, 850, 445, 'GARRA', aoGarra, () => {}, 48, '16px');
  }

  // Cria um botão redondo semitransparente.
  // aoCarregar / aoLibertar = o que fazer quando o dedo toca / sai.
  botao(scene, x, y, simbolo, aoCarregar, aoLibertar, raio = 32, tamanho = '26px') {
    // Círculo só visual (a transparência deixa ver o jogo por baixo)
    const circulo = scene.add.circle(x, y, raio, 0xffffff, 0.25)
      .setStrokeStyle(3, 0xffffff, 0.6).setDepth(50);

    scene.add.text(x, y, simbolo, {
      fontFamily: FONTE, fontSize: tamanho, fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(0.5).setDepth(51);

    // Zona invisível quadrada por cima, que recebe os toques
    const zona = scene.add.zone(x, y, raio * 2, raio * 2)
      .setInteractive().setDepth(52);

    const premir = () => { circulo.setFillStyle(0xffffff, 0.5); aoCarregar(); };
    const soltar = () => { circulo.setFillStyle(0xffffff, 0.25); aoLibertar(); };

    zona.on('pointerdown', premir);
    zona.on('pointerup', soltar);
    zona.on('pointerout', soltar); // o dedo saiu do botão
  }
}