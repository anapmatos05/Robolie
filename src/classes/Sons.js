// Sons – Efeitos sonoros do jogo, GERADOS POR CÓDIGO (Web Audio API).
// Não usa ficheiros de áudio: cada som é um oscilador (tom) ou ruído.
// Vantagem: são sons originais, por isso não precisam de créditos.

class Sons {
  constructor(scene) {
    // O Phaser já cria um AudioContext; reaproveitamos esse.
    // Se o navegador não suportar Web Audio, fica undefined e o jogo
    // continua a funcionar, só que sem som.
    this.ctx = scene.sound.context || null;
    this.mudo = false;

    // Guardam o último instante em que o som tocou (para não repetir
    // o alarme/derrapagem 60 vezes por segundo)
    this.ultimoAlarme = 0;
    this.ultimoDerrape = 0;
  }

  // true se podemos tocar sons agora
  ativo() {
    if (!this.ctx || this.mudo) return false;
    // Os navegadores só deixam tocar áudio depois de o jogador interagir
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  // Toca um tom: frequência (Hz), duração (s), forma da onda, volume (0-1),
  // frequência final (opcional, para "deslizar") e atraso (s).
  tom(freq, dur, tipo = 'sine', vol = 0.15, freqFim = null, atraso = 0) {
    if (!this.ativo()) return;

    const t0 = this.ctx.currentTime + atraso;      // instante de início
    const osc = this.ctx.createOscillator();       // gera a onda
    const ganho = this.ctx.createGain();           // controla o volume

    osc.type = tipo;                               // 'sine', 'square', 'triangle'...
    osc.frequency.setValueAtTime(freq, t0);
    if (freqFim) osc.frequency.exponentialRampToValueAtTime(freqFim, t0 + dur);

    // Volume começa em "vol" e desce até quase 0 (evita estalidos no fim)
    ganho.gain.setValueAtTime(vol, t0);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(ganho);
    ganho.connect(this.ctx.destination);           // destination = altifalantes
    osc.start(t0);
    osc.stop(t0 + dur);
  }

  // Ruído branco filtrado (serve para o som de derrapagem)
  ruido(dur, vol = 0.1) {
    if (!this.ativo()) return;

    const n = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const dados = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) dados[i] = Math.random() * 2 - 1; // valores aleatórios

    const fonte = this.ctx.createBufferSource();
    fonte.buffer = buffer;

    // Filtro passa-banda: deixa passar só frequências médias-agudas (som "chiado")
    const filtro = this.ctx.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.frequency.value = 1500;

    const ganho = this.ctx.createGain();
    const t0 = this.ctx.currentTime;
    ganho.gain.setValueAtTime(vol, t0);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    fonte.connect(filtro);
    filtro.connect(ganho);
    ganho.connect(this.ctx.destination);
    fonte.start(t0);
  }

  // ----------------- Os sons do jogo -----------------

  // Garra a fechar: dois "cliques" agudos
  agarrar() {
    this.tom(300, 0.08, 'square', 0.1, 520);
    this.tom(520, 0.1, 'square', 0.08, null, 0.07);
  }

  // Garra a abrir: tom que desce
  largar() {
    this.tom(450, 0.12, 'square', 0.09, 220);
  }

  // Entrega: pequeno arpejo ascendente (dó-mi-sol)
  entrega() {
    this.tom(523, 0.12, 'triangle', 0.2);
    this.tom(659, 0.12, 'triangle', 0.2, null, 0.1);
    this.tom(784, 0.25, 'triangle', 0.22, null, 0.2);
  }

  // Derrapagem: chiado curto, no máximo 4 vezes por segundo
  derrapar(agora) {
    if (agora - this.ultimoDerrape < 250) return;
    this.ultimoDerrape = agora;
    this.ruido(0.18, 0.1);
  }

  // Alarme: sirene que alterna entre dois tons, a cada 450 ms
  alarme(agora) {
    if (agora - this.ultimoAlarme < 450) return;
    // Alterna entre agudo e grave conforme a "parte" do tempo
    const agudo = Math.floor(agora / 450) % 2 === 0;
    this.ultimoAlarme = agora;
    this.tom(agudo ? 880 : 660, 0.22, 'square', 0.07);
  }

  // Nível concluído: escala ascendente
  nivelConcluido() {
    [523, 659, 784, 1047].forEach((f, i) => this.tom(f, 0.18, 'triangle', 0.2, null, i * 0.12));
  }

  // Falhou (tempo esgotado): tons a descer
  falhou() {
    [440, 370, 311, 220].forEach((f, i) => this.tom(f, 0.25, 'sawtooth', 0.1, null, i * 0.18));
  }
}