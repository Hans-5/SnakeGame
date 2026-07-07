// Procedural chiptune engine using Web Audio API
const Audio = (() => {
  let ctx = null;
  let masterGain = null;
  let scheduler = null;
  let currentNote = 0;
  let nextNoteTime = 0;
  let tempo = 140; // BPM
  let activeTrack = null;
  let running = false;

  const NOTES = {
    C3:131,D3:147,E3:165,F3:175,G3:196,A3:220,B3:247,
    C4:262,D4:294,E4:330,F4:349,G4:392,A4:440,B4:494,
    C5:523,D5:587,E5:659,F5:698,G5:784,A5:880,
    _:0 // rest
  };

  const TRACKS = {
    lobby: [
      NOTES.E4,NOTES._,NOTES.G4,NOTES._,NOTES.A4,NOTES._,NOTES.C5,NOTES._,
      NOTES.A4,NOTES._,NOTES.G4,NOTES._,NOTES.E4,NOTES._,NOTES._,NOTES._,
      NOTES.D4,NOTES._,NOTES.F4,NOTES._,NOTES.A4,NOTES._,NOTES.B4,NOTES._,
      NOTES.A4,NOTES._,NOTES.F4,NOTES._,NOTES.D4,NOTES._,NOTES._,NOTES._
    ],
    game: [
      NOTES.C4,NOTES.E4,NOTES.G4,NOTES.E4,NOTES.C4,NOTES.G3,NOTES.A3,NOTES.B3,
      NOTES.C4,NOTES.E4,NOTES.G4,NOTES.A4,NOTES.G4,NOTES.E4,NOTES.C4,NOTES._,
      NOTES.F3,NOTES.A3,NOTES.C4,NOTES.A3,NOTES.F3,NOTES.C4,NOTES.D4,NOTES.E4,
      NOTES.F4,NOTES.E4,NOTES.D4,NOTES.C4,NOTES.B3,NOTES.A3,NOTES.G3,NOTES._
    ]
  };

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.6;
    masterGain.connect(ctx.destination);
  }

  function playNote(freq, time, duration) {
    if (!freq) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(masterGain);
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration * 0.8);
    osc.start(time);
    osc.stop(time + duration);
  }

  function scheduleNotes() {
    const secondsPerBeat = 60 / tempo;
    const noteLen = secondsPerBeat * 0.5;
    while (nextNoteTime < ctx.currentTime + 0.2) {
      const track = TRACKS[activeTrack];
      playNote(track[currentNote % track.length], nextNoteTime, noteLen);
      currentNote++;
      nextNoteTime += secondsPerBeat * 0.5;
    }
    scheduler = setTimeout(scheduleNotes, 50);
  }

  function start(track) {
    init();
    if (!isMusicOn()) return; // respect music toggle
    if (ctx.state === 'suspended') ctx.resume();
    stop();
    activeTrack = track;
    currentNote = 0;
    nextNoteTime = ctx.currentTime + 0.05;
    running = true;
    scheduleNotes();
  }

  function stop() {
    clearTimeout(scheduler);
    running = false;
  }

  function setTempo(bpm) {
    tempo = Math.max(80, Math.min(300, bpm));
  }

  function getTempo() { return tempo; }

  function playDead() {
    if (!isSfxOn()) return;
    init();
    if (ctx.state === 'suspended') ctx.resume();
    const freqs = [330, 262, 220, 147];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g   = ctx.createGain();
      osc.connect(g); g.connect(masterGain);
      osc.type = 'sawtooth';
      osc.frequency.value = f;
      const t = ctx.currentTime + i * 0.13;
      g.gain.setValueAtTime(0.5, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.start(t); osc.stop(t + 0.13);
    });
  }

  function playWin() {
    if (!isSfxOn()) return;
    init();
    if (ctx.state === 'suspended') ctx.resume();
    const freqs = [262, 330, 392, 523, 659];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g   = ctx.createGain();
      osc.connect(g); g.connect(masterGain);
      osc.type = 'square';
      osc.frequency.value = f;
      const t = ctx.currentTime + i * 0.1;
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.start(t); osc.stop(t + 0.1);
    });
  }

  function playEat() {
    if (!isSfxOn()) return;
    init();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.connect(g); g.connect(masterGain);
    osc.type = 'square';
    osc.frequency.setValueAtTime(523, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.06);
    g.gain.setValueAtTime(0.3, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.09);
  }

  function playSelect() {
    if (!isSfxOn()) return;
    init();
    if (ctx.state === 'suspended') ctx.resume();
    // Short white-noise tick — sits outside the chiptune frequency range
    const bufSize = ctx.sampleRate * 0.04;
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = ctx.createBufferSource();
    const g   = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 4000; // only high freq — won't clash with BGM
    src.buffer = buf;
    src.connect(filter); filter.connect(g); g.connect(masterGain);
    g.gain.setValueAtTime(0.18, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
    src.start(ctx.currentTime);
  }

  function playConfirm() {
    if (!isSfxOn()) return;
    init();
    if (ctx.state === 'suspended') ctx.resume();
    [392, 523].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g   = ctx.createGain();
      osc.connect(g); g.connect(masterGain);
      osc.type = 'square';
      osc.frequency.value = f;
      const t = ctx.currentTime + i * 0.08;
      g.gain.setValueAtTime(0.25, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.start(t); osc.stop(t + 0.08);
    });
  }

  function playSpawn() {
    if (!isSfxOn()) return;
    init();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.connect(g); g.connect(masterGain);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.05);
    g.gain.setValueAtTime(0.2, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.08);
  }

  return { start, stop, setTempo, getTempo, init, playDead, playWin, playEat, playSpawn, playSelect, playConfirm };
})();
