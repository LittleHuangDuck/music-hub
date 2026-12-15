/* 音乐空间 Music Hub — 界面与交互
 * 零依赖。所有内容来自 assets/data.js，声音来自 assets/audio.js。
 */
(function () {
  "use strict";

  const DATA = window.MUSIC_HUB_DATA;
  const engine = window.MusicEngine;
  if (!DATA || !engine) {
    console.error("Music Hub 初始化失败：缺少数据或音频引擎。");
    return;
  }

  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const $$ = function (selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); };

  const ICONS = {
    play: '<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>',
    prev: '<path d="M19 5v14L8 12l11-7z" fill="currentColor" stroke="none"/><line x1="5" y1="5" x2="5" y2="19"/>',
    next: '<path d="M5 5v14l11-7L5 5z" fill="currentColor" stroke="none"/><line x1="19" y1="5" x2="19" y2="19"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M10 6H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2V5z"/><path d="M4 17a2 2 0 0 1 2-2h13"/>',
    tool: '<line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="8" cy="18" r="2"/>',
    wave: '<path d="M2 12h3l2-7 4 14 3-11 2 4h6"/>',
    spark: '<path d="m12 2 2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>'
  };

  function icon(name, extraClass) {
    return '<svg class="icon' + (extraClass ? ' ' + extraClass : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  const ESCAPE_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) { return ESCAPE_MAP[char]; });
  }

  function pad2(number) {
    return String(number).padStart(2, "0");
  }

  function clonePattern(pattern) {
    return {
      kick: pattern.kick.slice(),
      snare: pattern.snare.slice(),
      hat: pattern.hat.slice(),
      bass: pattern.bass.slice()
    };
  }

  function hexToRgba(hex, alpha) {
    const clean = hex.replace("#", "");
    const value = clean.length === 3
      ? clean.split("").map(function (char) { return char + char; }).join("")
      : clean;
    const number = parseInt(value, 16);
    const r = (number >> 16) & 255;
    const g = (number >> 8) & 255;
    const b = number & 255;
    return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
  }

  /* ------------------------------------------------------------------ */
  /* 封面艺术（纯 SVG，无图片资源）                                      */
  /* ------------------------------------------------------------------ */

  let coverSeq = 0;

  function coverArt(coverKey, extraClass) {
    const id = "cv" + (++coverSeq);
    const cls = "cover-svg" + (extraClass ? " " + extraClass : "");

    if (coverKey === "rain") {
      const lines = [];
      for (let i = 0; i < 46; i += 1) {
        const x = (i * 73 + 17) % 400;
        const y = (i * 47 + 11) % 330;
        const len = 12 + ((i * 13) % 34);
        const opacity = (0.12 + (i % 5) * 0.08).toFixed(2);
        lines.push('<line x1="' + x + '" y1="' + y + '" x2="' + (x - 6) + '" y2="' + (y + len) + '" stroke="#d8ecec" stroke-width="' + (1 + (i % 3)) + '" opacity="' + opacity + '"/>');
      }
      return '<svg class="' + cls + '" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#06161d"/><stop offset="1" stop-color="#133740"/></linearGradient></defs><rect width="400" height="400" fill="url(#' + id + ')"/><circle cx="290" cy="112" r="84" fill="#ffb454" opacity=".12"/><circle cx="290" cy="112" r="58" fill="#ffb454"/><rect x="0" y="126" width="400" height="58" fill="#07171e" opacity=".55"/>' + lines.join("") + '<path d="M0 312 C 70 296 120 326 190 310 S 320 298 400 316 L400 400 L0 400 Z" fill="#0a222a"/><path d="M0 334 C 80 320 140 344 220 330 S 340 322 400 336" fill="none" stroke="#7fb4b9" stroke-width="1.5" opacity=".45"/><text x="28" y="350" font-family="ui-monospace,Consolas,monospace" font-size="12" letter-spacing="3" fill="#f2e8d5">RAIN STUDIES</text><text x="28" y="372" font-family="ui-monospace,Consolas,monospace" font-size="10" letter-spacing="2" fill="#9ab9bc">MUSIC HUB — 01</text></svg>';
    }

    if (coverKey === "city") {
      const stripes = [];
      for (let i = 0; i < 8; i += 1) {
        stripes.push('<rect x="150" y="' + (224 + i * 12) + '" width="260" height="' + (3.5 + i * 0.8) + '" fill="#a83c58" opacity="' + (0.9 - i * 0.06).toFixed(2) + '"/>');
      }
      return '<svg class="' + cls + '" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241856"/><stop offset=".45" stop-color="#ff4d6d"/><stop offset=".72" stop-color="#ff9f43"/><stop offset="1" stop-color="#ffd36e"/></linearGradient></defs><rect width="400" height="400" fill="url(#' + id + ')"/><circle cx="200" cy="196" r="112" fill="#ffd67a"/>' + stripes.join("") + '<rect y="268" width="400" height="132" fill="#17122b"/><g stroke="#ff7aa8" stroke-width="1" opacity=".55"><path d="M200 268 L70 400M200 268 L145 400M200 268 L255 400M200 268 L330 400M200 268 L200 400"/><path d="M0 300H400M0 336H400M0 382H400"/></g><polygon points="0,400 0,300 42,300 42,270 74,270 74,400" fill="#0d0a20"/><polygon points="400,400 400,286 356,286 356,258 320,258 320,400" fill="#0d0a20"/><text x="28" y="52" font-family="ui-monospace,Consolas,monospace" font-size="11" letter-spacing="3" fill="#f2e8d5">CITY POP / 02</text><text x="28" y="352" font-family="ui-monospace,Consolas,monospace" font-size="12" letter-spacing="3" fill="#f2e8d5">NIGHT DRIVE IN NEON</text></svg>';
    }

    if (coverKey === "focus") {
      return '<svg class="' + cls + '" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="400" fill="#e9dfca"/><g fill="none" stroke="#17130f" stroke-width="1.6"><circle cx="200" cy="176" r="150"/><circle cx="200" cy="176" r="118"/><circle cx="200" cy="176" r="86"/><line x1="20" y1="176" x2="380" y2="176" opacity=".35"/><line x1="200" y1="10" x2="200" y2="342" opacity=".35"/></g><circle cx="200" cy="176" r="44" fill="#ff6a2b"/><circle cx="200" cy="176" r="9" fill="#e9dfca"/><text x="28" y="42" font-family="ui-monospace,Consolas,monospace" font-size="10" letter-spacing="3" fill="#17130f">DEEP WORK / NO WORDS</text><text x="28" y="364" font-family="Georgia,serif" font-style="italic" font-size="58" fill="#17130f">focus.</text><text x="372" y="364" text-anchor="end" font-family="ui-monospace,Consolas,monospace" font-size="12" fill="#17130f">03</text></svg>';
    }

    if (coverKey === "road") {
      return '<svg class="' + cls + '" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17324b"/><stop offset=".55" stop-color="#ee7c4a"/><stop offset=".73" stop-color="#ffc46b"/><stop offset="1" stop-color="#2a1c1a"/></linearGradient></defs><rect width="400" height="400" fill="url(#' + id + ')"/><circle cx="278" cy="206" r="84" fill="#ffd484"/><path d="M0 238 L72 196 L126 228 L180 188 L244 244 L304 210 L364 244 L400 222 L400 272 L0 272 Z" fill="#22303a"/><rect y="252" width="400" height="148" fill="#151718"/><polygon points="200,252 152,400 248,400" fill="#2b2d31"/><path d="M200 258 L200 400" stroke="#f3d27c" stroke-width="5" stroke-dasharray="16 20"/><line x1="0" y1="252" x2="400" y2="252" stroke="#f3d27c" opacity=".5"/><text x="28" y="346" font-family="ui-monospace,Consolas,monospace" font-size="11" letter-spacing="3" fill="#f2e8d5">ROAD TO THE</text><text x="28" y="378" font-family="Georgia,serif" font-style="italic" font-size="40" fill="#f2e8d5">sunset.</text></svg>';
    }

    if (coverKey === "east") {
      return '<svg class="' + cls + '" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a1713"/><stop offset="1" stop-color="#aa2a1e"/></linearGradient></defs><rect width="400" height="400" fill="url(#' + id + ')"/><g fill="none" stroke="#e8d7b8" opacity=".45"><circle cx="310" cy="100" r="54"/><circle cx="310" cy="100" r="82"/><circle cx="310" cy="100" r="112"/><circle cx="310" cy="100" r="142"/></g><circle cx="310" cy="100" r="36" fill="#e8d7b8"/><rect x="0" y="286" width="400" height="114" fill="#11241e"/><rect x="28" y="28" width="126" height="170" fill="#f2e8d5"/><text x="91" y="100" text-anchor="middle" font-family="Songti SC,STSong,SimSun,serif" font-weight="700" font-size="52" fill="#8f1d18">东方</text><text x="91" y="164" text-anchor="middle" font-family="Songti SC,STSong,SimSun,serif" font-weight="700" font-size="52" fill="#8f1d18">采样</text><text x="28" y="342" font-family="ui-monospace,Consolas,monospace" font-size="11" letter-spacing="3" fill="#f2e8d5">SAMPLING THE EAST</text><text x="28" y="366" font-family="ui-monospace,Consolas,monospace" font-size="10" letter-spacing="2" fill="#9db4a5">OLD RECORDS / NEW BEATS</text></svg>';
    }

    if (coverKey === "code") {
      return '<svg class="' + cls + '" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="400" fill="#06120e"/><g stroke="#123026" stroke-width="1"><path d="M0 80H400M0 160H400M0 240H400M0 320H400M80 0V400M160 0V400M240 0V400M320 0V400"/></g><path d="M0 232 C 50 180 70 260 110 226 S 180 160 220 220 S 290 280 330 210 S 380 190 400 220" fill="none" stroke="#6fe7a8" stroke-width="12" opacity=".12"/><path d="M0 232 C 50 180 70 260 110 226 S 180 160 220 220 S 290 280 330 210 S 380 190 400 220" fill="none" stroke="#6fe7a8" stroke-width="3"/><text x="28" y="48" font-family="ui-monospace,Consolas,monospace" font-size="11" letter-spacing="2" fill="#8fb3a3">04:00 AM / 72% BATTERY</text><text x="28" y="332" font-family="Georgia,serif" font-style="italic" font-size="50" fill="#f2e8d5">still awake.</text><rect x="28" y="352" width="10" height="18" fill="#ffb454"/><text x="46" y="366" font-family="ui-monospace,Consolas,monospace" font-size="11" fill="#6fe7a8">git commit -m "one more thing"</text></svg>';
    }

    if (coverKey === "vinyl") {
      return '<svg class="' + cls + '" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="400" fill="#ddcfb6"/><circle cx="200" cy="182" r="150" fill="#141210"/><g fill="none" stroke="#4a4138" stroke-width="1"><circle cx="200" cy="182" r="126"/><circle cx="200" cy="182" r="104"/><circle cx="200" cy="182" r="82"/><circle cx="200" cy="182" r="70"/></g><circle cx="200" cy="182" r="50" fill="#d8ff4f"/><circle cx="200" cy="182" r="8" fill="#141210"/><text x="200" y="188" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-size="9" fill="#141210" transform="rotate(-24 200 182)">MUSIC HUB</text><text x="28" y="42" font-family="ui-monospace,Consolas,monospace" font-size="10" letter-spacing="3" fill="#141210">SIDE B / ON LISTENING</text><text x="28" y="368" font-family="Georgia,serif" font-style="italic" font-size="44" fill="#141210">the order matters.</text></svg>';
    }

    if (coverKey === "studio") {
      const bars = [];
      for (let i = 0; i < 16; i += 1) {
        const height = 34 + ((i * 37 + 11) % 96);
        bars.push('<rect x="' + (30 + i * 22) + '" y="' + (246 - height) + '" width="12" height="' + height + '" rx="2" fill="#1a120e" opacity="' + (0.55 + (i % 4) * 0.1) + '"/>');
      }
      return '<svg class="' + cls + '" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="400" fill="#c75322"/><circle cx="320" cy="92" r="62" fill="#f2e8d5" opacity=".14"/>' + bars.join("") + '<line x1="0" y1="246" x2="400" y2="246" stroke="#1a120e" stroke-width="2"/><g stroke="#1a120e" stroke-width="3"><line x1="30" y1="314" x2="350" y2="314" opacity=".3"/><line x1="30" y1="340" x2="350" y2="340" opacity=".3"/></g><rect x="96" y="300" width="20" height="28" rx="3" fill="#f2e8d5"/><rect x="238" y="300" width="20" height="28" rx="3" fill="#f2e8d5"/><text x="28" y="42" font-family="ui-monospace,Consolas,monospace" font-size="10" letter-spacing="3" fill="#1a120e">BEDROOM STUDIO / 04</text><text x="28" y="386" font-family="ui-monospace,Consolas,monospace" font-size="11" letter-spacing="2" fill="#1a120e">ARRANGE · MIX · RELEASE</text></svg>';
    }

    if (coverKey === "sea") {
      return '<svg class="' + cls + '" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081726"/><stop offset=".7" stop-color="#0e3b52"/><stop offset="1" stop-color="#06151f"/></linearGradient></defs><rect width="400" height="400" fill="url(#' + id + ')"/><circle cx="292" cy="108" r="58" fill="#b9e2ff" opacity=".88"/><circle cx="270" cy="96" r="58" fill="#0a2033"/><g fill="#d9f1ff"><circle cx="52" cy="62" r="1.5"/><circle cx="114" cy="116" r="1.2"/><circle cx="162" cy="48" r="1.6"/><circle cx="228" cy="152" r="1.1"/><circle cx="330" cy="206" r="1.3"/><circle cx="78" cy="188" r="1.2"/></g><path d="M0 250 C 60 226 110 270 180 246 S 300 224 400 254 L400 400 L0 400 Z" fill="#0b2b3c"/><path d="M0 292 C 70 266 130 312 210 286 S 330 270 400 296 L400 400 L0 400 Z" fill="#081d29"/><path d="M0 334 C 80 312 140 350 220 326 S 340 318 400 340 L400 400 L0 400 Z" fill="#05131c"/><text x="28" y="48" font-family="ui-monospace,Consolas,monospace" font-size="10" letter-spacing="3" fill="#b9e2ff">AMBIENT / 24H</text><text x="28" y="372" font-family="Georgia,serif" font-style="italic" font-size="44" fill="#e6f4ff">quiet, but not empty.</text></svg>';
    }

    return "";
  }

  /* ------------------------------------------------------------------ */
  /* 收藏与状态                                                          */
  /* ------------------------------------------------------------------ */

  const STORAGE_KEY = "music-hub:saved:v2";
  const SETTINGS_KEY = "music-hub:settings:v1";
  const saved = { playlists: [], articles: [], resources: [] };
  const viewNames = ["discover", "articles", "resources", "lab", "saved"];
  const state = {
    route: "discover",
    articleFilter: "all",
    resourceKind: "all",
    resourceQuery: ""
  };
  let modalBaseRoute = "discover";
  let toastTimer = 0;
  let lastLabStep = -9;
  let sleepUntil = 0;
  let sleepMinutes = 0;
  let sleepTicker = 0;
  let searchActiveIndex = -1;

  const LAB_PRESETS = {
    boombap: {
      label: "Boom Bap",
      bpm: 90,
      pattern: {
        kick: [1, 0, 0, 0, 1, 0, 1, 0],
        snare: [0, 0, 0, 1, 0, 0, 0, 1],
        hat: [1, 1, 1, 1, 1, 1, 1, 1],
        bass: [1, 0, 0, 1, 0, 0, 1, 0]
      }
    },
    house: {
      label: "House",
      bpm: 122,
      pattern: {
        kick: [1, 0, 1, 0, 1, 0, 1, 0],
        snare: [0, 0, 1, 0, 0, 0, 1, 0],
        hat: [0, 1, 0, 1, 0, 1, 0, 1],
        bass: [0, 1, 0, 1, 0, 1, 0, 1]
      }
    },
    lofi: {
      label: "Lo-fi",
      bpm: 82,
      pattern: {
        kick: [1, 0, 0, 1, 0, 0, 1, 0],
        snare: [0, 0, 0, 1, 0, 0, 1, 0],
        hat: [0, 1, 0, 1, 0, 1, 0, 1],
        bass: [1, 0, 0, 0, 1, 0, 0, 1]
      }
    }
  };

  const SEQ_LANES = [
    { id: "kick", name: "底鼓", en: "KICK" },
    { id: "snare", name: "军鼓", en: "SNARE" },
    { id: "hat", name: "踩镲", en: "HI-HAT" },
    { id: "bass", name: "贝斯", en: "BASS" }
  ];

  const labState = {
    preset: "boombap",
    bpm: LAB_PRESETS.boombap.bpm,
    pattern: clonePattern(LAB_PRESETS.boombap.pattern)
  };

  function typeToKey(type) {
    return type === "playlist" ? "playlists" : type === "article" ? "articles" : "resources";
  }

  function findItem(type, id) {
    const list = DATA[typeToKey(type)] || [];
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function isSaved(type, id) {
    return saved[typeToKey(type)].indexOf(id) !== -1;
  }

  function loadSaved() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
      if (!raw || typeof raw !== "object") return;
      ["playlists", "articles", "resources"].forEach(function (key) {
        if (!Array.isArray(raw[key])) return;
        raw[key].forEach(function (id) {
          if (saved[key].indexOf(id) === -1 && DATA[key].some(function (item) { return item.id === id; })) {
            saved[key].push(id);
          }
        });
      });
    } catch (error) {
      /* 本地存储不可用时静默降级 */
    }
  }

  function persistSaved() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch (error) { /* noop */ }
  }

  function loadSettings() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(SETTINGS_KEY) || "null");
      if (!raw || typeof raw !== "object") return null;
      const settings = {};
      if (Number.isInteger(raw.stationIndex) && DATA.stations[raw.stationIndex]) settings.stationIndex = raw.stationIndex;
      if (typeof raw.volume === "number" && Number.isFinite(raw.volume)) settings.volume = Math.max(0, Math.min(1, raw.volume));
      if (typeof raw.sleepUntil === "number" && Number.isFinite(raw.sleepUntil)) settings.sleepUntil = raw.sleepUntil;
      if (typeof raw.sleepMinutes === "number" && Number.isFinite(raw.sleepMinutes)) settings.sleepMinutes = raw.sleepMinutes;
      return settings;
    } catch (error) {
      return null;
    }
  }

  function persistSettings() {
    try {
      const snapshot = engine.getState();
      const activeSleep = sleepUntil > Date.now();
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({
        stationIndex: snapshot.stationIndex,
        volume: snapshot.volume,
        sleepUntil: activeSleep ? sleepUntil : 0,
        sleepMinutes: activeSleep ? sleepMinutes : 0
      }));
    } catch (error) {
      /* 本地存储不可用时静默降级 */
    }
  }

  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("is-visible"); }, 2400);
  }

  /* ------------------------------------------------------------------ */
  /* 睡眠定时                                                            */
  /* ------------------------------------------------------------------ */

  function formatSleepRemaining(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    return pad2(Math.floor(total / 60)) + ":" + pad2(total % 60);
  }

  function stopSleepTicker() {
    if (sleepTicker) {
      window.clearInterval(sleepTicker);
      sleepTicker = 0;
    }
  }

  function renderSleepUI() {
    const active = sleepUntil > Date.now();
    const remaining = active ? formatSleepRemaining(sleepUntil - Date.now()) : "";
    const label = $("#sleepLabel");
    if (label) label.textContent = active ? remaining : "定时";
    const button = $("#sleepBtn");
    if (button) {
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-label", active ? "睡眠定时，剩余 " + remaining : "设置睡眠定时");
    }
    $$("[data-sleep-minutes]").forEach(function (option) {
      const on = active && Number(option.dataset.sleepMinutes) === sleepMinutes;
      option.classList.toggle("is-active", on);
      option.setAttribute("aria-checked", String(on));
    });
  }

  function closeSleepMenu(refocus) {
    const menu = $("#sleepMenu");
    const button = $("#sleepBtn");
    if (!menu) return;
    menu.hidden = true;
    if (button) {
      button.setAttribute("aria-expanded", "false");
      if (refocus) button.focus();
    }
  }

  function toggleSleepMenu(force) {
    const menu = $("#sleepMenu");
    const button = $("#sleepBtn");
    if (!menu || !button) return;
    const show = typeof force === "boolean" ? force : menu.hidden;
    menu.hidden = !show;
    button.setAttribute("aria-expanded", String(show));
    if (show) {
      renderSleepUI();
      const first = menu.querySelector(".sleep-option");
      if (first) first.focus();
    } else if (menu.contains(document.activeElement)) {
      button.focus();
    }
  }

  function setSleepTimer(minutes) {
    sleepMinutes = minutes > 0 ? minutes : 0;
    sleepUntil = minutes > 0 ? Date.now() + minutes * 60000 : 0;
    stopSleepTicker();
    if (sleepUntil) sleepTicker = window.setInterval(tickSleep, 500);
    closeSleepMenu(true);
    persistSettings();
    renderSleepUI();
    showToast(minutes > 0 ? "将在 " + minutes + " 分钟后暂停播放" : "睡眠定时已关闭");
  }

  function tickSleep() {
    if (!sleepUntil) {
      stopSleepTicker();
      renderSleepUI();
      return;
    }
    if (Date.now() < sleepUntil) {
      renderSleepUI();
      return;
    }
    sleepUntil = 0;
    sleepMinutes = 0;
    stopSleepTicker();
    const snapshot = engine.getState();
    if (snapshot.radioPlaying) engine.toggleRadio();
    else if (snapshot.labPlaying) engine.stopLab();
    persistSettings();
    renderSleepUI();
    showToast("睡眠定时结束，已暂停播放");
  }

  function restoreSleepTimer(settings) {
    sleepUntil = 0;
    sleepMinutes = 0;
    stopSleepTicker();
    if (settings && Number.isFinite(settings.sleepUntil) && settings.sleepUntil > Date.now()) {
      sleepUntil = settings.sleepUntil;
      sleepMinutes = settings.sleepMinutes > 0 ? settings.sleepMinutes : 15;
      sleepTicker = window.setInterval(tickSleep, 500);
    }
    renderSleepUI();
  }

  function saveButton(type, id, withLabel) {
    const on = isSaved(type, id);
    return '<button type="button" class="save-btn' + (withLabel ? " save-btn--label" : "") + '" data-save="' + type + ":" + id + '" aria-pressed="' + on + '">' +
      icon("heart") + (withLabel ? '<span class="save-label">' + (on ? "已收藏" : "收藏") + "</span>" : "") + "</button>";
  }

  function syncSaveUI() {
    $$("[data-save]").forEach(function (button) {
      const parts = button.dataset.save.split(":");
      const type = parts[0];
      const id = parts[1];
      const on = isSaved(type, id);
      button.setAttribute("aria-pressed", String(on));
      const label = button.querySelector(".save-label");
      if (label) label.textContent = on ? "已收藏" : "收藏";
      const item = findItem(type, id);
      const noun = type === "playlist" ? "歌单" : type === "article" ? "文章" : "资源";
      button.setAttribute("aria-label", (on ? "取消收藏" : "收藏") + noun + (item ? "：" + (item.title || item.name) : ""));
    });
    const total = saved.playlists.length + saved.articles.length + saved.resources.length;
    const badge = $("#savedCount");
    if (badge) {
      badge.textContent = String(total);
      badge.hidden = total === 0;
    }
  }

  function toggleSave(type, id) {
    const key = typeToKey(type);
    const index = saved[key].indexOf(id);
    const item = findItem(type, id);
    if (index >= 0) {
      saved[key].splice(index, 1);
      showToast("已取消收藏");
    } else {
      saved[key].unshift(id);
      showToast("已收进「我的收藏」" + (item ? " · " + (item.title || item.name) : ""));
    }
    persistSaved();
    if (state.route === "saved") renderSaved();
    syncSaveUI();
  }

  /* ------------------------------------------------------------------ */
  /* 卡片与列表渲染                                                      */
  /* ------------------------------------------------------------------ */

  function tagList(tags) {
    return (tags || []).map(function (tag) { return '<span class="tag">' + esc(tag) + "</span>"; }).join("");
  }

  function playlistCard(pl) {
    return '<article class="pl-card">' +
      '<div class="pl-cover">' + coverArt(pl.cover) + '<span class="pl-no">' + esc(pl.no) + "</span></div>" +
      '<div class="pl-body">' +
        '<span class="eyebrow pl-en">' + esc(pl.en) + "</span>" +
        "<h3>" + esc(pl.title) + "</h3>" +
        '<p class="pl-desc">' + esc(pl.desc) + "</p>" +
        '<div class="pl-meta"><span>' + pl.tracks.length + " 首</span><span>" + esc(pl.tags.join(" · ")) + "</span></div>" +
      "</div>" +
      '<button type="button" class="card-hit" data-open="playlist:' + esc(pl.id) + '" aria-label="打开歌单：' + esc(pl.title) + '"></button>' +
      saveButton("playlist", pl.id, false) +
      "</article>";
  }

  function articleCard(article) {
    return '<article class="article-card">' +
      '<div class="article-art">' + coverArt(article.art) + "</div>" +
      '<div class="article-body">' +
        '<div class="article-meta"><span class="pill">' + esc(article.category) + "</span><span>" + esc(article.date) + "</span></div>" +
        "<h3>" + esc(article.title) + "</h3>" +
        '<p class="article-dek">' + esc(article.dek) + "</p>" +
        '<div class="article-foot"><span>' + esc(article.read) + '</span><span class="read-more">阅读 ' + icon("arrowRight") + "</span></div>" +
      "</div>" +
      '<button type="button" class="card-hit" data-open="article:' + esc(article.id) + '" aria-label="打开文章：' + esc(article.title) + '"></button>' +
      saveButton("article", article.id, false) +
      "</article>";
  }

  const RESOURCE_ICONS = {
    learn: icon("book"),
    tool: icon("tool"),
    sample: icon("wave"),
    inspire: icon("spark"),
    community: icon("globe")
  };

  function resourceCard(resource) {
    return '<article class="res-card" id="res-' + esc(resource.id) + '">' +
      '<div class="res-top"><span class="res-icon">' + (RESOURCE_ICONS[resource.kind] || icon("book")) + '</span><span class="res-badge">' + esc(resource.badge) + "</span></div>" +
      "<h3>" + esc(resource.name) + "</h3>" +
      '<p class="res-desc">' + esc(resource.desc) + "</p>" +
      '<div class="res-foot"><div class="res-tags">' + tagList(resource.tags) + "</div>" +
        '<div class="res-actions">' + saveButton("resource", resource.id, false) +
        '<a class="res-link" href="' + esc(resource.url) + '" target="_blank" rel="noopener noreferrer">访问 ' + icon("arrowUpRight") + "</a></div></div>" +
      "</article>";
  }

  function emptyState(title, copy, actionLabel, actionAttrs) {
    return '<div class="empty-state"><span class="empty-icon">' + icon("headphones") + "</span><h3>" + esc(title) + "</h3><p>" + esc(copy) + "</p>" +
      (actionLabel ? '<button type="button" class="btn btn-primary" ' + (actionAttrs || "") + ">" + esc(actionLabel) + "</button>" : "") + "</div>";
  }

  function renderPlaylists() {
    const grid = $("#playlistGrid");
    if (grid) grid.innerHTML = DATA.playlists.map(playlistCard).join("");
  }

  function renderDiscoverArticles() {
    const box = $("#discoverArticles");
    if (box) box.innerHTML = DATA.articles.slice(0, 3).map(articleCard).join("");
  }

  function renderDiscoverResources() {
    const box = $("#discoverResources");
    if (!box) return;
    const featured = DATA.resources.filter(function (resource) { return resource.featured; }).slice(0, 4);
    box.innerHTML = featured.map(resourceCard).join("");
  }

  function articleCategories() {
    const categories = [];
    DATA.articles.forEach(function (article) {
      if (categories.indexOf(article.category) === -1) categories.push(article.category);
    });
    return [{ id: "all", label: "全部" }].concat(categories.map(function (category) { return { id: category, label: category }; }));
  }

  function renderArticleFilters() {
    const box = $("#articleFilters");
    if (!box) return;
    box.innerHTML = articleCategories().map(function (category) {
      const active = state.articleFilter === category.id;
      return '<button type="button" class="chip' + (active ? " is-active" : "") + '" data-article-filter="' + esc(category.id) + '" aria-pressed="' + active + '">' + esc(category.label) + "</button>";
    }).join("");
  }

  function renderArticles() {
    const grid = $("#articleGrid");
    if (!grid) return;
    const list = DATA.articles.filter(function (article) {
      return state.articleFilter === "all" || article.category === state.articleFilter;
    });
    grid.innerHTML = list.length ? list.map(articleCard).join("")
      : emptyState("这个分类还没有文章", "换个分类看看，或者先回到「发现」逛逛。", "回到发现", 'data-route="discover"');
  }

  function renderResourceControls() {
    const box = $("#resourceFilter");
    if (!box) return;
    box.innerHTML = DATA.kinds.map(function (kind) {
      const active = state.resourceKind === kind.id;
      return '<button type="button" class="chip' + (active ? " is-active" : "") + '" data-resource-kind="' + esc(kind.id) + '" aria-pressed="' + active + '">' + esc(kind.label) + "</button>";
    }).join("");
  }

  function renderResources() {
    const grid = $("#resourceGrid");
    if (!grid) return;
    const query = state.resourceQuery.trim().toLowerCase();
    const list = DATA.resources.filter(function (resource) {
      if (state.resourceKind !== "all" && resource.kind !== state.resourceKind) return false;
      if (!query) return true;
      const haystack = [resource.name, resource.desc, resource.tags.join(" "), resource.badge].join(" ").toLowerCase();
      return haystack.indexOf(query) !== -1;
    });
    const count = $("#resourceCount");
    if (count) count.textContent = "显示 " + list.length + " / " + DATA.resources.length + " 个资源";
    grid.innerHTML = list.length ? list.map(resourceCard).join("")
      : emptyState("没有找到匹配的资源", "换一个关键词，或把分类切回「全部」。", "清空筛选", 'data-reset-resources="true"');
    syncSaveUI();
  }

  function renderSaved() {
    const box = $("#savedContent");
    if (!box) return;
    let html = "";
    if (saved.playlists.length) {
      html += '<section class="saved-section"><div class="saved-head"><h2>歌单 <span>' + saved.playlists.length + '</span></h2></div><div class="playlist-grid">' +
        saved.playlists.map(function (id) { const item = findItem("playlist", id); return item ? playlistCard(item) : ""; }).join("") + "</div></section>";
    }
    if (saved.articles.length) {
      html += '<section class="saved-section"><div class="saved-head"><h2>文章 <span>' + saved.articles.length + '</span></h2></div><div class="article-grid">' +
        saved.articles.map(function (id) { const item = findItem("article", id); return item ? articleCard(item) : ""; }).join("") + "</div></section>";
    }
    if (saved.resources.length) {
      html += '<section class="saved-section"><div class="saved-head"><h2>资源 <span>' + saved.resources.length + '</span></h2></div><div class="resource-grid">' +
        saved.resources.map(function (id) { const item = findItem("resource", id); return item ? resourceCard(item) : ""; }).join("") + "</div></section>";
    }
    if (!html) {
      html = emptyState("收藏夹还是空的", "看到喜欢的歌单、文章或资源时，点一下心形按钮，它们就会出现在这里。", "去发现好内容", 'data-route="discover"');
    }
    box.innerHTML = html;
    syncSaveUI();
  }

  function renderStatNumbers() {
    $$("[data-stat]").forEach(function (el) {
      const value = DATA.stats[el.dataset.stat];
      if (value !== undefined) el.textContent = pad2(value);
    });
  }

  /* ------------------------------------------------------------------ */
  /* 歌单 / 文章详情                                                     */
  /* ------------------------------------------------------------------ */

  function neteaseSearch(track) {
    return "https://music.163.com/#/search/m/?s=" + encodeURIComponent(track.t + " " + track.a) + "&type=1";
  }

  function renderPlaylistModal(pl) {
    const trackRows = pl.tracks.map(function (track, index) {
      return '<li class="track">' +
        '<span class="track-no">' + pad2(index + 1) + "</span>" +
        '<div class="track-main"><div class="track-title">' + esc(track.t) + ' <span class="track-artist">' + esc(track.a) + "</span></div>" +
        '<p class="track-note">' + esc(track.note) + "</p></div>" +
        '<span class="track-year">' + esc(track.y) + "</span>" +
        '<a class="track-link" href="' + neteaseSearch(track) + '" target="_blank" rel="noopener noreferrer" aria-label="在网易云音乐搜索 ' + esc(track.t) + '">' + icon("arrowUpRight") + "</a>" +
        "</li>";
    }).join("");
    return '<div class="detail-hero">' +
      '<div class="detail-cover">' + coverArt(pl.cover) + "</div>" +
      '<div class="detail-head">' +
        '<span class="eyebrow">PLAYLIST ' + esc(pl.no) + " / " + esc(pl.en) + "</span>" +
        '<h2 id="dialogTitle">' + esc(pl.title) + "</h2>" +
        '<p class="detail-desc">' + esc(pl.desc) + "</p>" +
        '<div class="tag-row">' + tagList(pl.tags) + "</div>" +
        '<div class="detail-meta">' + pl.tracks.length + " 首 · " + esc(pl.note) + "</div>" +
        '<div class="detail-actions">' +
          '<button type="button" class="btn btn-primary" data-copy-playlist="' + esc(pl.id) + '">' + icon("copy") + " 复制歌单</button>" +
          '<button type="button" class="btn btn-ghost" data-copy-link="playlist:' + esc(pl.id) + '">' + icon("copy") + " 复制链接</button>" +
          saveButton("playlist", pl.id, true) +
        "</div>" +
      "</div></div>" +
      '<div class="tracklist-head"><span>#</span><span>曲目 / 艺人</span><span>年份</span><span></span></div>' +
      '<ol class="tracklist">' + trackRows + "</ol>" +
      '<p class="modal-footnote">曲目仅作推荐与索引，版权归原作者所有；点右侧箭头会打开网易云音乐搜索。想听点真正由这里生成的声音，去首页打开「生成式电台」吧。</p>';
  }

  function renderArticleModal(article) {
    return '<div class="article-banner">' +
      '<div class="article-banner-art">' + coverArt(article.art) + "</div>" +
      '<div class="article-banner-copy">' +
        '<div class="article-meta"><span class="pill">' + esc(article.category) + "</span><span>" + esc(article.date) + " · " + esc(article.read) + "</span></div>" +
        '<h2 id="dialogTitle">' + esc(article.title) + "</h2>" +
        '<p class="article-dek">' + esc(article.dek) + "</p>" +
        '<div class="article-byline"><span>文 / ' + esc(article.author) + '</span><div class="article-byline-actions">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-copy-link="article:' + esc(article.id) + '">' + icon("copy") + " 复制链接</button>" +
          saveButton("article", article.id, true) +
        "</div></div>" +
      "</div></div>" +
      '<div class="article-reader">' + article.body + "</div>" +
      '<div class="article-tags">' + tagList(article.tags) + "</div>";
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      try {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        area.remove();
        return ok;
      } catch (fallbackError) {
        return false;
      }
    }
  }

  function itemLink(type, id) {
    return window.location.origin + window.location.pathname + "#/" + type + "/" + encodeURIComponent(id);
  }

  function copyItemLink(type, id) {
    const item = findItem(type, id);
    if (!item) return;
    copyText(itemLink(type, id)).then(function (ok) {
      showToast(ok ? "链接已复制到剪贴板" : "复制失败，请手动复制地址栏链接");
    });
  }

  /* ------------------------------------------------------------------ */
  /* 电台与节拍工坊界面                                                  */
  /* ------------------------------------------------------------------ */

  function renderStationTabs() {
    const tabs = $("#stationTabs");
    if (!tabs) return;
    tabs.innerHTML = DATA.stations.map(function (station, index) {
      return '<button type="button" class="station-tab" data-station="' + index + '" aria-pressed="false">' +
        '<span class="station-num">' + pad2(index + 1) + '</span><span class="station-tab-name">' + esc(station.name) + "</span></button>";
    }).join("");
  }

  function setPlayIcon(id, playing) {
    const el = $(id);
    if (el) el.innerHTML = icon(playing ? "pause" : "play");
  }

  function renderEngineState(snapshot) {
    const station = DATA.stations[snapshot.stationIndex] || DATA.stations[0];
    const radioPlaying = snapshot.radioPlaying;
    const stage = $("#radioStage");
    if (stage) {
      stage.style.setProperty("--station-accent", station.accent);
      stage.dataset.station = station.id;
    }

    const text = function (selector, value) { const el = $(selector); if (el) el.textContent = value; };
    text("#stationName", station.name);
    text("#stationDesc", station.desc);
    text("#vinylName", station.name);
    text("#vinylEn", station.en);
    text("#dockName", station.name);
    text("#dockEn", station.en + " · " + station.bpm + " BPM");

    const vinyl = $("#heroVinyl");
    if (vinyl) vinyl.classList.toggle("is-playing", radioPlaying);
    setPlayIcon("#stagePlayIcon", radioPlaying);
    setPlayIcon("#dockPlayIcon", radioPlaying);
    setPlayIcon("#heroPlayIcon", radioPlaying);

    const heroLabel = $("#heroPlayLabel");
    if (heroLabel) heroLabel.textContent = radioPlaying ? "暂停电台" : (snapshot.mode === "radio" ? "继续播放" : "打开电台");

    $$(".station-tab").forEach(function (tab) {
      const active = Number(tab.dataset.station) === snapshot.stationIndex;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });

    const status = $("#dockStatus");
    if (status) {
      status.textContent = radioPlaying ? "正在生成 · " + station.bpm + " BPM"
        : (snapshot.mode === "lab" ? "电台暂停 · 工坊运行中" : "电台待机 · 点击播放");
    }
    const dot = $("#dockLive");
    if (dot) dot.classList.toggle("is-live", radioPlaying);

    const labButton = $("#labToggle");
    if (labButton) {
      labButton.innerHTML = icon(snapshot.labPlaying ? "pause" : "play") + "<span>" + (snapshot.labPlaying ? "停止播放" : "播放节拍") + "</span>";
      labButton.classList.toggle("is-playing", snapshot.labPlaying);
    }
    const seqGrid = $("#seqGrid");
    if (seqGrid) seqGrid.classList.toggle("is-playing", snapshot.labPlaying);

    const volume = $("#volume");
    if (volume && document.activeElement !== volume) volume.value = String(snapshot.volume);
  }

  function renderSeqGrid() {
    const grid = $("#seqGrid");
    if (!grid) return;
    grid.innerHTML = SEQ_LANES.map(function (lane) {
      const cells = [];
      for (let i = 0; i < 8; i += 1) {
        cells.push('<button type="button" class="seq-cell" data-seq-lane="' + lane.id + '" data-seq-step="' + i + '" aria-label="' + lane.name + "，第 " + (i + 1) + ' 步" aria-pressed="false"></button>');
      }
      return '<div class="seq-row"><div class="seq-label"><strong>' + lane.name + "</strong><span>" + lane.en + '</span></div><div class="seq-cells">' + cells.join("") + "</div></div>";
    }).join("");
  }

  function paintSeq() {
    $$(".seq-cell").forEach(function (cell) {
      const on = Boolean(labState.pattern[cell.dataset.seqLane][Number(cell.dataset.seqStep)]);
      cell.classList.toggle("is-on", on);
      cell.setAttribute("aria-pressed", String(on));
    });
  }

  function paintPresets() {
    $$("[data-lab-preset]").forEach(function (button) {
      const active = button.dataset.labPreset === labState.preset;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function paintLabMeta() {
    const bpmInput = $("#labBpm");
    if (bpmInput) bpmInput.value = String(labState.bpm);
    const bpmValue = $("#labBpmValue");
    if (bpmValue) bpmValue.textContent = labState.bpm + " BPM";
    paintPresets();
    paintSeq();
    engine.setLabPattern(labState.pattern);
    engine.setLabBpm(labState.bpm);
  }

  /* ------------------------------------------------------------------ */
  /* 搜索                                                                */
  /* ------------------------------------------------------------------ */

  function stripHtml(html) {
    return String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  }

  function getSearchResultButtons() {
    const results = $("#searchResults");
    return results ? $$(".search-result", results) : [];
  }

  function armSearchResult(index) {
    const items = getSearchResultButtons();
    if (!items.length) {
      searchActiveIndex = -1;
      return;
    }
    const safe = ((index % items.length) + items.length) % items.length;
    searchActiveIndex = safe;
    items.forEach(function (item, i) {
      item.classList.toggle("is-active", i === safe);
    });
    items[safe].scrollIntoView({ block: "nearest" });
  }

  function openSearch() {
    const dialog = $("#searchDialog");
    const input = $("#searchInput");
    if (!dialog || dialog.open) return;
    closeSleepMenu(false);
    dialog.showModal();
    input.value = "";
    renderSearch("");
    syncLock();
    window.requestAnimationFrame(function () { input.focus(); });
  }

  function renderSearch(rawQuery) {
    const results = $("#searchResults");
    if (!results) return;
    const query = rawQuery.trim().toLowerCase();
    if (!query) {
      results.innerHTML = '<p class="search-hint">搜索歌单、文章与资源。按 <kbd>/</kbd> 可以随时打开这里，<kbd>Esc</kbd> 关闭。</p>' +
        '<div class="search-tags">' + ["雨", "City Pop", "合成器", "氛围", "写歌", "采样"].map(function (word) {
          return '<button type="button" class="search-tag" data-search-q="' + esc(word) + '">' + esc(word) + "</button>";
        }).join("") + "</div>";
      searchActiveIndex = -1;
      return;
    }

    const playlists = DATA.playlists.filter(function (pl) {
      const haystack = [pl.title, pl.en, pl.desc, pl.tags.join(" "), pl.note, pl.tracks.map(function (t) { return t.t + " " + t.a + " " + t.note; }).join(" ")].join(" ").toLowerCase();
      return haystack.indexOf(query) !== -1;
    });
    const articles = DATA.articles.filter(function (article) {
      const haystack = [article.title, article.dek, article.category, article.tags.join(" "), stripHtml(article.body)].join(" ").toLowerCase();
      return haystack.indexOf(query) !== -1;
    });
    const resources = DATA.resources.filter(function (resource) {
      const haystack = [resource.name, resource.desc, resource.tags.join(" "), resource.badge].join(" ").toLowerCase();
      return haystack.indexOf(query) !== -1;
    });

    let html = "";
    if (playlists.length) {
      html += '<div class="search-group"><span class="search-group-title">歌单 · ' + playlists.length + "</span>" +
        playlists.slice(0, 4).map(function (pl) {
          return '<button type="button" class="search-result" data-open="playlist:' + esc(pl.id) + '"><span class="search-kind">歌单</span><span class="search-info"><strong>' + esc(pl.title) + "</strong><small>" + esc(pl.en) + " · " + pl.tracks.length + " 首</small></span>" + icon("arrowUpRight") + "</button>";
        }).join("") + "</div>";
    }
    if (articles.length) {
      html += '<div class="search-group"><span class="search-group-title">文章 · ' + articles.length + "</span>" +
        articles.slice(0, 4).map(function (article) {
          return '<button type="button" class="search-result" data-open="article:' + esc(article.id) + '"><span class="search-kind">文章</span><span class="search-info"><strong>' + esc(article.title) + "</strong><small>" + esc(article.category) + " · " + esc(article.read) + "</small></span>" + icon("arrowUpRight") + "</button>";
        }).join("") + "</div>";
    }
    if (resources.length) {
      html += '<div class="search-group"><span class="search-group-title">资源 · ' + resources.length + "</span>" +
        resources.slice(0, 5).map(function (resource) {
          return '<button type="button" class="search-result" data-resource-jump="' + esc(resource.id) + '"><span class="search-kind">资源</span><span class="search-info"><strong>' + esc(resource.name) + "</strong><small>" + esc(resource.desc) + "</small></span>" + icon("arrowUpRight") + "</button>";
        }).join("") + "</div>";
    }
    results.innerHTML = html || '<div class="search-empty"><strong>没有找到「' + esc(rawQuery.trim()) + "」</strong><p>试试更短的关键词，比如「雨」「合成器」或「写歌」。</p></div>";
    armSearchResult(0);
  }

  /* ------------------------------------------------------------------ */
  /* 路由、弹窗与锁屏                                                    */
  /* ------------------------------------------------------------------ */

  function parseHash() {
    const raw = window.location.hash.replace(/^#\/?/, "");
    if (!raw) return { route: "discover", open: null };
    const parts = raw.split("/").filter(Boolean);
    const first = parts[0];
    if (first === "playlist" && parts[1]) return { route: "discover", open: { type: "playlist", id: decodeURIComponent(parts[1]) } };
    if (first === "article" && parts[1]) return { route: "articles", open: { type: "article", id: decodeURIComponent(parts[1]) } };
    if (viewNames.indexOf(first) !== -1) return { route: first, open: null };
    return { route: "discover", open: null };
  }

  function syncLock() {
    const detail = $("#detailDialog");
    const search = $("#searchDialog");
    const menu = $("#mobileMenu");
    const locked = Boolean((detail && detail.open) || (search && search.open) || (menu && !menu.hidden));
    document.documentElement.classList.toggle("is-locked", locked);
  }

  function syncNav(route) {
    $$("[data-route]").forEach(function (el) {
      const active = el.dataset.route === route;
      el.classList.toggle("is-active", active);
      if (el.tagName === "BUTTON" && el.classList.contains("nav-link")) {
        if (active) el.setAttribute("aria-current", "page");
        else el.removeAttribute("aria-current");
      }
    });
  }

  function applyRoute(route, open, options) {
    if (viewNames.indexOf(route) === -1) route = "discover";
    const opts = options || {};
    state.route = route;
    $$(".view").forEach(function (view) {
      const active = view.dataset.view === route;
      view.hidden = !active;
      if (active) view.classList.remove("is-entering");
    });
    const currentView = $('.view[data-view="' + route + '"]');
    if (currentView) {
      // 简单重触发入场动画
      currentView.classList.remove("is-entering");
      void currentView.offsetWidth;
      currentView.classList.add("is-entering");
    }
    syncNav(route);
    if (route === "saved") renderSaved();
    if (route === "lab") paintSeq();
    closeMobileMenu();
    if (!opts.keepScroll) window.scrollTo(0, 0);
    if (open) {
      openItem(open.type, open.id);
    }
  }

  function applyRouteFromHash() {
    const parsed = parseHash();
    const detail = $("#detailDialog");
    if (detail && detail.open && !parsed.open) detail.close();
    applyRoute(parsed.route, parsed.open);
  }

  function navigate(route) {
    if (viewNames.indexOf(route) === -1) route = "discover";
    const hash = "#/" + route;
    if (window.location.hash === hash) {
      applyRoute(route, null);
      return;
    }
    window.location.hash = hash;
  }

  function openItem(type, id) {
    const item = findItem(type, id);
    if (!item) {
      showToast("没有找到这个内容");
      return;
    }
    const dialog = $("#detailDialog");
    const panel = $("#dialogPanel");
    const search = $("#searchDialog");
    if (search && search.open) search.close();
    panel.innerHTML = '<button type="button" class="dialog-close" data-close-dialog aria-label="关闭">' + icon("close") + "</button>" +
      (type === "playlist" ? renderPlaylistModal(item) : renderArticleModal(item));
    syncSaveUI();
    dialog.dataset.type = type;
    dialog.dataset.id = id;
    dialog.setAttribute("aria-labelledby", "dialogTitle");
    modalBaseRoute = state.route;
    if (!dialog.open) dialog.showModal();
    syncLock();
    window.history.replaceState(null, "", "#/" + type + "/" + encodeURIComponent(id));
    window.setTimeout(function () {
      const closeButton = $(".dialog-close", panel);
      if (closeButton) closeButton.focus();
    }, 0);
  }

  function openItemByKey(key) {
    const parts = String(key).split(":");
    openItem(parts[0], parts.slice(1).join(":"));
  }

  function closeDialog(dialog) {
    if (dialog && dialog.open) dialog.close();
  }

  /* ------------------------------------------------------------------ */
  /* 移动端菜单                                                          */
  /* ------------------------------------------------------------------ */

  function toggleMobileMenu() {
    const menu = $("#mobileMenu");
    const button = $("#menuBtn");
    if (!menu || !button) return;
    const show = menu.hidden;
    menu.hidden = !show;
    button.setAttribute("aria-expanded", String(show));
    button.innerHTML = icon(show ? "close" : "menu");
    syncLock();
  }

  function closeMobileMenu() {
    const menu = $("#mobileMenu");
    const button = $("#menuBtn");
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    if (button) {
      button.setAttribute("aria-expanded", "false");
      button.innerHTML = icon("menu");
    }
    syncLock();
  }

  /* ------------------------------------------------------------------ */
  /* 可视化                                                              */
  /* ------------------------------------------------------------------ */

  function drawBars(canvas, levels, accent, active) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(rect.width * dpr);
    const height = Math.round(rect.height * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);
    const bars = Number(canvas.dataset.bars) || 48;
    const gap = Math.max(2, (rect.width / bars) * 0.3);
    const barWidth = Math.max(1.5, (rect.width - gap * (bars - 1)) / bars);
    const now = performance.now();

    for (let i = 0; i < bars; i += 1) {
      let level = 0;
      if (levels && active) {
        const bin = Math.min(levels.length - 1, Math.floor((i / bars) * levels.length * 0.72) + 1);
        level = Math.pow(levels[bin] / 255, 1.35);
      }
      if (!active || !levels) {
        level = 0.06 + 0.035 * Math.sin(now * 0.002 + i * 0.45) + 0.025 * Math.sin(now * 0.0013 + i * 1.1);
      }
      const barHeight = Math.max(2, Math.max(0.03, level) * (rect.height - 2));
      const x = i * (barWidth + gap);
      const y = rect.height - barHeight;
      const radius = Math.min(2.5, barWidth / 2, barHeight / 2);
      context.fillStyle = hexToRgba(accent, active ? 0.82 : 0.32);
      context.beginPath();
      context.moveTo(x + radius, y);
      context.arcTo(x + barWidth, y, x + barWidth, y + barHeight, radius);
      context.arcTo(x + barWidth, y + barHeight, x, y + barHeight, radius);
      context.arcTo(x, y + barHeight, x, y, radius);
      context.arcTo(x, y, x + barWidth, y, radius);
      context.closePath();
      context.fill();
    }
  }

  function updateLabHighlight() {
    const step = engine.getLabStep();
    if (step === lastLabStep) return;
    lastLabStep = step;
    $$(".seq-cell.is-current").forEach(function (cell) { cell.classList.remove("is-current"); });
    if (step >= 0) {
      $$('.seq-cell[data-seq-step="' + step + '"]').forEach(function (cell) { cell.classList.add("is-current"); });
    }
  }

  function visualLoop() {
    const snapshot = engine.getState();
    const station = DATA.stations[snapshot.stationIndex] || DATA.stations[0];
    const levels = engine.getLevels();
    drawBars($("#heroViz"), levels, station.accent, snapshot.playing);
    drawBars($("#dockViz"), levels, station.accent, snapshot.playing);
    updateLabHighlight();
    window.requestAnimationFrame(visualLoop);
  }

  /* ------------------------------------------------------------------ */
  /* 事件绑定                                                            */
  /* ------------------------------------------------------------------ */

  function safeAudio(fn) {
    try {
      fn();
    } catch (error) {
      console.error(error);
      showToast("音频无法启动：" + (error && error.message ? error.message : "未知错误"));
    }
  }

  function fallbackCopyPlaylist(id) {
    const pl = findItem("playlist", id);
    if (!pl) return;
    const lines = [pl.title, pl.en, ""];
    pl.tracks.forEach(function (track, index) {
      lines.push(pad2(index + 1) + ". " + track.t + " — " + track.a + " (" + track.y + ")");
    });
    lines.push("", "来自 音乐空间 Music Hub · " + window.location.origin + window.location.pathname);
    copyText(lines.join("\n")).then(function (ok) {
      showToast(ok ? "歌单已复制到剪贴板" : "复制失败，请手动选择文本复制");
    });
  }

  function resetResourceFilters() {
    state.resourceKind = "all";
    state.resourceQuery = "";
    const input = $("#resourceSearch");
    if (input) input.value = "";
    renderResourceControls();
    renderResources();
  }

  function bindEvents() {
    const detailDialog = $("#detailDialog");
    const searchDialog = $("#searchDialog");

    document.addEventListener("click", function (event) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.closest("#sleepWrap")) closeSleepMenu(false);

      const saveEl = target.closest("[data-save]");
      if (saveEl) {
        event.preventDefault();
        const parts = saveEl.dataset.save.split(":");
        toggleSave(parts[0], parts.slice(1).join(":"));
        return;
      }

      const openEl = target.closest("[data-open]");
      if (openEl) {
        event.preventDefault();
        if (searchDialog && searchDialog.open) searchDialog.close();
        openItemByKey(openEl.dataset.open);
        return;
      }

      const jumpEl = target.closest("[data-resource-jump]");
      if (jumpEl) {
        event.preventDefault();
        const id = jumpEl.dataset.resourceJump;
        if (searchDialog && searchDialog.open) searchDialog.close();
        resetResourceFilters();
        if (state.route === "resources" && window.location.hash === "#/resources") {
          applyRoute("resources", null, { keepScroll: true });
        } else {
          navigate("resources");
        }
        window.setTimeout(function () {
          const card = document.getElementById("res-" + id);
          if (card) {
            card.scrollIntoView({ behavior: "smooth", block: "center" });
            card.classList.add("is-flash");
            window.setTimeout(function () { card.classList.remove("is-flash"); }, 1800);
          }
        }, 180);
        return;
      }

      const copyEl = target.closest("[data-copy-playlist]");
      if (copyEl) {
        fallbackCopyPlaylist(copyEl.dataset.copyPlaylist);
        return;
      }

      const copyLinkEl = target.closest("[data-copy-link]");
      if (copyLinkEl) {
        const parts = copyLinkEl.dataset.copyLink.split(":");
        copyItemLink(parts[0], parts.slice(1).join(":"));
        return;
      }

      const closeDialogEl = target.closest("[data-close-dialog]");
      if (closeDialogEl) {
        closeDialog(detailDialog);
        return;
      }

      const closeSearchEl = target.closest("[data-close-search]");
      if (closeSearchEl) {
        closeDialog(searchDialog);
        return;
      }

      const searchTagEl = target.closest("[data-search-q]");
      if (searchTagEl) {
        const input = $("#searchInput");
        if (input) {
          input.value = searchTagEl.dataset.searchQ;
          renderSearch(input.value);
          input.focus();
        }
        return;
      }

      const routeEl = target.closest("[data-route]");
      if (routeEl) {
        event.preventDefault();
        navigate(routeEl.dataset.route);
        return;
      }

      const resetEl = target.closest("[data-reset-resources]");
      if (resetEl) {
        resetResourceFilters();
        return;
      }

      const resourceKindEl = target.closest("[data-resource-kind]");
      if (resourceKindEl) {
        state.resourceKind = resourceKindEl.dataset.resourceKind;
        renderResourceControls();
        renderResources();
        return;
      }

      const articleFilterEl = target.closest("[data-article-filter]");
      if (articleFilterEl) {
        state.articleFilter = articleFilterEl.dataset.articleFilter;
        renderArticleFilters();
        renderArticles();
        return;
      }

      const scrollEl = target.closest("[data-scroll-to]");
      if (scrollEl) {
        const section = document.getElementById(scrollEl.dataset.scrollTo);
        if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      if (target.closest("[data-radio-toggle]")) {
        safeAudio(function () { engine.toggleRadio(); });
        return;
      }

      const stationEl = target.closest("[data-station]");
      if (stationEl) {
        event.preventDefault();
        safeAudio(function () { engine.selectStation(Number(stationEl.dataset.station)); });
        return;
      }

      if (target.closest("[data-dock-prev]")) {
        safeAudio(function () { engine.cycleStation(-1); });
        return;
      }
      if (target.closest("[data-dock-next]")) {
        safeAudio(function () { engine.cycleStation(1); });
        return;
      }

      if (target.closest("#sleepBtn")) {
        toggleSleepMenu();
        return;
      }
      const sleepOptionEl = target.closest("[data-sleep-minutes]");
      if (sleepOptionEl) {
        setSleepTimer(Number(sleepOptionEl.dataset.sleepMinutes));
        return;
      }

      const seqEl = target.closest("[data-seq-lane]");
      if (seqEl) {
        const lane = seqEl.dataset.seqLane;
        const step = Number(seqEl.dataset.seqStep);
        labState.pattern[lane][step] = labState.pattern[lane][step] ? 0 : 1;
        labState.preset = "custom";
        engine.setLabPattern(labState.pattern);
        paintSeq();
        paintPresets();
        return;
      }

      const presetEl = target.closest("[data-lab-preset]");
      if (presetEl) {
        const key = presetEl.dataset.labPreset;
        const preset = LAB_PRESETS[key];
        if (!preset) return;
        labState.preset = key;
        labState.bpm = preset.bpm;
        labState.pattern = clonePattern(preset.pattern);
        paintLabMeta();
        return;
      }

      if (target.closest("#labToggle")) {
        safeAudio(function () {
          if (engine.getState().labPlaying) {
            engine.stopLab();
          } else {
            engine.setLabPattern(labState.pattern);
            engine.setLabBpm(labState.bpm);
            engine.startLab();
          }
        });
        return;
      }

      if (target.closest("#labRandom")) {
        const randomPattern = {
          kick: Array.from({ length: 8 }, function (_, i) { return i === 0 ? 1 : (Math.random() < 0.32 ? 1 : 0); }),
          snare: [0, 0, 0, 1, 0, 0, 0, 1],
          hat: Array.from({ length: 8 }, function () { return Math.random() < 0.55 ? 1 : 0; }),
          bass: Array.from({ length: 8 }, function () { return Math.random() < 0.45 ? 1 : 0; })
        };
        labState.pattern = randomPattern;
        labState.preset = "custom";
        engine.setLabPattern(labState.pattern);
        paintSeq();
        paintPresets();
        showToast("生成了一段新的节拍");
        return;
      }

      if (target.closest("#labClear")) {
        labState.pattern = { kick: [0, 0, 0, 0, 0, 0, 0, 0], snare: [0, 0, 0, 0, 0, 0, 0, 0], hat: [0, 0, 0, 0, 0, 0, 0, 0], bass: [0, 0, 0, 0, 0, 0, 0, 0] };
        labState.preset = "custom";
        engine.setLabPattern(labState.pattern);
        paintSeq();
        paintPresets();
        return;
      }

      if (target.closest("#searchBtn")) {
        openSearch();
        return;
      }

      if (target.closest("#menuBtn")) {
        toggleMobileMenu();
        return;
      }
    });

    detailDialog.addEventListener("click", function (event) {
      if (event.target === detailDialog) closeDialog(detailDialog);
    });
    detailDialog.addEventListener("close", function () {
      syncLock();
      if (/^#\/(playlist|article)\//.test(window.location.hash)) {
        window.history.replaceState(null, "", "#/" + modalBaseRoute);
      }
    });

    searchDialog.addEventListener("click", function (event) {
      if (event.target === searchDialog) closeDialog(searchDialog);
    });
    searchDialog.addEventListener("close", function () {
      searchActiveIndex = -1;
      syncLock();
    });

    const searchInput = $("#searchInput");
    if (searchInput) {
      searchInput.addEventListener("input", function () { renderSearch(searchInput.value); });
      searchInput.addEventListener("keydown", function (event) {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          const items = getSearchResultButtons();
          if (!items.length) return;
          event.preventDefault();
          const next = searchActiveIndex < 0 ? (event.key === "ArrowDown" ? 0 : items.length - 1) : searchActiveIndex + (event.key === "ArrowDown" ? 1 : -1);
          armSearchResult(next);
          searchInput.focus();
        } else if (event.key === "Enter") {
          const items = getSearchResultButtons();
          if (!items.length) return;
          event.preventDefault();
          const current = items[searchActiveIndex] || items[0];
          current.click();
        }
      });
    }

    const resourceSearch = $("#resourceSearch");
    if (resourceSearch) {
      resourceSearch.addEventListener("input", function () {
        state.resourceQuery = resourceSearch.value;
        renderResources();
      });
    }

    const volume = $("#volume");
    if (volume) {
      volume.addEventListener("input", function () {
        engine.setVolume(Number(volume.value));
        persistSettings();
      });
    }

    const labBpm = $("#labBpm");
    if (labBpm) {
      labBpm.addEventListener("input", function () {
        labState.bpm = Number(labBpm.value);
        const label = $("#labBpmValue");
        if (label) label.textContent = labState.bpm + " BPM";
      });
      labBpm.addEventListener("change", function () {
        labState.bpm = Number(labBpm.value);
        engine.setLabBpm(labState.bpm);
        const label = $("#labBpmValue");
        if (label) label.textContent = labState.bpm + " BPM";
      });
    }

    document.addEventListener("keydown", function (event) {
      const target = event.target;
      const typing = target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (event.key === "/" && !typing && !detailDialog.open && !searchDialog.open) {
        event.preventDefault();
        openSearch();
      }
      if (event.key === "Escape") {
        if (!$("#mobileMenu").hidden) {
          event.preventDefault();
          closeMobileMenu();
        } else if ($("#sleepMenu") && !$("#sleepMenu").hidden) {
          event.preventDefault();
          closeSleepMenu(true);
        } else if (searchDialog.open) {
          event.preventDefault();
          closeDialog(searchDialog);
        } else if (detailDialog.open) {
          event.preventDefault();
          closeDialog(detailDialog);
        }
      }
    });

    window.addEventListener("hashchange", applyRouteFromHash);
    window.addEventListener("resize", function () {
      /* 画布尺寸在下一帧自动校正 */
    });
  }

  /* ------------------------------------------------------------------ */
  /* 启动                                                                */
  /* ------------------------------------------------------------------ */

  function init() {
    loadSaved();
    const settings = loadSettings();
    renderStatNumbers();
    renderStationTabs();
    renderPlaylists();
    renderDiscoverArticles();
    renderDiscoverResources();
    renderArticleFilters();
    renderArticles();
    renderResourceControls();
    renderResources();
    renderSeqGrid();
    renderSaved();

    engine.setVolume(settings && typeof settings.volume === "number" ? settings.volume : 0.72);
    if (settings && Number.isInteger(settings.stationIndex) && DATA.stations[settings.stationIndex]) {
      engine.selectStation(settings.stationIndex);
    }
    engine.setLabPattern(labState.pattern);
    engine.setLabBpm(labState.bpm);
    engine.subscribe(function (snapshot) {
      renderEngineState(snapshot);
      persistSettings();
    });
    renderEngineState(engine.getState());
    paintLabMeta();
    restoreSleepTimer(settings);
    bindEvents();

    // 初始路由：支持 #/playlist/<id> 与 #/article/<id> 深链
    const parsed = parseHash();
    applyRoute(parsed.route, parsed.open);
    syncSaveUI();
    persistSettings();
    window.requestAnimationFrame(visualLoop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
