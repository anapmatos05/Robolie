// Garra – Atuador que agarra e larga caixas + SENSOR DE CARGA.
// Não é um sprite: é um "controlador" ligado ao robô.

class Garra {
  constructor(scene, robo) {
    this.scene = scene;
    this.robo = robo;
    this.caixa = null;        // caixa que a garra segura (null = vazia)
    this.alcance = 40;        // distância máxima para conseguir agarrar
    this.distPonta = 44;      // distância do centro do robô à ponta da garra
    this.distCarga = 52;      // distância a que a caixa fica quando é transportada
  }

  // SENSOR DE CARGA: diz se a garra está vazia (false) ou com caixa (true)
  get temCarga() {
    return this.caixa !== null;
  }

  // Ponto à frente do robô, a uma certa distância, na direção para onde está virado
  pontoFrente(distancia) {
    return {
      x: this.robo.x + Math.cos(this.robo.rotation) * distancia,
      y: this.robo.y + Math.sin(this.robo.rotation) * distancia
    };
  }

  // Tenta agarrar a caixa mais próxima da ponta da garra
  agarrar(grupoCaixas) {
    if (this.temCarga) return false;

    const ponta = this.pontoFrente(this.distPonta);
    let maisPerto = null;
    let menorDist = this.alcance;

    // Procura, entre todas as caixas, a mais próxima que esteja ao alcance
    grupoCaixas.getChildren().forEach(caixa => {
      const d = Phaser.Math.Distance.Between(ponta.x, ponta.y, caixa.x, caixa.y);
      if (d < menorDist) {
        menorDist = d;
        maisPerto = caixa;
      }
    });

    if (!maisPerto) return false; // nenhuma caixa ao alcance

    this.caixa = maisPerto;
    // Desliga a física da caixa enquanto é transportada (false, false = continua visível)
    this.caixa.disableBody(false, false);
    // O robô fica mais pesado e derrapa mais
    this.robo.aplicarCarga(true);
    return true;
  }

  // Larga a caixa à frente do robô e devolve-a (para a cena ver se está na zona de entrega)
  largar() {
    const caixa = this.caixa;
    const p = this.pontoFrente(this.distCarga);

    // Volta a ligar a física, já na posição onde a caixa está
    caixa.enableBody(true, p.x, p.y, true, true);

    this.caixa = null;
    this.robo.aplicarCarga(false);
    return caixa;
  }

  // Chamado em cada frame: faz a caixa agarrada acompanhar o robô
  atualizar() {
    if (this.temCarga) {
      const p = this.pontoFrente(this.distCarga);
      this.caixa.setPosition(p.x, p.y);
    }
  }
}