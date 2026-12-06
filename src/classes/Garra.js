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
  // e impede-a de atravessar paredes. "paredes" = grupo estático de paredes.
  atualizar(paredes) {
    if (!this.temCarga) return;

    const meia = 16; // metade do lado da caixa (a caixa tem 32x32 px)

    // Repetimos até 3 vezes: ao afastar o robô de uma parede, a caixa
    // pode encostar a outra (por exemplo, num canto).
    for (let i = 0; i < 3; i++) {
      const p = this.pontoFrente(this.distCarga); // onde a caixa deveria estar
      let corrigiu = false;

      paredes.getChildren().forEach(parede => {
        const b = parede.body;

        // Quanto é que a caixa entra na parede, em cada eixo (se for <= 0, não há contacto)
        const sobreX = Math.min(p.x + meia, b.x + b.width) - Math.max(p.x - meia, b.x);
        const sobreY = Math.min(p.y + meia, b.y + b.height) - Math.max(p.y - meia, b.y);

        if (sobreX > 0 && sobreY > 0) {
          // Resolvemos pelo eixo onde a caixa entra MENOS na parede (é o caminho mais curto)
          if (sobreX < sobreY) {
            // Se a caixa está à esquerda do centro da parede, o robô recua para a esquerda
            const dir = p.x < b.x + b.width / 2 ? -1 : 1;
            this.robo.x += dir * sobreX;
            this.robo.body.velocity.x = 0; // para o robô nesse eixo
          } else {
            const dir = p.y < b.y + b.height / 2 ? -1 : 1;
            this.robo.y += dir * sobreY;
            this.robo.body.velocity.y = 0;
          }
          corrigiu = true;
        }
      });

      if (!corrigiu) break; // já não há nenhuma sobreposição: terminar
    }

    // Posição final da caixa (já com o robô corrigido)
    const f = this.pontoFrente(this.distCarga);
    this.caixa.setPosition(f.x, f.y);
  }
    // Chamado em cada frame: faz a caixa agarrada acompanhar o robô
  // e impede-a de atravessar paredes. "paredes" = grupo estático de paredes.
  atualizar(paredes) {
    if (!this.temCarga) return;

    const meia = 16; // metade do lado da caixa (a caixa tem 32x32 px)

    // Repetimos até 3 vezes: ao afastar o robô de uma parede, a caixa
    // pode encostar a outra (por exemplo, num canto).
    for (let i = 0; i < 3; i++) {
      const p = this.pontoFrente(this.distCarga); // onde a caixa deveria estar
      let corrigiu = false;

      paredes.getChildren().forEach(parede => {
        const b = parede.body;

        // Quanto é que a caixa entra na parede, em cada eixo (se for <= 0, não há contacto)
        const sobreX = Math.min(p.x + meia, b.x + b.width) - Math.max(p.x - meia, b.x);
        const sobreY = Math.min(p.y + meia, b.y + b.height) - Math.max(p.y - meia, b.y);

        if (sobreX > 0 && sobreY > 0) {
          // Resolvemos pelo eixo onde a caixa entra MENOS na parede (é o caminho mais curto)
          if (sobreX < sobreY) {
            // Se a caixa está à esquerda do centro da parede, o robô recua para a esquerda
            const dir = p.x < b.x + b.width / 2 ? -1 : 1;
            this.robo.x += dir * sobreX;
            this.robo.body.velocity.x = 0; // para o robô nesse eixo
          } else {
            const dir = p.y < b.y + b.height / 2 ? -1 : 1;
            this.robo.y += dir * sobreY;
            this.robo.body.velocity.y = 0;
          }
          corrigiu = true;
        }
      });

      if (!corrigiu) break; // já não há nenhuma sobreposição: terminar
    }

    // Posição final da caixa (já com o robô corrigido)
    const f = this.pontoFrente(this.distCarga);
    this.caixa.setPosition(f.x, f.y);
  }
}