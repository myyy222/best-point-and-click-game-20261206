/* The Last Light of Gull Rock — audio.js. One job: every sound in the game.
   All of it is synthesized with WebAudio — no audio files, no network.
   A soft sea ambience loops underneath; effects are short and quiet. */
'use strict';

const AudioSys = (() => {
  let ctx = null;
  let muted = false;
  let ambienceStarted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + (when || 0);
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol || 0.12, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ac.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, filterFreq) {
    const ac = ensure();
    if (!ac || muted) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = filterFreq || 1200;
    const g = ac.createGain();
    g.gain.value = vol || 0.15;
    src.connect(f).connect(g).connect(ac.destination);
    src.start();
  }

  function startAmbience() {
    if (ambienceStarted) return;
    const ac = ensure();
    if (!ac) return;
    ambienceStarted = true;
    // looping brown-ish sea noise, very quiet, slow swell
    const len = ac.sampleRate * 4;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      d[i] = last * 3;
    }
    const src = ac.createBufferSource();
    src.buffer = buf; src.loop = true;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 420;
    const g = ac.createGain();
    g.gain.value = 0.045;
    const lfo = ac.createOscillator();
    lfo.frequency.value = 0.08;
    const lg = ac.createGain();
    lg.gain.value = 0.02;
    lfo.connect(lg).connect(g.gain);
    src.connect(f).connect(g).connect(ac.destination);
    src.start();
    lfo.start();
  }

  function click() { tone(660, 0.06, 'triangle', 0.08); }
  function pickup() { tone(523, 0.12, 'sine', 0.12); tone(784, 0.18, 'sine', 0.12, 0.09); }
  function success() {
    tone(523, 0.15, 'sine', 0.12);
    tone(659, 0.15, 'sine', 0.12, 0.12);
    tone(784, 0.22, 'sine', 0.12, 0.24);
    tone(1047, 0.3, 'sine', 0.12, 0.36);
  }
  function gullCry() { tone(1400, 0.25, 'sawtooth', 0.05, 0, 900); tone(1500, 0.2, 'sawtooth', 0.04, 0.22, 1100); }
  function thud() { noiseBurst(0.12, 0.2, 300); tone(90, 0.12, 'sine', 0.15); }
  function strike() { noiseBurst(0.08, 0.25, 3000); tone(1800, 0.05, 'square', 0.05); }
  function ignite() {
    noiseBurst(0.7, 0.12, 900);
    tone(220, 0.8, 'sine', 0.08, 0, 660);
    tone(330, 0.8, 'sine', 0.06, 0.15, 990);
  }
  function doorCreak() { tone(140, 0.5, 'sawtooth', 0.05, 0, 90); noiseBurst(0.4, 0.06, 500); }

  function setMuted(m) { muted = m; }
  function isMuted() { return muted; }

  return { ensure, startAmbience, click, pickup, success, gullCry, thud, strike, ignite, doorCreak, setMuted, isMuted };
})();
