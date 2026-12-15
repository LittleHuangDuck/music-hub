(() => {
  "use strict";

  const SHELF_KEY = "music-hub:oracle-shelf:v1";
  const SAMPLE_RATE = 44100;
  const BARS = 8;
  const DEFAULT_PROMPT = "雨后的蓝色清晨";
  const NOTE_NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

  const SCALES = {
    aeolian: { name: "自然小调", en: "AEOLIAN", tones: [0, 2, 3, 5, 7, 8, 10] },
    dorian: { name: "多利亚", en: "DORIAN", tones: [0, 2, 3, 5, 7, 9, 10] },
    ionian: { name: "大调", en: "IONIAN", tones: [0, 2, 4, 5, 7, 9, 11] },
    lydian: { name: "利底亚", en: "LYDIAN", tones: [0, 2, 4, 6, 7, 9, 11] },
    mixolydian: { name: "混合利底亚", en: "MIXOLYDIAN", tones: [0, 2, 4, 5, 7, 9, 10] }
  };

  const PROGRESSIONS = [
    [0, 3, 4, 3],
    [0, 5, 3, 4],
    [0, 4, 5, 3],
    [0, 2, 3, 4],
    [5, 3, 0, 4],
    [0, 6, 3, 4],
    [0, 3, 6, 4]
  ];

  const PALETTES = {
    rain: { name: "雨夜蓝", bg: "#16333a", deep: "#07171b", accent: "#ffb454", soft: "#7fc8ff", light: "#f4ead7", labelText: "#1b130c" },
    rose: { name: "霓虹玫", bg: "#3a1526", deep: "#150810", accent: "#ff7aa8", soft: "#ffd27a", light: "#fff1df", labelText: "#2a0d1a" },
    mint: { name: "薄荷绿", bg: "#12342c", deep: "#061612", accent: "#c8e64b", soft: "#7de0c3", light: "#f5f1da", labelText: "#15210c" },
    ink: { name: "墨蓝", bg: "#131a2e", deep: "#070a15", accent: "#9ab7ff", soft: "#f2c94c", light: "#f1eee6", labelText: "#101527" },
    clay: { name: "陶土橙", bg: "#4a2418", deep: "#200e08", accent: "#ff9f5a", soft: "#ffd7a8", light: "#fff3e3", labelText: "#2b1408" },
    dusk: { name: "暮紫", bg: "#2b2347", deep: "#100b21", accent: "#ffc857", soft: "#c8a8ff", light: "#f5edff", labelText: "#211631" },
    paper: { name: "旧纸", bg: "#d9c7a7", deep: "#b39c78", accent: "#d9502b", soft: "#1e6a58", light: "#fff8ec", labelText: "#1a1410" },
    night: { name: "深海墨", bg: "#0e1a1f", deep: "#030809", accent: "#ff6b4a", soft: "#9be8d8", light: "#f6efe0", labelText: "#210b06" }
  };

  const MOODS = [
    { id: "rain", label: "雨夜", scales: ["aeolian", "dorian"], bpm: [72, 88], palettes: ["rain", "ink", "night"], words: ["雨", "窗", "咖啡", "夜", "慢", "冬", "海", "蓝", "孤", "凉", "泪", "灰", "伞", "屋檐", "傍晚", "阴", "失眠", "酒"] },
    { id: "dawn", label: "清晨", scales: ["ionian", "lydian"], bpm: [88, 102], palettes: ["paper", "clay", "mint"], words: ["晨", "早", "光", "太阳", "阳光", "花", "风", "春", "清", "鸟", "醒来", "新", "甜", "暖", "晴", "云"] },
    { id: "neon", label: "霓虹", scales: ["dorian", "mixolydian"], bpm: [98, 112], palettes: ["rose", "dusk", "night"], words: ["霓虹", "城市", "街", "灯", "车", "晚", "跑", "电", "蒸汽", "楼", "地铁", "天台", "便利店", "红", "粉", "闪"] },
    { id: "dream", label: "浮游", scales: ["lydian", "dorian"], bpm: [74, 92], palettes: ["dusk", "ink", "mint"], words: ["梦", "星", "宇宙", "远", "飞", "风", "飘", "鲸", "月", "银河", "失重", "夏", "岛", "空"] },
    { id: "warm", label: "暖焰", scales: ["mixolydian", "ionian"], bpm: [92, 106], palettes: ["clay", "rose", "rain"], words: ["暖", "火", "家", "爱", "你", "拥抱", "旧", "木", "笑", "路", "自行车", "晚霞", "橘", "糖"] }
  ];

  const KICK_PATTERNS = [
    [0, 2],
    [0, 1.5, 2.5],
    [0, 2, 3.5],
    [0, 2, 2.5, 3],
    [0, 1, 2, 3],
    [0, 1.75, 2.5],
    [0, 2.75, 3.25]
  ];

  const BASS_PATTERNS = [
    [0, 2],
    [0, 1.5, 2.5],
    [0, 2, 3],
    [0, 0.75, 2, 3.25],
    [0, 1, 2, 2.5],
    [0, 2, 2.5, 3]
  ];

  const ARP_CONTOUR = [0, 4, 2, 7, 4, 9, 7, 2];

  const $ = (id) => document.getElementById(id);
  const els = {};
  const IDS = [
    "oracleForm", "oraclePrompt", "oracleSubmit", "oracleSubmitLabel", "oracleHint",
    "oracleStage", "stageState", "oracleDeck", "oracleSleeve", "oracleVinyl", "discTitle", "discMeta",
    "oracleViz", "oracleSeed", "oracleSerial", "oracleTitle", "oracleQuote", "oracleTags",
    "oraclePlay", "oraclePlayIcon", "oraclePlayLabel", "oracleReroll", "oracleCopy", "oracleDownload",
    "oracleSave", "oracleStatus", "oracleShelf", "oracleShelfEmpty"
  ];

  function cacheEls() {
    IDS.forEach((id) => { els[id] = $(id); });
  }

  // ---------------------------------------------------------------------------
  // Deterministic randomness
  // ---------------------------------------------------------------------------

  function cyrb128(str) {
    let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
    for (let i = 0, k; i < str.length; i++) {
      k = str.charCodeAt(i);
      h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
      h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
      h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
      h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
    }
    h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
    h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
    h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
    h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
    return [(h1 ^ h2 ^ h3 ^ h4) >>> 0, (h2 ^ h1) >>> 0, (h3 ^ h1) >>> 0, (h4 ^ h1) >>> 0];
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hex8(n) {
    return (n >>> 0).toString(16).padStart(8, "0");
  }

  function normalizePrompt(raw) {
    const text = String(raw == null ? "" : raw).replace(/\s+/g, " ").trim().slice(0, 48);
    return text || "此刻";
  }

  function truncate(text, max) {
    return text.length > max ? text.slice(0, max) + "…" : text;
  }

  function detectMood(prompt, rng) {
    const lower = prompt.toLowerCase();
    const scored = MOODS.map((mood) => ({
      mood,
      score: mood.words.reduce((total, word) => total + (lower.includes(word) ? 1 : 0), 0)
    }));
    const max = Math.max(...scored.map((entry) => entry.score));
    const candidates = scored.filter((entry) => entry.score === max).map((entry) => entry.mood);
    return candidates[Math.floor(rng() * candidates.length)];
  }

  function deriveConfig(rawPrompt, rawVariation) {
    const prompt = normalizePrompt(rawPrompt);
    const variation = Math.max(0, Math.floor(Number(rawVariation) || 0));
    const parts = cyrb128(`${prompt}::${variation}::oracle-v1`);
    const rng = mulberry32(parts[0] ^ parts[1] ^ parts[2]);
    const mood = detectMood(prompt, rng);
    const scaleId = mood.scales[Math.floor(rng() * mood.scales.length)];
    const scale = { id: scaleId, name: SCALES[scaleId].name, en: SCALES[scaleId].en, tones: SCALES[scaleId].tones };
    const rootPc = Math.floor(rng() * 12);
    const bpm = Math.round(mood.bpm[0] + rng() * (mood.bpm[1] - mood.bpm[0]));
    const progression = PROGRESSIONS[Math.floor(rng() * PROGRESSIONS.length)];
    const paletteId = mood.palettes[Math.floor(rng() * mood.palettes.length)];
    const palette = PALETTES[paletteId];
    const drumStyle = ["soft", "straight", "broken"][Math.floor(rng() * 3)];
    const density = 0.56 + rng() * 0.28;
    const coverStyle = ["orbit", "waves", "blocks"][Math.floor(rng() * 3)];
    const musicSeed = (Math.floor(rng() * 0xffffffff) ^ parts[3]) >>> 0;
    const coverSeed = (Math.floor(rng() * 0xffffffff) ^ parts[2]) >>> 0;
    const issue = 1000 + (parts[3] % 9000);
    return {
      prompt,
      variation,
      seed: hex8(parts[0]),
      mood,
      scale,
      rootPc,
      keyName: `${NOTE_NAMES[rootPc]} ${scale.name}`,
      bpm,
      progression,
      paletteId,
      palette,
      drumStyle,
      density,
      coverStyle,
      musicSeed,
      coverSeed,
      issue,
      bars: BARS
    };
  }

  // ---------------------------------------------------------------------------
  // Deterministic sleeve art
  // ---------------------------------------------------------------------------

  function escXml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[ch]));
  }

  function buildCoverSvg(config) {
    const rng = mulberry32((config.coverSeed ^ 0x9e3779b9) >>> 0);
    const p = config.palette;
    const isPaper = config.paletteId === "paper";
    const titleColor = isPaper ? "#1a1410" : p.light;
    const scrimColor = isPaper ? "#f2e6d0" : "#000000";
    let art = "";

    if (config.coverStyle === "orbit") {
      const cx = 360 + Math.floor((rng() - 0.5) * 70);
      const cy = 218 + Math.floor((rng() - 0.5) * 40);
      let stars = "";
      for (let i = 0; i < 16; i++) {
        stars += `<circle cx="${Math.round(30 + rng() * 540)}" cy="${Math.round(30 + rng() * 330)}" r="${(0.8 + rng() * 2).toFixed(1)}" fill="${p.light}" fill-opacity="${(0.25 + rng() * 0.45).toFixed(2)}"/>`;
      }
      art = `
        ${stars}
        <circle cx="${cx}" cy="${cy}" r="232" fill="none" stroke="${p.light}" stroke-opacity=".18" stroke-width="1.2"/>
        <circle cx="${cx}" cy="${cy}" r="182" fill="none" stroke="${p.light}" stroke-opacity=".22" stroke-width="1.2"/>
        <circle cx="${cx}" cy="${cy}" r="132" fill="none" stroke="${p.light}" stroke-opacity=".26" stroke-width="1.2"/>
        <circle cx="${cx}" cy="${cy}" r="108" fill="${p.accent}"/>
        <circle cx="${cx - 32}" cy="${cy - 34}" r="40" fill="${p.soft}" fill-opacity=".9"/>
        <path d="M0 438 C 130 392, 300 468, 600 398 L600 600 L0 600 Z" fill="${p.soft}" fill-opacity=".2"/>
        <path d="M0 474 C 170 438, 340 500, 600 446 L600 600 L0 600 Z" fill="${p.deep}" fill-opacity=".55"/>
        <g stroke="${p.accent}" stroke-width="2" stroke-opacity=".55">
          <path d="M44 ${cy - 120} h84"/><path d="M44 ${cy - 104} h44"/>
        </g>`;
    } else if (config.coverStyle === "waves") {
      const sunX = 405 + Math.floor((rng() - 0.5) * 80);
      const sunY = 165 + Math.floor((rng() - 0.5) * 30);
      let waves = "";
      for (let i = 0; i < 6; i++) {
        const y = 258 + i * 44;
        const a = 18 + rng() * 34;
        const c1 = 140 + Math.floor(rng() * 90);
        const c2 = 330 + Math.floor(rng() * 90);
        waves += `<path d="M0 ${y} C ${c1} ${y - a}, ${c2} ${y + a}, 600 ${y - a * 0.45} L600 600 L0 600 Z" fill="${i % 2 ? p.soft : p.deep}" fill-opacity="${(0.3 + i * 0.1).toFixed(2)}"/>`;
      }
      art = `
        <circle cx="${sunX}" cy="${sunY}" r="118" fill="none" stroke="${p.soft}" stroke-opacity=".28" stroke-width="1.2"/>
        <circle cx="${sunX}" cy="${sunY}" r="88" fill="${p.accent}"/>
        <path d="M0 244 C 150 220, 330 268, 600 232 L600 260 L0 274 Z" fill="${p.light}" fill-opacity=".12"/>
        ${waves}
        <g fill="${p.accent}">
          <circle cx="92" cy="86" r="3"/><circle cx="128" cy="62" r="1.6"/><circle cx="152" cy="94" r="2"/>
        </g>`;
    } else {
      const colors = [p.soft, p.accent, p.deep, p.bg];
      let grid = "";
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
          const x = 42 + col * 178;
          const y = 42 + row * 154;
          const color = colors[Math.floor(rng() * colors.length)];
          grid += `<rect x="${x}" y="${y}" width="158" height="134" rx="12" fill="${color}" fill-opacity="${(0.25 + rng() * 0.55).toFixed(2)}"/>`;
        }
      }
      art = `
        ${grid}
        <circle cx="${330 + Math.floor(rng() * 60)}" cy="${230 + Math.floor(rng() * 50)}" r="118" fill="${p.accent}" fill-opacity=".92"/>
        <circle cx="${380 + Math.floor(rng() * 40)}" cy="${210 + Math.floor(rng() * 40)}" r="74" fill="${p.deep}" fill-opacity=".38"/>
        <path d="M404 86 L562 86 L562 244" fill="none" stroke="${p.light}" stroke-opacity=".32" stroke-width="1.4"/>`;
    }

    const title = truncate(config.prompt, 10);
    const titleSize = title.length > 7 ? 25 : 30;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="唱片封面">
      <defs>
        <linearGradient id="obg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${p.bg}"/>
          <stop offset="1" stop-color="${p.deep}"/>
        </linearGradient>
        <linearGradient id="oscrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${scrimColor}" stop-opacity="0"/>
          <stop offset="1" stop-color="${scrimColor}" stop-opacity=".78"/>
        </linearGradient>
        <filter id="ograin" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
        </filter>
      </defs>
      <rect width="600" height="600" fill="url(#obg)"/>
      ${art}
      <rect width="600" height="600" filter="url(#ograin)" opacity=".16"/>
      <rect x="0" y="488" width="600" height="112" fill="url(#oscrim)"/>
      <text x="32" y="42" fill="${titleColor}" opacity=".74" font-family="'JetBrains Mono','Courier New',monospace" font-size="10" letter-spacing="2.6">MUSIC HUB / 2026</text>
      <text x="570" y="42" text-anchor="end" fill="${titleColor}" opacity=".74" font-family="'JetBrains Mono','Courier New',monospace" font-size="10" letter-spacing="2.6">SIDE A</text>
      <text x="32" y="532" fill="${titleColor}" font-family="Georgia,'Songti SC','Noto Serif SC',serif" font-size="${titleSize}" font-weight="700">${escXml(title)}</text>
      <text x="32" y="562" fill="${titleColor}" opacity=".74" font-family="'JetBrains Mono','Courier New',monospace" font-size="10" letter-spacing="2.2">ONE-LINE RECORD · ${NOTE_NAMES[config.rootPc]} ${config.scale.en}</text>
      <text x="570" y="562" text-anchor="end" fill="${titleColor}" opacity=".74" font-family="'JetBrains Mono','Courier New',monospace" font-size="10" letter-spacing="2.2">NO.${String(config.issue).padStart(4, "0")}</text>
    </svg>`;
  }

  // ---------------------------------------------------------------------------
  // Offline music synthesis
  // ---------------------------------------------------------------------------

  function midiToHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function scaleDegreeMidi(config, degree, baseMidi) {
    const index = ((degree % 7) + 7) % 7;
    const octave = Math.floor(degree / 7);
    return config.rootPc + baseMidi + config.scale.tones[index] + octave * 12;
  }

  function connectVoice(ctx, sourceNode, destination, send, panValue) {
    let output = sourceNode;
    if (panValue && typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, panValue));
      sourceNode.connect(panner);
      output = panner;
    }
    output.connect(destination);
    if (send) output.connect(send);
  }

  function measureBuffer(buffer) {
    let peak = 0, sum = 0, count = 0;
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < data.length; i += 5) {
        const value = data[i];
        const abs = value < 0 ? -value : value;
        if (abs > peak) peak = abs;
        sum += value * value;
        count++;
      }
    }
    return { peak, rms: count ? Math.sqrt(sum / count) : 0 };
  }

  function normalizeBuffer(buffer) {
    let { peak, rms } = measureBuffer(buffer);
    let scale = 1;
    if (peak > 0.98) scale = 0.98 / peak;
    else if (peak > 0 && peak < 0.11) scale = 0.42 / peak;
    if (scale !== 1) {
      for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
        const data = buffer.getChannelData(ch);
        for (let i = 0; i < data.length; i++) data[i] *= scale;
      }
      peak *= scale;
      rms *= scale;
    }
    return { peak, rms };
  }

  async function renderTrack(config) {
    const Ctor = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Ctor) throw new Error("OfflineAudioContext unavailable");
    const beat = 60 / config.bpm;
    const barDur = beat * 4;
    const loopDuration = barDur * BARS;
    const totalDuration = loopDuration + 2.4;
    const ctx = new Ctor(2, Math.ceil(totalDuration * SAMPLE_RATE), SAMPLE_RATE);
    const rng = mulberry32(config.musicSeed);

    const master = ctx.createGain();
    master.gain.value = 0.78;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 16;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.01;
    compressor.release.value = 0.25;
    master.connect(compressor);
    compressor.connect(ctx.destination);

    const delay = ctx.createDelay(1.2);
    delay.delayTime.value = 0.37;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.3;
    const wet = ctx.createGain();
    wet.gain.value = 0.24;
    const send = ctx.createGain();
    send.gain.value = 0.32;
    send.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(master);

    const noiseBuffer = ctx.createBuffer(1, SAMPLE_RATE * 2, SAMPLE_RATE);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) noiseData[i] = rng() * 2 - 1;

    const addPad = (start, duration, midi, gainValue, panValue, timbreIndex) => {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 820 + (midi % 12) * 46;
      filter.Q.value = 0.6;
      const gain = ctx.createGain();
      const osc1 = ctx.createOscillator();
      osc1.type = timbreIndex === 0 ? "triangle" : "sawtooth";
      osc1.frequency.value = midiToHz(midi);
      osc1.detune.value = timbreIndex % 2 ? 6 : -6;
      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.value = midiToHz(midi);
      osc2.detune.value = 9;
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      connectVoice(ctx, gain, master, send, panValue);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.85);
      gain.gain.setValueAtTime(gainValue, start + Math.max(0.9, duration - 0.5));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + duration + 0.05);
      osc2.stop(start + duration + 0.05);
    };

    const addPluck = (start, midi, gainValue, duration, panValue) => {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(3200, start);
      filter.frequency.exponentialRampToValueAtTime(1000, start + duration);
      filter.Q.value = 0.8;
      const gain = ctx.createGain();
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = midiToHz(midi);
      const harmonic = ctx.createOscillator();
      harmonic.type = "sine";
      harmonic.frequency.value = midiToHz(midi) * 2;
      const harmonicGain = ctx.createGain();
      harmonicGain.gain.value = 0.22;
      osc.connect(filter);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(filter);
      filter.connect(gain);
      connectVoice(ctx, gain, master, send, panValue);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.start(start);
      harmonic.start(start);
      osc.stop(start + duration + 0.05);
      harmonic.stop(start + duration + 0.05);
    };

    const addBass = (start, midi, gainValue, duration) => {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 360;
      filter.Q.value = 0.5;
      const gain = ctx.createGain();
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = midiToHz(midi);
      const sub = ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.value = midiToHz(midi);
      const subGain = ctx.createGain();
      subGain.gain.value = 0.35;
      osc.connect(filter);
      sub.connect(subGain);
      subGain.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
      gain.gain.setValueAtTime(gainValue, start + duration * 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.start(start);
      sub.start(start);
      osc.stop(start + duration + 0.05);
      sub.stop(start + duration + 0.05);
    };

    const addKick = (time) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(150 + rng() * 15, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.16);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.52, time + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.34);
      osc.connect(gain);
      gain.connect(master);
      osc.start(time);
      osc.stop(time + 0.36);
    };

    const addSnare = (time, gainValue) => {
      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1750;
      filter.Q.value = 0.7;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(gainValue, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.17);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      gain.connect(send);
      source.start(time, rng() * 1.4, 0.24);
    };

    const addHat = (time, gainValue) => {
      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = 6200;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(gainValue, time + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start(time, rng() * 1.5, 0.1);
    };

    const addBell = (time, midi) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = midiToHz(midi);
      const shimmer = ctx.createOscillator();
      shimmer.type = "sine";
      shimmer.frequency.value = midiToHz(midi) * 2.01;
      const shimmerGain = ctx.createGain();
      shimmerGain.gain.value = 0.25;
      const gain = ctx.createGain();
      osc.connect(gain);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(gain);
      connectVoice(ctx, gain, master, send, 0.18);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.05, time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.5);
      osc.start(time);
      shimmer.start(time);
      osc.stop(time + 1.55);
      shimmer.stop(time + 1.55);
    };

    // Pads: two bars per chord, four chord changes across eight bars.
    for (let chordIndex = 0; chordIndex < 4; chordIndex++) {
      const start = chordIndex * 2 * barDur;
      const chordDegree = config.progression[chordIndex];
      const padNotes = [[0, 0.056], [2, 0.04], [4, 0.044], [7, 0.03]];
      padNotes.forEach(([degreeOffset, gainValue], noteIndex) => {
        const midi = scaleDegreeMidi(config, chordDegree + degreeOffset, 48);
        addPad(start, 2 * barDur + 1.5, midi, gainValue, (noteIndex - 1.5) * 0.13, noteIndex);
      });
    }

    // Bass + arpeggio + drums, one bar at a time.
    for (let bar = 0; bar < BARS; bar++) {
      const barStart = bar * barDur;
      const chordDegree = config.progression[Math.floor(bar / 2)];

      const bassPattern = BASS_PATTERNS[Math.floor(rng() * BASS_PATTERNS.length)];
      bassPattern.forEach((position) => {
        const degree = chordDegree + (position >= 2.5 ? 4 : 0);
        const midi = scaleDegreeMidi(config, degree, 24);
        addBass(barStart + position * beat, midi, 0.15, beat * 0.82 + 0.05);
      });

      for (let step = 0; step < 8; step++) {
        const chance = config.density + (step % 2 === 0 ? 0.12 : 0);
        if (rng() > chance) continue;
        let degreeOffset = ARP_CONTOUR[(step + bar) % ARP_CONTOUR.length];
        if (rng() < 0.18) degreeOffset += 7;
        const midi = scaleDegreeMidi(config, chordDegree + degreeOffset, 60);
        addPluck(barStart + step * beat / 2, midi, 0.055 + rng() * 0.025, 0.38 + rng() * 0.08, (rng() - 0.5) * 0.7);
      }

      const kickPattern = KICK_PATTERNS[Math.floor(rng() * KICK_PATTERNS.length)];
      kickPattern.forEach((position) => addKick(barStart + position * beat));

      addSnare(barStart + beat, 0.115);
      addSnare(barStart + 3 * beat, 0.13);
      if (config.drumStyle !== "soft" && rng() < 0.35) addSnare(barStart + 3.75 * beat, 0.05);
      if (bar === BARS - 1) addSnare(barStart + 3.5 * beat, 0.07);

      for (let step = 0; step < 8; step++) {
        addHat(barStart + step * beat / 2, step % 2 === 0 ? 0.043 : 0.062);
      }
    }

    // Two quiet bell accents in the second half.
    [2, 6].forEach((bar, index) => {
      const chordDegree = config.progression[Math.floor(bar / 2)];
      const midi = scaleDegreeMidi(config, chordDegree + 7 + (index ? 2 : 0), 72);
      addBell(bar * barDur + 3.5 * beat, midi);
    });

    const buffer = await ctx.startRendering();
    const levels = normalizeBuffer(buffer);
    return { buffer, loopDuration, peak: levels.peak, rms: levels.rms };
  }

  function encodeWav(buffer) {
    const channels = buffer.numberOfChannels;
    const length = buffer.length;
    const bytesPerSample = 2;
    const dataSize = length * channels * bytesPerSample;
    const arrayBuffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(arrayBuffer);
    const writeString = (offset, text) => {
      for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
    };
    writeString(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, buffer.sampleRate, true);
    view.setUint32(28, buffer.sampleRate * channels * bytesPerSample, true);
    view.setUint16(32, channels * bytesPerSample, true);
    view.setUint16(34, 16, true);
    writeString(36, "data");
    view.setUint32(40, dataSize, true);

    const channelData = [];
    for (let ch = 0; ch < channels; ch++) channelData.push(buffer.getChannelData(ch));
    let offset = 44;
    for (let i = 0; i < length; i++) {
      for (let ch = 0; ch < channels; ch++) {
        const sample = Math.max(-1, Math.min(1, channelData[ch][i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
    }
    return arrayBuffer;
  }

  // ---------------------------------------------------------------------------
  // State, playback & UI
  // ---------------------------------------------------------------------------

  const state = {
    config: null,
    buffer: null,
    loopDuration: 0,
    peak: 0,
    rms: 0,
    ready: false,
    busy: false,
    error: null,
    token: 0,
    shelf: [],
    wave: [],
    lastCopied: "",
    lastDownload: ""
  };

  const live = {
    ctx: null,
    gain: null,
    analyser: null,
    source: null,
    playing: false,
    offset: 0,
    startedAt: 0,
    raf: 0,
    frequencies: null
  };

  let canvas = null;
  let cctx = null;

  function ensureLive() {
    if (live.ctx) return live.ctx;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    live.ctx = new Ctor();
    live.gain = live.ctx.createGain();
    live.gain.gain.value = 0.9;
    live.analyser = live.ctx.createAnalyser();
    live.analyser.fftSize = 256;
    live.analyser.smoothingTimeConstant = 0.82;
    live.gain.connect(live.analyser);
    live.analyser.connect(live.ctx.destination);
    live.frequencies = new Uint8Array(live.analyser.frequencyBinCount);
    return live.ctx;
  }

  function stopSource(cancelVisual) {
    if (live.source) {
      try { live.source.stop(); } catch (error) { /* already stopped */ }
      try { live.source.disconnect(); } catch (error) { /* already disconnected */ }
      live.source = null;
    }
    live.playing = false;
    if (cancelVisual && live.raf) {
      cancelAnimationFrame(live.raf);
      live.raf = 0;
    }
  }

  function setStage(mode) {
    const labels = { pressing: "PRESSING", ready: "READY", playing: "ON AIR", paused: "PAUSED", idle: "IDLE" };
    els.oracleStage.dataset.state = mode;
    els.stageState.textContent = labels[mode] || mode.toUpperCase();
  }

  function setStatus(text, tone) {
    els.oracleStatus.textContent = text;
    els.oracleStatus.dataset.state = tone || "ready";
  }

  function setBusy(busy) {
    state.busy = Boolean(busy);
    if (els.oracleSubmit) {
      els.oracleSubmit.disabled = state.busy;
      els.oracleSubmitLabel.textContent = state.busy ? "压制中…" : "压成唱片";
    }
    if (els.oracleStage) els.oracleStage.setAttribute("aria-busy", state.busy ? "true" : "false");
    refreshControls();
  }

  function refreshControls() {
    const ready = state.ready && !state.busy;
    ["oraclePlay", "oracleReroll", "oracleCopy", "oracleDownload", "oracleSave"].forEach((id) => {
      if (els[id]) els[id].disabled = !ready;
    });
  }

  function updatePlayingUI() {
    const playing = live.playing;
    els.oraclePlayIcon.textContent = playing ? "❚❚" : "▶";
    els.oraclePlayLabel.textContent = playing ? "暂停播放" : "播放唱片";
    els.oraclePlay.setAttribute("aria-label", playing ? "暂停播放" : "播放唱片");
    els.oraclePlay.setAttribute("aria-pressed", playing ? "true" : "false");
    els.oracleStage.classList.toggle("is-playing", playing);
  }

  function makeWave(seed) {
    const rng = mulberry32((seed ^ 0x51ed270b) >>> 0);
    const wave = [];
    for (let i = 0; i < 52; i++) {
      const envelope = Math.sin((i / 51) * Math.PI);
      wave.push(0.1 + envelope * (0.22 + rng() * 0.38));
    }
    return wave;
  }

  function sizeCanvas() {
    if (!canvas) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, canvas.clientWidth || 480);
    const height = Math.max(1, canvas.clientHeight || 46);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    cctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { width, height };
  }

  function drawBars(values) {
    if (!cctx) return;
    const dims = sizeCanvas();
    if (!dims) return;
    const { width, height } = dims;
    cctx.clearRect(0, 0, width, height);
    const count = values.length;
    const gap = 2;
    const barWidth = Math.max(1.4, (width - gap * (count - 1)) / count);
    const accent = state.config ? state.config.palette.accent : "#e25c28";
    const soft = state.config ? state.config.palette.soft : "#ffd7a8";
    for (let i = 0; i < count; i++) {
      const value = Math.max(0.04, Math.min(1, values[i] || 0));
      const barHeight = 4 + value * (height - 8);
      const x = i * (barWidth + gap);
      const y = height - barHeight;
      cctx.globalAlpha = 0.4 + value * 0.6;
      cctx.fillStyle = i % 5 === 0 ? soft : accent;
      cctx.fillRect(x, y, barWidth, barHeight);
    }
    cctx.globalAlpha = 1;
  }

  function drawIdleViz() {
    if (state.wave.length) drawBars(state.wave);
  }

  function liveBars() {
    if (!live.analyser || !live.playing) return state.wave;
    live.analyser.getByteFrequencyData(live.frequencies);
    const bars = [];
    for (let i = 0; i < 52; i++) {
      const bin = Math.min(live.frequencies.length - 1, Math.floor(Math.pow(i / 52, 1.35) * 92));
      bars.push((live.frequencies[bin] || 0) / 255);
    }
    return bars;
  }

  function visualLoop() {
    if (!live.playing) return;
    drawBars(liveBars());
    live.raf = requestAnimationFrame(visualLoop);
  }

  function startViz() {
    if (live.raf) cancelAnimationFrame(live.raf);
    live.raf = requestAnimationFrame(visualLoop);
  }

  async function play() {
    if (!state.buffer || !state.config) return false;
    const ctx = ensureLive();
    try { if (ctx.state === "suspended") await ctx.resume(); } catch (error) { /* resume is best effort */ }
    if (live.playing) return true;
    stopSource(false);
    const source = ctx.createBufferSource();
    source.buffer = state.buffer;
    source.loop = true;
    source.connect(live.gain);
    const duration = state.buffer.duration || 1;
    const offset = live.offset > 0 ? live.offset % duration : 0;
    source.start(0, offset);
    live.source = source;
    live.playing = true;
    live.startedAt = ctx.currentTime;
    updatePlayingUI();
    startViz();
    setStage("playing");
    setStatus("正在播放 · 唱片旋转中", "playing");
    return true;
  }

  function pause() {
    if (!live.playing) return false;
    const duration = state.buffer ? state.buffer.duration : 0;
    if (duration && live.ctx) {
      live.offset = (live.offset + (live.ctx.currentTime - live.startedAt)) % duration;
    }
    stopSource(true);
    updatePlayingUI();
    setStage("paused");
    drawIdleViz();
    setStatus("已暂停 · 再按一次接着听", "paused");
    return true;
  }

  async function toggle() {
    if (live.playing) pause(); else await play();
    return getState();
  }

  function resetPlayback() {
    stopSource(true);
    live.offset = 0;
    updatePlayingUI();
    if (state.wave.length) drawIdleViz();
  }

  function readShelf() {
    try {
      const parsed = JSON.parse(localStorage.getItem(SHELF_KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((entry) => entry && typeof entry.prompt === "string").slice(0, 12);
    } catch (error) {
      return [];
    }
  }

  function writeShelf(list) {
    try { localStorage.setItem(SHELF_KEY, JSON.stringify(list)); } catch (error) { /* storage may be unavailable */ }
  }

  function currentSaved() {
    if (!state.config) return false;
    return state.shelf.some((entry) => entry.prompt === state.config.prompt && (Number(entry.variation) || 0) === state.config.variation);
  }

  function updateSaveButton() {
    const saved = currentSaved();
    els.oracleSave.textContent = saved ? "已放上唱片架" : "放上唱片架";
    els.oracleSave.setAttribute("aria-pressed", saved ? "true" : "false");
  }

  function renderShelf() {
    if (!els.oracleShelf) return;
    els.oracleShelf.innerHTML = "";
    els.oracleShelfEmpty.hidden = state.shelf.length > 0;
    state.shelf.forEach((entry) => {
      const config = deriveConfig(entry.prompt, entry.variation || 0);
      const p = config.palette;
      const card = document.createElement("article");
      card.className = "oracle-shelf-card";

      const open = document.createElement("button");
      open.type = "button";
      open.className = "oracle-shelf-open";
      open.dataset.prompt = config.prompt;
      open.dataset.variation = String(config.variation);
      open.setAttribute("aria-label", `载入唱片：${config.prompt}，版本 ${config.variation + 1}`);

      const swatch = document.createElement("span");
      swatch.className = "shelf-swatch";
      swatch.setAttribute("aria-hidden", "true");
      swatch.style.background = `radial-gradient(circle at 50% 50%, ${p.accent} 0 24%, #1b1611 25% 43%, #2c241c 44% 100%)`;

      const copy = document.createElement("span");
      copy.className = "shelf-copy";
      const title = document.createElement("strong");
      title.textContent = truncate(config.prompt, 12);
      const meta = document.createElement("small");
      meta.textContent = `${config.bpm} BPM · ${config.keyName} · V${String(config.variation + 1).padStart(2, "0")}`;
      copy.append(title, meta);

      open.append(swatch, copy);
      open.addEventListener("click", () => loadShelfEntry(entry));

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "oracle-shelf-remove";
      remove.setAttribute("aria-label", `从唱片架移除：${config.prompt}`);
      remove.textContent = "×";
      remove.addEventListener("click", () => removeShelfEntry(entry));

      card.append(open, remove);
      els.oracleShelf.appendChild(card);
    });
  }

  function loadShelfEntry(entry) {
    els.oraclePrompt.value = normalizePrompt(entry.prompt);
    generate(entry.prompt, entry.variation || 0);
  }

  function removeShelfEntry(entry) {
    state.shelf = state.shelf.filter((item) => !(item.prompt === entry.prompt && (Number(item.variation) || 0) === (Number(entry.variation) || 0)));
    writeShelf(state.shelf);
    renderShelf();
    updateSaveButton();
    setStatus("已从唱片架移除", "ready");
  }

  function saveCurrent() {
    if (!state.config || !state.buffer) return false;
    if (currentSaved()) {
      setStatus("这张唱片已经在唱片架上", "ready");
      return false;
    }
    const config = state.config;
    const entry = {
      prompt: config.prompt,
      variation: config.variation,
      bpm: config.bpm,
      keyName: config.keyName,
      mood: config.mood.label,
      paletteId: config.paletteId,
      seed: config.seed,
      issue: config.issue,
      savedAt: Date.now()
    };
    state.shelf = [entry, ...state.shelf].slice(0, 12);
    writeShelf(state.shelf);
    renderShelf();
    updateSaveButton();
    setStatus("已放上唱片架 · 只保存在这台设备上", "ready");
    return true;
  }

  function clearShelf() {
    state.shelf = [];
    writeShelf(state.shelf);
    renderShelf();
    updateSaveButton();
    return getState();
  }

  function shareUrl() {
    if (!state.config) return "";
    const url = new URL(location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("p", state.config.prompt);
    if (state.config.variation > 0) url.searchParams.set("v", String(state.config.variation));
    return url.toString();
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) { /* fall through to legacy path */ }
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    area.style.top = "0";
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch (error) { copied = false; }
    area.remove();
    return copied;
  }

  async function copyLink() {
    const link = shareUrl();
    if (!link) return false;
    const copied = await copyText(link);
    if (copied) {
      state.lastCopied = link;
      setStatus("分享链接已复制 · 同一句话永远得到同一张唱片", "ready");
    } else {
      setStatus(`复制失败，请手动复制：${link}`, "warn");
    }
    return copied;
  }

  function wavFilename(config) {
    const safe = config.prompt.replace(/[\\/:*?"<>|\s]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24) || "record";
    return `music-hub-${safe}-v${String(config.variation + 1).padStart(2, "0")}.wav`;
  }

  function getWavInfo() {
    if (!state.buffer || !state.config) return null;
    const data = encodeWav(state.buffer);
    return {
      bytes: data.byteLength,
      name: wavFilename(state.config),
      sampleRate: state.buffer.sampleRate,
      channels: state.buffer.numberOfChannels,
      duration: state.buffer.duration,
      peak: state.peak,
      rms: state.rms
    };
  }

  function downloadWav() {
    if (!state.buffer || !state.config) return false;
    const data = encodeWav(state.buffer);
    const blob = new Blob([data], { type: "audio/wav" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = wavFilename(state.config);
    document.body.appendChild(link);
    link.click();
    link.remove();
    state.lastDownload = link.download;
    setStatus(`WAV 已生成（${(data.byteLength / 1024 / 1024).toFixed(1)} MB），开始下载`, "ready");
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return true;
  }

  function updateUrl(config) {
    const url = new URL(location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("p", config.prompt);
    if (config.variation > 0) url.searchParams.set("v", String(config.variation));
    history.replaceState(null, "", url.pathname + url.search);
  }

  function renderDeck(config) {
    els.oracleSleeve.innerHTML = buildCoverSvg(config);
    els.oracleStage.style.setProperty("--disc-accent", config.palette.accent);
    els.oracleStage.style.setProperty("--disc-ink", config.palette.labelText);
    els.oracleStage.style.setProperty("--stage-accent", config.palette.accent);
    els.oracleStage.style.setProperty("--stage-soft", config.palette.soft);
    els.discTitle.textContent = truncate(config.prompt, 7);
    els.discMeta.textContent = `${NOTE_NAMES[config.rootPc]} ${config.scale.en} · ${config.bpm} BPM`;
    els.oracleSeed.textContent = `SEED · ${config.seed}`;
    els.oracleSerial.textContent = `NO. ${String(config.issue).padStart(4, "0")}`;
  }

  function renderReadout(config) {
    els.oracleTitle.textContent = config.prompt;
    els.oracleQuote.textContent = "四轨即时合成 · 铺底 / 琶音 / 贝斯 / 鼓组";
    const tags = [
      `${config.bpm} BPM`,
      config.keyName,
      config.mood.label,
      config.palette.name,
      `V${String(config.variation + 1).padStart(2, "0")}`
    ];
    els.oracleTags.innerHTML = "";
    tags.forEach((text) => {
      const tag = document.createElement("span");
      tag.className = "oracle-tag";
      tag.textContent = text;
      els.oracleTags.appendChild(tag);
    });
    updateSaveButton();
  }

  function updateDocumentTitle(config) {
    document.title = `《${truncate(config.prompt, 16)}》 · 一句话唱片 · 音乐空间`;
  }

  async function generate(rawPrompt, rawVariation) {
    const prompt = normalizePrompt(rawPrompt);
    const variation = Math.max(0, Math.floor(Number(rawVariation) || 0));
    const config = deriveConfig(prompt, variation);
    const token = ++state.token;

    state.ready = false;
    state.error = null;
    state.busy = true;
    resetPlayback();
    setBusy(true);
    els.oraclePrompt.value = prompt;
    els.oracleStage.classList.add("is-busy");
    setStage("pressing");
    setStatus(`正在把「${prompt}」压成唱片…`, "busy");
    state.config = config;
    state.wave = makeWave(config.coverSeed);
    renderDeck(config);
    renderReadout(config);
    updateDocumentTitle(config);
    updateUrl(config);

    await new Promise((resolve) => setTimeout(resolve, 24));

    let rendered;
    try {
      rendered = await renderTrack(config);
    } catch (error) {
      if (token !== state.token) return null;
      state.busy = false;
      state.error = String((error && error.message) || error);
      els.oracleStage.classList.remove("is-busy");
      setBusy(false);
      setStage("idle");
      setStatus("压片失败：浏览器可能不支持离线音频渲染", "warn");
      return null;
    }
    if (token !== state.token) return null;

    state.config = config;
    state.buffer = rendered.buffer;
    state.loopDuration = rendered.loopDuration;
    state.peak = rendered.peak;
    state.rms = rendered.rms;
    state.wave = makeWave(config.coverSeed);
    state.ready = true;
    live.offset = 0;

    els.oracleStage.classList.remove("is-busy");
    renderDeck(config);
    renderReadout(config);
    updateDocumentTitle(config);
    updateUrl(config);
    setBusy(false);
    setStage("ready");
    updatePlayingUI();
    drawIdleViz();
    setStatus("唱片已压好 · 点击播放试听", "ready");
    return getState();
  }

  function reroll() {
    if (!state.config) return null;
    return generate(state.config.prompt, state.config.variation + 1);
  }

  function getState() {
    const config = state.config;
    return {
      ready: state.ready,
      busy: state.busy,
      error: state.error,
      prompt: config ? config.prompt : null,
      variation: config ? config.variation : null,
      bpm: config ? config.bpm : null,
      keyName: config ? config.keyName : null,
      scaleId: config ? config.scale.id : null,
      mood: config ? config.mood.label : null,
      paletteId: config ? config.paletteId : null,
      seed: config ? config.seed : null,
      issue: config ? config.issue : null,
      duration: state.buffer ? state.buffer.duration : 0,
      loopDuration: state.loopDuration,
      peak: state.peak,
      rms: state.rms,
      playing: live.playing,
      audioState: live.ctx ? live.ctx.state : "uninitialized",
      shelfCount: state.shelf.length,
      saved: currentSaved(),
      shareUrl: shareUrl(),
      lastCopied: state.lastCopied,
      lastDownload: state.lastDownload,
      wavInfo: config && state.buffer ? (() => {
        const data = encodeWav(state.buffer);
        return { bytes: data.byteLength, name: wavFilename(config), sampleRate: state.buffer.sampleRate, channels: state.buffer.numberOfChannels };
      })() : null
    };
  }

  function bindEvents() {
    els.oracleForm.addEventListener("submit", (event) => {
      event.preventDefault();
      generate(els.oraclePrompt.value, 0);
    });

    document.querySelectorAll(".oracle-example").forEach((button) => {
      button.addEventListener("click", () => {
        const prompt = button.dataset.prompt || DEFAULT_PROMPT;
        els.oraclePrompt.value = prompt;
        generate(prompt, 0);
      });
    });

    els.oraclePlay.addEventListener("click", () => {
      if (live.playing) pause(); else play();
    });
    els.oracleReroll.addEventListener("click", () => { reroll(); });
    els.oracleCopy.addEventListener("click", () => { copyLink(); });
    els.oracleDownload.addEventListener("click", () => { downloadWav(); });
    els.oracleSave.addEventListener("click", () => { saveCurrent(); });
  }

  function init() {
    cacheEls();
    if (!els.oracleForm || !els.oracleStage) return;
    canvas = els.oracleViz;
    cctx = canvas ? canvas.getContext("2d") : null;

    state.shelf = readShelf();
    renderShelf();
    bindEvents();

    const params = new URLSearchParams(location.search);
    const rawPrompt = params.get("p") || DEFAULT_PROMPT;
    let variation = parseInt(params.get("v") || "0", 10);
    if (!Number.isFinite(variation) || variation < 0) variation = 0;
    variation = Math.floor(variation);
    els.oraclePrompt.value = normalizePrompt(rawPrompt);

    window.addEventListener("resize", () => {
      if (live.playing) return;
      drawIdleViz();
    });

    generate(rawPrompt, variation);
  }

  window.OraclePress = {
    generate,
    play,
    pause,
    toggle,
    reroll,
    copyLink,
    downloadWav,
    getWavInfo,
    save: saveCurrent,
    clearShelf,
    deriveConfig,
    getState
  };

  init();
})();
