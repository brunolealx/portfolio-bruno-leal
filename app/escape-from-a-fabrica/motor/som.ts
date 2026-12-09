// Sons do ESCAPE FROM A FÁBRICA gerados na hora com Web Audio (sem arquivos).

export class Som {
  private ctx: AudioContext | null = null;
  private mestre: GainNode | null = null;
  private ruidoBuf: AudioBuffer | null = null;
  private musicaTimer: ReturnType<typeof setInterval> | null = null;
  private proximaNota = 0;
  private passo = 0;
  mudo = false;

  iniciar() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    try {
      this.ctx = new AudioContext();
      this.mestre = this.ctx.createGain();
      this.mestre.gain.value = this.mudo ? 0 : 0.5;
      this.mestre.connect(this.ctx.destination);
      const n = this.ctx.sampleRate;
      this.ruidoBuf = this.ctx.createBuffer(1, n, n);
      const d = this.ruidoBuf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    } catch {
      this.ctx = null;
    }
  }

  setMudo(m: boolean) {
    this.mudo = m;
    if (this.mestre) this.mestre.gain.value = m ? 0 : 0.5;
  }

  private ruido(dur: number, freq: number, vol: number, tipo: BiquadFilterType = "lowpass", queda = freq * 0.2) {
    const ctx = this.ctx;
    if (!ctx || !this.ruidoBuf || !this.mestre) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.ruidoBuf;
    const f = ctx.createBiquadFilter();
    f.type = tipo;
    f.frequency.setValueAtTime(freq, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(40, queda), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.mestre);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur);
  }

  private tom(freq: number, dur: number, vol: number, tipo: OscillatorType = "square", fim = freq, atraso = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.mestre) return;
    const t = ctx.currentTime + atraso;
    const o = ctx.createOscillator();
    o.type = tipo;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, fim), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.mestre);
    o.start(t);
    o.stop(t + dur);
  }

  tiroRebite() {
    this.ruido(0.12, 3500, 0.35, "bandpass", 800);
    this.tom(220, 0.08, 0.15, "square", 90);
  }
  tiroEscopeta() {
    this.ruido(0.35, 2500, 0.7, "lowpass", 120);
    this.tom(110, 0.25, 0.3, "sawtooth", 40);
  }
  tiroInimigo() {
    this.ruido(0.1, 2800, 0.18, "bandpass", 700);
  }
  plasma() {
    this.tom(900, 0.25, 0.12, "sawtooth", 200);
  }
  alerta() {
    this.tom(140, 0.35, 0.18, "sawtooth", 70);
    this.tom(280, 0.2, 0.08, "square", 140, 0.05);
  }
  dorInimigo() {
    this.tom(500, 0.12, 0.12, "square", 180);
  }
  morteInimigo() {
    this.ruido(0.5, 1500, 0.35, "lowpass", 80);
    this.tom(300, 0.45, 0.15, "sawtooth", 40);
  }
  dorJogador() {
    this.tom(180, 0.2, 0.25, "sawtooth", 90);
    this.ruido(0.15, 800, 0.15);
  }
  explosao() {
    this.ruido(0.9, 1200, 0.9, "lowpass", 40);
    this.tom(80, 0.6, 0.4, "sine", 25);
  }
  pegar() {
    this.tom(660, 0.07, 0.12, "triangle");
    this.tom(990, 0.1, 0.12, "triangle", 990, 0.07);
  }
  pegarArma() {
    [523, 659, 784, 1047].forEach((f, i) => this.tom(f, 0.1, 0.12, "triangle", f, i * 0.08));
  }
  porta() {
    this.ruido(0.5, 600, 0.3, "bandpass", 200);
    this.tom(70, 0.45, 0.15, "square", 50);
  }
  negado() {
    this.tom(200, 0.12, 0.15, "square", 200);
    this.tom(150, 0.18, 0.15, "square", 150, 0.13);
  }
  vazio() {
    this.tom(1200, 0.03, 0.08, "square");
  }
  // lâmina térmica: zunido do golpe, pancada na carne metálica e batida na parede
  espadaGolpe() {
    this.ruido(0.22, 1800, 0.32, "bandpass", 500);
    this.tom(420, 0.18, 0.05, "sawtooth", 160);
  }
  espadaAcerto() {
    this.ruido(0.18, 5200, 0.35, "bandpass", 1400);
    this.tom(1250, 0.2, 0.09, "triangle", 980);
    this.tom(160, 0.16, 0.22, "square", 60);
  }
  espadaParede() {
    this.tom(1900, 0.25, 0.08, "triangle", 1700);
    this.ruido(0.08, 6000, 0.18, "highpass", 3000);
  }
  impacto() {
    this.ruido(0.06, 4000, 0.12, "highpass", 2000);
  }
  vitoria() {
    [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tom(f, 0.16, 0.13, "square", f, i * 0.13));
  }
  derrota() {
    [392, 330, 262, 196, 131].forEach((f, i) => this.tom(f, 0.28, 0.14, "sawtooth", f * 0.97, i * 0.22));
  }

  // trilha industrial: baixo pulsante, bumbo e chimbal metálico
  musica(ligar: boolean) {
    if (!ligar) {
      if (this.musicaTimer) clearInterval(this.musicaTimer);
      this.musicaTimer = null;
      return;
    }
    if (!this.ctx || this.musicaTimer) return;
    const bpm = 112;
    const semi = 60 / bpm / 4;
    const baixo = [55, 0, 55, 0, 65.4, 0, 55, 0, 49, 0, 55, 0, 41.2, 0, 43.6, 0];
    this.proximaNota = this.ctx.currentTime + 0.1;
    this.musicaTimer = setInterval(() => {
      const ctx = this.ctx;
      if (!ctx || !this.mestre) return;
      while (this.proximaNota < ctx.currentTime + 0.15) {
        const p = this.passo % 16;
        const t = this.proximaNota;
        const nota = baixo[p];
        if (nota) {
          const o = ctx.createOscillator();
          o.type = "sawtooth";
          o.frequency.value = nota;
          const f = ctx.createBiquadFilter();
          f.type = "lowpass";
          f.frequency.setValueAtTime(600, t);
          f.frequency.exponentialRampToValueAtTime(120, t + semi * 1.8);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.09, t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + semi * 1.9);
          o.connect(f).connect(g).connect(this.mestre);
          o.start(t);
          o.stop(t + semi * 2);
        }
        if (p % 4 === 0) {
          const o = ctx.createOscillator();
          o.frequency.setValueAtTime(120, t);
          o.frequency.exponentialRampToValueAtTime(35, t + 0.15);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.22, t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
          o.connect(g).connect(this.mestre);
          o.start(t);
          o.stop(t + 0.2);
        }
        if (p % 4 === 2 && this.ruidoBuf) {
          const s = ctx.createBufferSource();
          s.buffer = this.ruidoBuf;
          const f = ctx.createBiquadFilter();
          f.type = "highpass";
          f.frequency.value = 7000;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.05, t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
          s.connect(f).connect(g).connect(this.mestre);
          s.start(t, Math.random() * 0.5);
          s.stop(t + 0.06);
        }
        if (p === 12 && this.passo % 64 === 60) {
          // "sirene" ocasional
          const o = ctx.createOscillator();
          o.type = "triangle";
          o.frequency.setValueAtTime(440, t);
          o.frequency.linearRampToValueAtTime(660, t + 0.4);
          o.frequency.linearRampToValueAtTime(440, t + 0.8);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.03, t);
          g.gain.linearRampToValueAtTime(0.0001, t + 0.85);
          o.connect(g).connect(this.mestre);
          o.start(t);
          o.stop(t + 0.9);
        }
        this.passo++;
        this.proximaNota += semi;
      }
    }, 30);
  }

  parar() {
    this.musica(false);
  }
}
