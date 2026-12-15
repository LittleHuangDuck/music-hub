/* 音乐空间 Music Hub — 生成式音乐引擎
 * 纯 Web Audio API，无任何音频文件、无第三方依赖。
 * 1) 三档生成式电台（爵士 / 氛围 / 合成器）
 * 2) 八步节拍工坊
 */
(function () {
  "use strict";

  const STATION_ORDER = ["jazz", "ambient", "synth"];
  const state = {
    stationIndex: 0,
    playing: false,
    mode: "idle", // idle | radio | lab
    volume: 0.72
  };
  const listeners = new Set();

  let ctx = null;
  let master = null;
  let analyser = null;
  let reverbSend = null;
  let noiseBuf = null;

  const radio = { timer: null, bus: null, step: 0, nextTime: 0, station: null, noise: [] };
  const lab = { timer: null, bus: null, step: 0, nextTime: 0, bpm: 96, pattern: null, start: 0 };

  /* ------------------------------------------------------------------ */
  /* 基础工具                                                            */
  /* ------------------------------------------------------------------ */

  function mtof(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function makeImpulse(seconds, decay) {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return buffer;
  }

  function ensure() {
    if (ctx) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) throw new Error("Web Audio API is not supported");
    ctx = new AudioCtor();

    master = ctx.createGain();
    master.gain.value = state.volume;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 20;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.22;

    analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.82;

    master.connect(compressor);
    compressor.connect(analyser);
    analyser.connect(ctx.destination);

    // 混响：带低频切的算法混响，避免低频变浑
    const convolver = ctx.createConvolver();
    convolver.buffer = makeImpulse(2.8, 2.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.3;
    const highpass = ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 190;
    reverbSend = ctx.createGain();
    reverbSend.gain.value = 1;
    reverbSend.connect(highpass);
    highpass.connect(convolver);
    convolver.connect(wet);
    wet.connect(master);

    // 2 秒白噪声，用于鼓、雨声与空气感
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const noiseData = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseData.length; i += 1) {
      noiseData[i] = Math.random() * 2 - 1;
    }
  }

  function makeBus(withReverb) {
    const bus = ctx.createGain();
    bus.gain.value = 1;
    bus.connect(master);
    if (withReverb) bus.connect(reverbSend);
    return bus;
  }

  function fadeOutBus(bus) {
    if (!bus) return;
    try {
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    } catch (error) {
      /* 忽略已断开的节点 */
    }
    window.setTimeout(function () {
      try { bus.disconnect(); } catch (error) { /* noop */ }
    }, 900);
  }

  /* ------------------------------------------------------------------ */
  /* 乐器与音色                                                          */
  /* ------------------------------------------------------------------ */

  function synth(o) {
    if (!ctx) return;
    const bus = o.bus;
    if (!bus) return;
    const t = o.t;
    const osc = ctx.createOscillator();
    osc.type = o.type || "sine";
    osc.frequency.setValueAtTime(mtof(o.midi), t);
    if (o.slideTo) {
      osc.frequency.exponentialRampToValueAtTime(mtof(o.slideTo), t + (o.slideTime || 0.12));
    }
    if (o.detune) osc.detune.setValueAtTime(o.detune, t);

    let node = osc;
    if (o.cutoff) {
      const filter = ctx.createBiquadFilter();
      filter.type = o.filterType || "lowpass";
      filter.frequency.setValueAtTime(o.cutoff, t);
      filter.Q.setValueAtTime(o.q || 0.7, t);
      if (o.cutoffEnd) {
        filter.frequency.exponentialRampToValueAtTime(o.cutoffEnd, t + Math.max(o.dur || 0.2, 0.1));
      }
      node.connect(filter);
      node = filter;
    }

    const gain = ctx.createGain();
    const attack = Math.max(0.002, o.attack || 0.01);
    const decay = Math.max(0.01, o.decay || 0.2);
    const sustain = clamp(o.sustain === undefined ? 0.5 : o.sustain, 0.001, 1);
    const release = Math.max(0.02, o.release || 0.3);
    const peak = Math.max(0.0002, o.gain || 0.08);
    const sustainLevel = Math.max(0.0002, peak * sustain);
    const t1 = t + attack;
    const t2 = t1 + decay;
    const t3 = Math.max(t2, t + Math.max(o.dur || 0.01, 0.01));

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t1);
    gain.gain.exponentialRampToValueAtTime(sustainLevel, t2);
    gain.gain.setValueAtTime(sustainLevel, t3);
    gain.gain.exponentialRampToValueAtTime(0.0001, t3 + release);
    node.connect(gain);

    let destination = gain;
    if (o.pan) {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(clamp(o.pan, -1, 1), t);
      gain.connect(panner);
      destination = panner;
    }
    destination.connect(bus);
    osc.start(t);
    osc.stop(t3 + release + 0.06);
  }

  function noiseHit(t, dur, gainValue, filterType, freq, q, bus, pan) {
    if (!ctx || !bus) return;
    const source = ctx.createBufferSource();
    source.buffer = noiseBuf;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, t);
    filter.Q.setValueAtTime(q || 0.7, t);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainValue, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    source.connect(filter);
    filter.connect(gain);
    let destination = gain;
    if (pan) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      gain.connect(panner);
      destination = panner;
    }
    destination.connect(bus);
    source.start(t, Math.random() * 1.2);
    source.stop(t + dur + 0.03);
  }

  function kick(t, gainValue, bus) {
    if (!ctx || !bus) return;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(43, t + 0.14);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(gainValue, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(t);
    osc.stop(t + 0.37);
  }

  function addNoiseBed(kind, bus) {
    if (!ctx || !bus) return;
    const source = ctx.createBufferSource();
    source.buffer = noiseBuf;
    source.loop = true;
    let node = source;
    let level = 0.004;

    if (kind === "jazz") {
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 800;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 4200;
      node.connect(hp);
      hp.connect(lp);
      node = lp;
      level = 0.006;
    } else if (kind === "ambient") {
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 520;
      lp.Q.value = 0.4;
      node.connect(lp);
      node = lp;
      level = 0.03;
    } else {
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 5500;
      node.connect(hp);
      node = hp;
      level = 0.002;
    }

    const gain = ctx.createGain();
    gain.gain.value = level;
    node.connect(gain);
    gain.connect(bus);
    source.start();
    radio.noise.push(source);
  }

  /* ------------------------------------------------------------------ */
  /* 三档生成式电台的乐句                                                */
  /* ------------------------------------------------------------------ */

  function jazzPattern(step, t, bus) {
    const s = step % 16;
    const bar = Math.floor(step / 16) % 4;
    const beat = 60 / 76;
    const chords = [
      [50, 53, 57, 60, 64], // Dm9
      [43, 53, 57, 59, 64], // G13
      [48, 52, 55, 59, 62], // Cmaj9
      [40, 55, 59, 62, 66]  // Em9
    ];
    const chord = chords[bar];

    if (s === 0) {
      chord.forEach(function (midi, index) {
        synth({
          t: t, bus: bus, midi: midi, dur: beat * 3.4, gain: 0.027, type: "triangle",
          attack: 0.09, decay: 1.1, sustain: 0.35, release: 1.2, cutoff: 1700, q: 0.7,
          pan: (index - 2) * 0.16
        });
      });
      synth({
        t: t, bus: bus, midi: chord[0], dur: beat * 1.4, gain: 0.095, type: "sine",
        attack: 0.02, decay: 0.8, sustain: 0.35, release: 0.8
      });
      synth({
        t: t + beat * 2.5, bus: bus, midi: chord[0], dur: beat * 0.9, gain: 0.05, type: "sine",
        attack: 0.03, decay: 0.6, sustain: 0.3, release: 0.7
      });
    }

    if (s === 6 || s === 10) {
      [chord[2], chord[3], chord[4]].forEach(function (midi, index) {
        synth({
          t: t, bus: bus, midi: midi, dur: 0.28, gain: 0.016, type: "sine",
          attack: 0.01, decay: 0.35, sustain: 0.1, release: 0.4, pan: (index - 1) * 0.2
        });
      });
    }

    const melodies = [
      [[2, 69, 2], [6, 72, 2], [10, 74, 2], [14, 72, 2]],
      [[0, 71, 2], [4, 74, 2], [8, 76, 3], [12, 74, 2]],
      [[2, 76, 2], [6, 79, 2], [10, 76, 2], [14, 74, 2]],
      [[0, 71, 2], [4, 74, 2], [8, 72, 3], [12, 69, 2]]
    ];
    melodies[bar].forEach(function (event) {
      if (s === event[0]) {
        synth({
          t: t, bus: bus, midi: event[1], dur: beat * event[2] * 0.85, gain: 0.048, type: "sine",
          attack: 0.025, decay: 0.45, sustain: 0.5, release: 0.55, cutoff: 2400, q: 0.5
        });
      }
    });

    if (s === 0 || s === 8 || s === 10) kick(t, s === 0 ? 0.26 : 0.17, bus);
    if (s === 4 || s === 12) {
      noiseHit(t, 0.22, 0.022, "bandpass", 2400, 0.8, bus);
      noiseHit(t, 0.05, 0.012, "bandpass", 5000, 1, bus);
    }
    if (s % 2 === 0) noiseHit(t, 0.035, 0.007, "highpass", 6500, 0.5, bus, 0.18);
  }

  function ambientPattern(step, t, bus) {
    const s = step % 32;
    const index = Math.floor(step / 32) % 4;
    const beat = 60 / 50;
    const chords = [
      [50, 57, 61, 64, 66], // Dmaj9
      [47, 54, 57, 62, 64], // Bm11
      [43, 50, 54, 57, 59], // Gmaj9
      [45, 52, 54, 59, 61]  // A6/9
    ];
    const chord = chords[index];

    if (s === 0) {
      chord.forEach(function (midi, i) {
        synth({
          t: t, bus: bus, midi: midi, dur: beat * 7.2, gain: 0.036, type: "sine",
          attack: 2.2, decay: 1.8, sustain: 0.72, release: 3.2, pan: (i - 2) * 0.22
        });
      });
      synth({
        t: t, bus: bus, midi: chord[0], dur: beat * 3.6, gain: 0.072, type: "sine",
        attack: 1.2, decay: 1.5, sustain: 0.7, release: 2.4
      });
      synth({
        t: t, bus: bus, midi: chord[2], dur: beat * 5.5, gain: 0.02, type: "triangle",
        attack: 2.8, decay: 1.2, sustain: 0.6, release: 3, pan: 0.25
      });
    }

    const bells = [
      [[4, 78, 2.4], [12, 81, 2.6], [22, 74, 2.2], [30, 76, 2.2]],
      [[2, 78, 2.2], [10, 83, 2.6], [20, 81, 2.4], [28, 76, 2.2]],
      [[4, 79, 2.2], [14, 83, 2.4], [22, 81, 2.4], [30, 86, 2.8]],
      [[2, 81, 2.4], [10, 85, 2.6], [20, 83, 2.4], [28, 88, 2.8]]
    ];
    bells[index].forEach(function (event) {
      if (s === event[0]) {
        const pan = event[1] % 2 === 0 ? 0.22 : -0.22;
        synth({
          t: t, bus: bus, midi: event[1], dur: 0.12, gain: 0.032, type: "sine",
          attack: 0.02, decay: event[2], sustain: 0.04, release: 2.2, cutoff: 4000, q: 0.4, pan: pan
        });
        synth({
          t: t, bus: bus, midi: event[1] + 12, dur: 0.12, gain: 0.007, type: "sine",
          attack: 0.02, decay: event[2] * 0.7, sustain: 0.03, release: 1.6, pan: pan
        });
      }
    });

    if (s === 16) kick(t, 0.11, bus);
    if (s % 8 === 4) noiseHit(t, 0.04, 0.004, "highpass", 7000, 0.4, bus, -0.2);
  }

  function synthPattern(step, t, bus) {
    const s = step % 16;
    const bar = Math.floor(step / 16) % 4;
    const beat = 60 / 104;
    const chords = [
      [41, 45, 48, 52, 57], // Fmaj7
      [43, 47, 50, 53, 55], // G7
      [40, 43, 47, 50, 52], // Em7
      [45, 48, 52, 55, 59]  // Am7
    ];
    const chord = chords[bar];

    if (s === 0) {
      chord.forEach(function (midi, i) {
        synth({
          t: t, bus: bus, midi: midi, dur: beat * 3.5, gain: 0.022, type: "sawtooth",
          attack: 0.05, decay: 1.1, sustain: 0.5, release: 0.9, cutoff: 1100, q: 2,
          pan: (i - 2) * 0.18
        });
      });
    }

    if (s % 2 === 0) {
      let bassMid = chord[0];
      if (s === 6 || s === 14) bassMid += 12;
      else if (s === 8) bassMid += 7;
      synth({
        t: t, bus: bus, midi: bassMid, dur: 0.16, gain: 0.082, type: "sawtooth",
        attack: 0.005, decay: 0.13, sustain: 0.35, release: 0.09, cutoff: 480, q: 2
      });
    }

    const arpNotes = [chord[1] + 12, chord[2] + 12, chord[3] + 12, chord[4] + 12, chord[3] + 12, chord[2] + 12, chord[4] + 12, chord[2] + 12];
    synth({
      t: t, bus: bus, midi: arpNotes[s % 8], dur: 0.12, gain: 0.026, type: "sawtooth",
      attack: 0.005, decay: 0.1, sustain: 0.2, release: 0.1, cutoff: 1500 + (s % 4) * 300, q: 2, pan: 0.24
    });

    const leads = [
      [[0, 72, 3], [4, 76, 2], [8, 79, 2], [12, 77, 2], [14, 76, 1]],
      [[0, 74, 3], [4, 79, 2], [8, 83, 2], [12, 81, 2], [14, 79, 1]],
      [[0, 71, 2], [4, 74, 2], [8, 79, 2], [12, 76, 2], [14, 74, 1]],
      [[0, 72, 2], [4, 76, 2], [8, 81, 3], [12, 79, 2], [14, 76, 1]]
    ];
    leads[bar].forEach(function (event) {
      if (s === event[0]) {
        synth({
          t: t, bus: bus, midi: event[1], dur: (beat / 4) * event[2] * 1.8, gain: 0.036,
          type: "triangle", attack: 0.02, decay: 0.3, sustain: 0.55, release: 0.25, cutoff: 2600, q: 0.6
        });
      }
    });

    if (s % 4 === 0) kick(t, s === 0 ? 0.4 : 0.32, bus);
    if (s === 4 || s === 12) {
      noiseHit(t, 0.16, 0.15, "bandpass", 1900, 0.9, bus);
      synth({
        t: t, bus: bus, midi: 45, dur: 0.08, gain: 0.055, type: "triangle",
        attack: 0.005, decay: 0.08, sustain: 0.1, release: 0.06
      });
    }
    if (s % 2 === 0) noiseHit(t, 0.045, 0.038, "highpass", 8000, 0.6, bus, 0.2);
    if (s % 4 === 2) noiseHit(t, 0.16, 0.026, "highpass", 6000, 0.6, bus, -0.15);
  }

  const STATIONS = {
    jazz: { bpm: 76, loop: 64, pattern: jazzPattern, noise: "jazz" },
    ambient: { bpm: 50, loop: 128, pattern: ambientPattern, noise: "ambient" },
    synth: { bpm: 104, loop: 64, pattern: synthPattern, noise: "synth" }
  };

  /* ------------------------------------------------------------------ */
  /* 电台调度                                                            */
  /* ------------------------------------------------------------------ */

  function radioTick() {
    if (!ctx || !radio.station || state.mode !== "radio") return;
    const now = ctx.currentTime;
    if (radio.nextTime < now - 0.25) radio.nextTime = now + 0.05;
    while (radio.nextTime < now + 0.2) {
      const def = radio.station;
      def.pattern(radio.step % def.loop, radio.nextTime, radio.bus);
      radio.step += 1;
      radio.nextTime += 60 / def.bpm / 4;
    }
  }

  function stopRadioNodes() {
    if (radio.timer) {
      window.clearInterval(radio.timer);
      radio.timer = null;
    }
    radio.noise.forEach(function (source) {
      try { source.stop(); } catch (error) { /* noop */ }
    });
    radio.noise = [];
    fadeOutBus(radio.bus);
    radio.bus = null;
    radio.station = null;
    radio.step = 0;
    radio.nextTime = 0;
  }

  function startRadio() {
    ensure();
    if (ctx.state === "suspended") ctx.resume();
    const id = STATION_ORDER[state.stationIndex] || STATION_ORDER[0];
    const def = STATIONS[id];
    stopLabNodes();
    stopRadioNodes();
    state.mode = "radio";
    state.playing = true;
    radio.station = def;
    radio.bus = makeBus(true);
    radio.step = 0;
    radio.nextTime = ctx.currentTime + 0.08;
    addNoiseBed(def.noise, radio.bus);
    radio.timer = window.setInterval(radioTick, 25);
    radioTick();
    emit();
  }

  function toggleRadio() {
    if (state.mode === "radio") {
      if (state.playing) {
        state.playing = false;
        if (ctx) ctx.suspend();
        emit();
      } else {
        state.playing = true;
        if (ctx) ctx.resume();
        emit();
      }
      return;
    }
    startRadio();
  }

  function selectStation(index) {
    const total = STATION_ORDER.length;
    const next = ((index % total) + total) % total;
    if (next === state.stationIndex) return;
    state.stationIndex = next;
    if (state.mode === "radio" && state.playing) {
      startRadio();
    } else if (state.mode === "radio" && !state.playing) {
      // 暂停状态下换台：下次播放从新电台开始
      stopRadioNodes();
      state.mode = "idle";
      state.playing = false;
      emit();
    } else {
      emit();
    }
  }

  function cycleStation(direction) {
    selectStation(state.stationIndex + direction);
  }

  /* ------------------------------------------------------------------ */
  /* 节拍工坊                                                            */
  /* ------------------------------------------------------------------ */

  const BASS_NOTES = [36, 39, 41, 43, 46, 48, 46, 43]; // C 小调五声音阶

  function labTick() {
    if (!ctx || !lab.bus || state.mode !== "lab") return;
    const now = ctx.currentTime;
    if (lab.nextTime < now - 0.25) lab.nextTime = now + 0.05;
    while (lab.nextTime < now + 0.2) {
      const step = lab.step % 8;
      const t = lab.nextTime;
      const pattern = lab.pattern;
      if (pattern) {
        if (pattern.kick && pattern.kick[step]) kick(t, 0.45, lab.bus);
        if (pattern.snare && pattern.snare[step]) {
          noiseHit(t, 0.17, 0.17, "bandpass", 1900, 0.9, lab.bus, -0.08);
          synth({ t: t, bus: lab.bus, midi: 46, dur: 0.07, gain: 0.05, type: "triangle", attack: 0.004, decay: 0.07, sustain: 0.1, release: 0.05 });
        }
        if (pattern.hat && pattern.hat[step]) noiseHit(t, 0.04, 0.065, "highpass", 8200, 0.6, lab.bus, 0.22);
        if (pattern.bass && pattern.bass[step]) {
          synth({
            t: t, bus: lab.bus, midi: BASS_NOTES[step], dur: 0.17, gain: 0.14, type: "triangle",
            attack: 0.008, decay: 0.12, sustain: 0.4, release: 0.1, cutoff: 620, q: 1.2
          });
        }
      }
      lab.step += 1;
      lab.nextTime += 60 / lab.bpm / 2;
    }
  }

  function stopLabNodes() {
    if (lab.timer) {
      window.clearInterval(lab.timer);
      lab.timer = null;
    }
    fadeOutBus(lab.bus);
    lab.bus = null;
    lab.step = 0;
    lab.nextTime = 0;
  }

  function startLab() {
    ensure();
    if (ctx.state === "suspended") ctx.resume();
    stopRadioNodes();
    stopLabNodes();
    if (!lab.pattern) return;
    state.mode = "lab";
    state.playing = true;
    lab.bus = makeBus(false);
    lab.step = 0;
    lab.start = ctx.currentTime + 0.08;
    lab.nextTime = lab.start;
    lab.timer = window.setInterval(labTick, 25);
    labTick();
    emit();
  }

  function stopLab() {
    stopLabNodes();
    if (state.mode === "lab") {
      state.mode = "idle";
      state.playing = false;
    }
    emit();
  }

  function setLabPattern(pattern) {
    lab.pattern = pattern;
  }

  function setLabBpm(bpm) {
    const next = clamp(Number(bpm) || 96, 60, 160);
    if (next === lab.bpm) return;
    lab.bpm = next;
    if (state.mode === "lab" && state.playing && lab.pattern) {
      startLab();
    }
  }

  function getLabStep() {
    if (!ctx || state.mode !== "lab" || !state.playing) return -1;
    const stepDuration = 60 / lab.bpm / 2;
    const elapsed = ctx.currentTime - lab.start;
    if (elapsed < 0) return -1;
    return Math.floor(elapsed / stepDuration) % 8;
  }

  /* ------------------------------------------------------------------ */
  /* 对外接口                                                            */
  /* ------------------------------------------------------------------ */

  function getState() {
    return {
      stationIndex: state.stationIndex,
      playing: state.playing,
      mode: state.mode,
      volume: state.volume,
      radioPlaying: state.mode === "radio" && state.playing,
      labPlaying: state.mode === "lab" && state.playing,
      labBpm: lab.bpm
    };
  }

  function emit() {
    const snapshot = getState();
    listeners.forEach(function (listener) {
      try { listener(snapshot); } catch (error) { /* 单个监听器失败不影响其它 */ }
    });
  }

  function subscribe(listener) {
    listeners.add(listener);
    return function () { listeners.delete(listener); };
  }

  function setVolume(value) {
    state.volume = clamp(Number(value) || 0, 0, 1);
    if (master && ctx) {
      master.gain.setTargetAtTime(state.volume, ctx.currentTime, 0.03);
    }
  }

  function getLevels() {
    if (!ctx || !analyser) return null;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    return data;
  }

  window.MusicEngine = {
    toggleRadio: toggleRadio,
    selectStation: selectStation,
    cycleStation: cycleStation,
    startRadio: startRadio,
    // 节拍工坊
    startLab: startLab,
    stopLab: stopLab,
    setLabPattern: setLabPattern,
    setLabBpm: setLabBpm,
    getLabStep: getLabStep,
    // 状态
    getState: getState,
    subscribe: subscribe,
    setVolume: setVolume,
    getLevels: getLevels
  };
})();
