/**
 * 线上浏览器验收：真实点击、键盘事件、DOM / localStorage / Web Audio 状态检查。
 * 每个场景都会给出 PASS / FAIL 断言；任一断言、JS 错误或网络请求失败都会让脚本以非零退出。
 *
 * 依赖 Node.js 22+（内置 WebSocket）与一个开启远程调试端口的 Edge/Chrome。
 *
 * 用法：
 *   msedge --headless=new --remote-debugging-port=9223 --disable-gpu --mute-audio about:blank
 *   node scripts/acceptance-live.mjs
 *
 * 可选环境变量：
 *   MUSIC_HUB_URL    被测地址，默认线上页面
 *   MUSIC_HUB_CDP    CDP 地址，默认 http://127.0.0.1:9223
 *   MUSIC_HUB_SHOTS  截图输出目录，默认系统临时目录下 music-hub-shots
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const base = process.env.MUSIC_HUB_URL || "https://littlehuangduck.github.io/music-hub/";
const cdpBase = process.env.MUSIC_HUB_CDP || "http://127.0.0.1:9223";
const outDir = process.env.MUSIC_HUB_SHOTS || path.join(os.tmpdir(), "music-hub-shots");
fs.mkdirSync(outDir, { recursive: true });

const SCENARIO_COUNT = 23;
const checks = [];
const errors = [];
const failed = [];

function record(id, name, pass, actual, expected) {
  checks.push({ id, name, status: pass ? "PASS" : "FAIL", actual, expected });
  console.log(`${pass ? "PASS" : "FAIL"} [${id}] ${name}`);
  if (!pass) console.log("  actual  ", JSON.stringify(actual));
  if (!pass) console.log("  expected", JSON.stringify(expected));
}

function equal(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

const list = await (await fetch(`${cdpBase}/json/list`)).json();
const page = list.find((target) => target.type === "page");
if (!page) throw new Error("no page target");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener("open", resolve, { once: true });
  ws.addEventListener("error", reject, { once: true });
});
let seq = 0;
const pending = new Map();
let loadResolve = null;
ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id) {
    const p = pending.get(msg.id);
    if (!p) return;
    pending.delete(msg.id);
    if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
    else p.resolve(msg.result);
    return;
  }
  if (msg.method === "Runtime.exceptionThrown") {
    errors.push("EXCEPTION: " + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
  }
  if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
    errors.push("LOG: " + msg.params.entry.text);
  }
  if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
    errors.push("CONSOLE: " + msg.params.args.map((a) => a.value ?? a.description).join(" "));
  }
  if (msg.method === "Network.responseReceived" && msg.params.response.status >= 400) {
    failed.push(msg.params.response.status + " " + msg.params.response.url);
  }
  if (msg.method === "Page.loadEventFired" && loadResolve) {
    const done = loadResolve;
    loadResolve = null;
    done();
  }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++seq;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const evaluate = async (expression) => {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
};
const navigate = async (url) => {
  const loaded = new Promise((resolve) => { loadResolve = resolve; });
  await send("Page.navigate", { url });
  await Promise.race([loaded, sleep(4000)]);
  await sleep(900);
};
const screenshot = async (name) => {
  const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: false });
  const file = `${outDir}/${name}.png`;
  fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
  return file;
};

/** 用 CDP 发送真实鼠标点击（会触发用户激活，适用于剪贴板等能力）。 */
const clickSelector = async (selector) => {
  const locate = () => evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  })()`);
  let rect = await locate();
  if (!rect || !rect.w) throw new Error("click target not found: " + selector);
  await sleep(100);
  rect = await locate();
  if (!rect || !rect.w || !rect.h) throw new Error("click target has no area: " + selector);
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: rect.x, y: rect.y });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: rect.x, y: rect.y, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: rect.x, y: rect.y, button: "left", clickCount: 1 });
  return rect;
};
const keyEvent = async (key, code, windowsVirtualKeyCode, text) => {
  const baseEvent = { key, code, windowsVirtualKeyCode, nativeVirtualKeyCode: windowsVirtualKeyCode };
  await send("Input.dispatchKeyEvent", { type: "keyDown", ...baseEvent, ...(text ? { text } : {}) });
  await send("Input.dispatchKeyEvent", { type: "keyUp", ...baseEvent });
};
const pressKey = async (key) => {
  const map = {
    Escape: ["Escape", "Escape", 27],
    Enter: ["Enter", "Enter", 13],
    ArrowDown: ["ArrowDown", "ArrowDown", 40],
    ArrowUp: ["ArrowUp", "ArrowUp", 38],
    "/": ["/", "Slash", 191, "/"],
  };
  const entry = map[key];
  if (!entry) throw new Error("unsupported key: " + key);
  await keyEvent(entry[0], entry[1], entry[2], entry[3]);
};
const typeInto = async (selector, value) => {
  await evaluate(`(() => {
    const input = document.querySelector(${JSON.stringify(selector)});
    input.focus();
    input.value = ${JSON.stringify(value)};
    input.dispatchEvent(new Event("input", { bubbles: true }));
  })()`);
};
const installClipboardSpy = async () => evaluate(`(() => {
  window.__copied = null;
  try {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text) => { window.__copied = text; } }
    });
    return true;
  } catch (error) {
    return String(error);
  }
})()`);

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");
await send("Network.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });

await navigate(base);
await evaluate(`localStorage.clear()`);
await navigate(base);

/* ---------------------------------------------------------------- */
/* 01 首屏内容                                                       */
/* ---------------------------------------------------------------- */
const initial = await evaluate(`(() => ({
  title: document.title,
  h1: document.querySelector("h1")?.innerText,
  stats: [...document.querySelectorAll("[data-stat]")].map(el => el.textContent),
  playlists: document.querySelectorAll("#playlistGrid .pl-card").length,
  articles: document.querySelectorAll("#discoverArticles .article-card").length,
  resources: document.querySelectorAll("#discoverResources .res-card").length,
  stationTabs: document.querySelectorAll("#stationTabs .station-tab").length,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  view: document.querySelector(".view:not([hidden])")?.dataset.view,
  engine: window.MusicEngine?.getState(),
  hasLabPanel: !!document.querySelector(".lab-panel"),
  heroFont: getComputedStyle(document.querySelector(".hero-title")).fontFamily
}))()`);
record("01", "首屏内容与数据规模",
  initial.view === "discover" && equal(initial.stats, ["06", "49", "05", "18"]) && initial.playlists === 6 && initial.articles === 3 && initial.resources === 4 && initial.stationTabs === 3 && initial.overflowX === 0 && initial.hasLabPanel && initial.engine?.stationIndex === 0 && initial.engine?.playing === false,
  { stats: initial.stats, playlists: initial.playlists, articles: initial.articles, resources: initial.resources, stationTabs: initial.stationTabs, overflowX: initial.overflowX, hasLabPanel: initial.hasLabPanel, engine: initial.engine },
  { stats: ["06", "49", "05", "18"], playlists: 6, articles: 3, resources: 4, stationTabs: 3, overflowX: 0, hasLabPanel: true, engine: { stationIndex: 0, playing: false } });
await screenshot("01-discover-desktop");

/* ---------------------------------------------------------------- */
/* 02 电台启动 / 03 切台                                              */
/* ---------------------------------------------------------------- */
await clickSelector("#heroPlay");
await sleep(900);
const afterPlay = await evaluate(`(() => ({
  engine: window.MusicEngine.getState(),
  vinyl: document.querySelector("#heroVinyl").className,
  label: document.querySelector("#heroPlayLabel")?.textContent,
  dockName: document.querySelector("#dockName")?.textContent,
  dockLive: document.querySelector("#dockLive")?.className,
  dockStatus: document.querySelector("#dockStatus")?.textContent
}))()`);
record("02", "电台启动",
  afterPlay.engine.mode === "radio" && afterPlay.engine.playing === true && afterPlay.vinyl.includes("is-playing") && afterPlay.dockName.includes("雨夜爵士") && afterPlay.dockStatus.includes("正在生成"),
  { mode: afterPlay.engine.mode, playing: afterPlay.engine.playing, vinylClass: afterPlay.vinyl, dockName: afterPlay.dockName, dockStatus: afterPlay.dockStatus },
  { mode: "radio", playing: true, vinylClassContains: "is-playing", dockName: "雨夜爵士", dockStatus: "正在生成 · 76 BPM" });

await clickSelector("#stationTabs .station-tab:nth-child(2)");
await sleep(700);
const station2 = await evaluate(`(() => ({
  engine: window.MusicEngine.getState(),
  tab: document.querySelector("#stationTabs .station-tab.is-active")?.innerText,
  name: document.querySelector("#stationName")?.textContent,
  live: document.querySelector("#dockName")?.textContent
}))()`);
record("03", "切换电台频道",
  station2.engine.stationIndex === 1 && station2.engine.mode === "radio" && station2.engine.playing === true && station2.name === "深海低频" && station2.live.includes("深海低频"),
  { stationIndex: station2.engine.stationIndex, mode: station2.engine.mode, playing: station2.engine.playing, stationName: station2.name, dockName: station2.live },
  { stationIndex: 1, mode: "radio", playing: true, stationName: "深海低频" });
await screenshot("02-radio-playing");

/* ---------------------------------------------------------------- */
/* 04 歌单弹窗 / 19 复制歌单 / 05 收藏 / 06 关闭                       */
/* ---------------------------------------------------------------- */
await clickSelector("#playlistGrid .pl-card .card-hit");
await sleep(500);
const modal = await evaluate(`(() => ({
  open: document.querySelector("#detailDialog").open,
  title: document.querySelector("#dialogTitle")?.textContent,
  tracks: document.querySelectorAll("#detailDialog .track").length,
  saveButtons: document.querySelectorAll("#detailDialog [data-save]").length,
  saveLabel: document.querySelector("#detailDialog [data-save]")?.getAttribute("aria-label"),
  copyButtons: document.querySelectorAll("#detailDialog [data-copy-link]").length,
  hash: location.hash
}))()`);
record("04", "歌单详情弹窗",
  modal.open === true && modal.title === "雨天，窗，和一杯冷掉的咖啡" && modal.tracks === 8 && modal.saveButtons === 1 && modal.copyButtons === 1 && modal.hash === "#/playlist/rain-jazz",
  { open: modal.open, title: modal.title, tracks: modal.tracks, saveButtons: modal.saveButtons, copyLinkButton: modal.copyButtons, hash: modal.hash },
  { open: true, title: "雨天，窗，和一杯冷掉的咖啡", tracks: 8, saveButtons: 1, copyLinkButton: 1, hash: "#/playlist/rain-jazz" });
await screenshot("03-playlist-modal");

const clipboardReady = await installClipboardSpy();
if (clipboardReady !== true) console.log("CLIPBOARD_SPY_WARNING", clipboardReady);
await clickSelector("#detailDialog [data-copy-playlist]");
await sleep(350);
const copiedPlaylist = await evaluate(`window.__copied`);
const playlistCopyOk = typeof copiedPlaylist === "string" &&
  copiedPlaylist.startsWith("雨天，窗，和一杯冷掉的咖啡\n") &&
  copiedPlaylist.includes("01. Feather — Nujabes (2005)") &&
  copiedPlaylist.includes("08. The Girl from Ipanema — Stan Getz & João Gilberto (1964)") &&
  copiedPlaylist.includes("来自 音乐空间 Music Hub");
record("19", "复制歌单文本",
  playlistCopyOk && clipboardReady === true,
  { clipboardSpy: clipboardReady, length: copiedPlaylist?.length ?? 0, head: copiedPlaylist?.slice(0, 70), tail: copiedPlaylist?.slice(-46) },
  { startsWith: "雨天，窗，和一杯冷掉的咖啡", includes: ["01. Feather — Nujabes (2005)", "08. The Girl from Ipanema — Stan Getz & João Gilberto (1964)", "来自 音乐空间 Music Hub"] });

await clickSelector("#detailDialog [data-copy-link]");
await sleep(300);
const copiedPlaylistLink = await evaluate(`window.__copied`);
const expectedPlaylistLink = await evaluate(`location.origin + location.pathname + "#/playlist/rain-jazz"`);

await clickSelector("#detailDialog [data-save]");
await sleep(400);
const afterSave = await evaluate(`(() => ({
  modalPressed: document.querySelector("#detailDialog [data-save]")?.getAttribute("aria-pressed"),
  modalLabel: document.querySelector("#detailDialog [data-save]")?.getAttribute("aria-label"),
  savedCount: document.querySelector("#savedCount")?.textContent,
  storage: localStorage.getItem("music-hub:saved:v2")
}))()`);
record("05", "收藏与本地持久化",
  afterSave.modalPressed === "true" && (afterSave.modalLabel || "").startsWith("取消收藏") && afterSave.savedCount === "1" && (afterSave.storage || "").includes('"rain-jazz"'),
  { modalPressed: afterSave.modalPressed, modalLabel: afterSave.modalLabel, savedCount: afterSave.savedCount, storage: afterSave.storage },
  { modalPressed: "true", modalLabelStartsWith: "取消收藏", savedCount: "1", storageContains: "rain-jazz" });

await clickSelector("#detailDialog .dialog-close");
await sleep(400);
const afterClose = await evaluate(`(() => ({ open: document.querySelector("#detailDialog").open, hash: location.hash, locked: document.documentElement.classList.contains("is-locked") }))()`);
record("06", "弹窗关闭与滚动锁",
  afterClose.open === false && afterClose.hash === "#/discover" && afterClose.locked === false,
  afterClose,
  { open: false, hash: "#/discover", locked: false });

await clickSelector('.main-nav [data-route="saved"]');
await sleep(500);
const savedView = await evaluate(`(() => ({
  view: document.querySelector(".view:not([hidden])")?.dataset.view,
  heading: document.querySelector("#savedContent h2")?.textContent,
  cards: document.querySelectorAll("#savedContent .pl-card").length,
  empty: !!document.querySelector("#savedContent .empty-state")
}))()`);
record("07", "我的收藏页",
  savedView.view === "saved" && savedView.heading === "歌单 1" && savedView.cards === 1 && savedView.empty === false,
  savedView,
  { view: "saved", heading: "歌单 1", cards: 1, empty: false });

/* ---------------------------------------------------------------- */
/* 08 工坊初始化 / 09 工坊播放                                        */
/* ---------------------------------------------------------------- */
await clickSelector('.main-nav [data-route="lab"]');
await sleep(500);
const labInit = await evaluate(`(() => ({
  view: document.querySelector(".view:not([hidden])")?.dataset.view,
  cells: document.querySelectorAll("#seqGrid .seq-cell").length,
  presets: document.querySelectorAll(".lab-presets [data-lab-preset]").length,
  pattern: window.MusicEngine.getState().labPattern,
  bpm: window.MusicEngine.getState().labBpm
}))()`);
record("08", "节拍工坊初始化",
  labInit.view === "lab" && labInit.cells === 32 && labInit.presets === 3 && labInit.bpm === 90,
  labInit,
  { view: "lab", cells: 32, presets: 3, bpm: 90 });

await clickSelector('[data-lab-preset="lofi"]');
await clickSelector('#seqGrid .seq-cell:nth-child(4)');
await clickSelector("#labToggle");
await sleep(800);
const labPlay = await evaluate(`(() => ({
  engine: window.MusicEngine.getState(),
  gridClass: document.querySelector("#seqGrid").className,
  current: document.querySelectorAll("#seqGrid .seq-cell.is-current").length,
  bpmText: document.querySelector("#labBpmValue")?.textContent,
  label: document.querySelector("#labToggle")?.innerText,
  activePreset: document.querySelector(".lab-presets .is-active")?.textContent,
  tracks: document.querySelectorAll("#seqGrid .seq-row").length,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
}))()`);
record("09", "节拍工坊播放",
  labPlay.engine.mode === "lab" && labPlay.engine.labPlaying === true && labPlay.engine.labBpm === 82 && labPlay.tracks === 4 && labPlay.current === 4 && labPlay.label.includes("停止播放") && labPlay.overflowX === 0,
  { mode: labPlay.engine.mode, labPlaying: labPlay.engine.labPlaying, labBpm: labPlay.engine.labBpm, tracks: labPlay.tracks, currentStepCells: labPlay.current, label: labPlay.label, overflowX: labPlay.overflowX },
  { mode: "lab", labPlaying: true, labBpm: 82, tracks: 4, currentStepCells: 4, label: "停止播放", overflowX: 0 });
await screenshot("04-lab");

/* ---------------------------------------------------------------- */
/* 10 全站搜索 / 11 搜索关闭                                         */
/* ---------------------------------------------------------------- */
await clickSelector("#searchBtn");
await sleep(350);
await typeInto("#searchInput", "city");
await sleep(400);
const search = await evaluate(`(() => ({
  open: document.querySelector("#searchDialog").open,
  results: document.querySelectorAll("#searchResults .search-result").length,
  groups: [...document.querySelectorAll("#searchResults .search-group-title")].map(el => el.textContent),
  activeIndex: (() => { const items = [...document.querySelectorAll("#searchResults .search-result")]; return items.findIndex(el => el.classList.contains("is-active")); })()
}))()`);
record("10", "全站搜索",
  search.open === true && search.results === 4 && equal(search.groups, ["歌单 · 1", "文章 · 2", "资源 · 1"]) && search.activeIndex === 0,
  { ok: search.open, results: search.results, groups: search.groups, activeIndex: search.activeIndex },
  { open: true, results: 4, groups: ["歌单 · 1", "文章 · 2", "资源 · 1"], activeIndex: 0 });

await pressKey("Escape");
await sleep(450);
const searchClosed = await evaluate(`(() => ({ open: document.querySelector("#searchDialog").open, locked: document.documentElement.classList.contains("is-locked") }))()`);
record("11", "搜索关闭",
  searchClosed.open === false && searchClosed.locked === false,
  searchClosed,
  { open: false, locked: false });

/* ---------------------------------------------------------------- */
/* 21 搜索键盘导航（并把 20 的文章深链一并验证）                      */
/* ---------------------------------------------------------------- */
await clickSelector("#searchBtn");
await sleep(350);
await typeInto("#searchInput", "city");
await sleep(400);
const beforeArrow = await evaluate(`(() => {
  const items = [...document.querySelectorAll("#searchResults .search-result")];
  return { activeIndex: items.findIndex(el => el.classList.contains("is-active")), activeText: items.find(el => el.classList.contains("is-active"))?.innerText || "", count: items.length };
})()`);
await pressKey("ArrowDown");
await sleep(220);
const afterArrow = await evaluate(`(() => {
  const items = [...document.querySelectorAll("#searchResults .search-result")];
  return { activeIndex: items.findIndex(el => el.classList.contains("is-active")), activeText: items.find(el => el.classList.contains("is-active"))?.innerText || "", focusedInput: document.activeElement?.id };
})()`);
await screenshot("05-search");
await pressKey("Enter");
await sleep(550);
const afterEnter = await evaluate(`(() => ({
  searchOpen: document.querySelector("#searchDialog").open,
  detailOpen: document.querySelector("#detailDialog").open,
  title: document.querySelector("#dialogTitle")?.textContent,
  hash: location.hash,
  copyLinkButton: !!document.querySelector("#detailDialog [data-copy-link]")
}))()`);
record("21", "搜索键盘导航",
  beforeArrow.activeIndex === 0 && beforeArrow.count === 4 && afterArrow.activeIndex === 1 && afterArrow.focusedInput === "searchInput" && afterEnter.searchOpen === false && afterEnter.detailOpen === true && afterEnter.hash === "#/article/city-pop-dusk" && (afterEnter.title || "").includes("城市"),
  { beforeArrow, afterArrow, afterEnter },
  { initialActive: 0, afterArrowDownActive: 1, inputStillFocused: true, opensArticle: "city-pop-dusk", hash: "#/article/city-pop-dusk" });

await clickSelector("#detailDialog [data-copy-link]");
await sleep(300);
const copiedArticleLink = await evaluate(`window.__copied`);
const expectedArticleLink = await evaluate(`location.origin + location.pathname + "#/article/city-pop-dusk"`);
record("20", "复制歌单与文章深链",
  copiedPlaylistLink === expectedPlaylistLink && copiedArticleLink === expectedArticleLink,
  { playlist: copiedPlaylistLink, expectedPlaylist: expectedPlaylistLink, article: copiedArticleLink, expectedArticle: expectedArticleLink },
  { playlist: expectedPlaylistLink, article: expectedArticleLink });

await pressKey("Escape");
await sleep(400);

/* ---------------------------------------------------------------- */
/* 12 专栏 / 13 文章弹窗 / 14 资源                                   */
/* ---------------------------------------------------------------- */
await clickSelector('.main-nav [data-route="articles"]');
await sleep(500);
const articles = await evaluate(`(() => ({
  view: document.querySelector(".view:not([hidden])")?.dataset.view,
  count: document.querySelectorAll("#articleGrid .article-card").length,
  filters: [...document.querySelectorAll("#articleFilters .chip")].map(el => el.textContent),
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
}))()`);
record("12", "专栏列表与筛选",
  articles.view === "articles" && articles.count === 5 && equal(articles.filters, ["全部", "乐评", "札记", "指南"]) && articles.overflowX === 0,
  articles,
  { view: "articles", count: 5, filters: ["全部", "乐评", "札记", "指南"], overflowX: 0 });
await screenshot("06-articles");

await clickSelector("#articleGrid .article-card .card-hit");
await sleep(500);
const articleModal = await evaluate(`(() => ({
  open: document.querySelector("#detailDialog").open,
  title: document.querySelector("#dialogTitle")?.textContent,
  paragraphs: document.querySelectorAll("#detailDialog .article-reader p").length,
  readerScrolls: document.querySelector("#dialogPanel").scrollHeight > document.querySelector("#dialogPanel").clientHeight,
  copyLinkButton: !!document.querySelector("#detailDialog [data-copy-link]"),
  saveButton: !!document.querySelector("#detailDialog [data-save]")
}))()`);
record("13", "文章阅读弹窗",
  articleModal.open === true && articleModal.title === "为什么我们总在雨天听爵士？" && articleModal.paragraphs === 6 && articleModal.readerScrolls === true && articleModal.copyLinkButton === true,
  articleModal,
  { open: true, title: "为什么我们总在雨天听爵士？", paragraphs: 6, readerScrolls: true, copyLinkButton: true });
await screenshot("07-article-modal");
await pressKey("Escape");
await sleep(400);

await clickSelector('.main-nav [data-route="resources"]');
await sleep(500);
const resources = await evaluate(`(() => ({
  view: document.querySelector(".view:not([hidden])")?.dataset.view,
  count: document.querySelectorAll("#resourceGrid .res-card").length,
  countLabel: document.querySelector("#resourceCount")?.textContent,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
}))()`);
record("14", "资源库",
  resources.view === "resources" && resources.count === 18 && resources.countLabel === "显示 18 / 18 个资源" && resources.overflowX === 0,
  resources,
  { view: "resources", count: 18, countLabel: "显示 18 / 18 个资源", overflowX: 0 });
await screenshot("08-resources");

await clickSelector('.main-nav [data-route="discover"]');
await sleep(450);

/* ---------------------------------------------------------------- */
/* 22 频道与音量记忆                                                 */
/* ---------------------------------------------------------------- */
await clickSelector("#stationTabs .station-tab:nth-child(3)");
await sleep(500);
await evaluate(`(() => {
  const input = document.querySelector("#volume");
  input.value = "0.35";
  input.dispatchEvent(new Event("input", { bubbles: true }));
})()`);
await sleep(350);
const beforeReload = await evaluate(`(() => ({
  engine: window.MusicEngine.getState(),
  storage: JSON.parse(localStorage.getItem("music-hub:settings:v1") || "null"),
  volumeValue: document.querySelector("#volume")?.value
}))()`);
await navigate(base + "?reload=1#/discover");
const afterReload = await evaluate(`(() => ({
  engine: window.MusicEngine.getState(),
  storage: JSON.parse(localStorage.getItem("music-hub:settings:v1") || "null"),
  volumeValue: document.querySelector("#volume")?.value,
  stationName: document.querySelector("#stationName")?.textContent,
  tab: document.querySelector("#stationTabs .station-tab.is-active")?.innerText
}))()`);
record("22", "电台频道与音量记忆",
  beforeReload.engine.stationIndex === 2 && Math.abs(beforeReload.engine.volume - 0.35) < 0.001 && afterReload.engine.stationIndex === 2 && Math.abs(afterReload.engine.volume - 0.35) < 0.001 && afterReload.engine.mode === "idle" && afterReload.engine.playing === false && afterReload.volumeValue === "0.35" && afterReload.stationName === "日落合成器" && (afterReload.tab || "").includes("日落合成器"),
  { beforeReload: { stationIndex: beforeReload.engine.stationIndex, volume: beforeReload.engine.volume, storage: beforeReload.storage }, afterReload: { stationIndex: afterReload.engine.stationIndex, volume: afterReload.engine.volume, mode: afterReload.engine.mode, playing: afterReload.engine.playing, volumeValue: afterReload.volumeValue, stationName: afterReload.stationName, tab: afterReload.tab } },
  { stationIndex: 2, volume: 0.35, mode: "idle", playing: false, volumeValue: "0.35", stationName: "日落合成器" });

/* ---------------------------------------------------------------- */
/* 23 睡眠定时：设置 → 取消 → 设置 → 到点暂停                         */
/* ---------------------------------------------------------------- */
await clickSelector("#heroPlay");
await sleep(700);
const sleepStarted = await evaluate(`window.MusicEngine.getState().radioPlaying`);
await clickSelector("#sleepBtn");
await sleep(250);
const menuOpened = await evaluate(`(() => ({ open: !document.querySelector("#sleepMenu").hidden, options: [...document.querySelectorAll("#sleepMenu [data-sleep-minutes]")].map(el => el.textContent.trim()) }))()`);
await clickSelector('#sleepMenu [data-sleep-minutes="15"]');
await sleep(650);
const timerSet = await evaluate(`(() => ({
  label: document.querySelector("#sleepLabel")?.textContent,
  active: document.querySelector("#sleepBtn")?.classList.contains("is-active"),
  menuHidden: document.querySelector("#sleepMenu")?.hidden,
  settings: JSON.parse(localStorage.getItem("music-hub:settings:v1") || "null"),
  now: Date.now()
}))()`);
await clickSelector("#sleepBtn");
await sleep(250);
await screenshot("13-sleep-menu");
await clickSelector('#sleepMenu [data-sleep-minutes="0"]');
await sleep(450);
const timerCancelled = await evaluate(`(() => ({
  label: document.querySelector("#sleepLabel")?.textContent,
  active: document.querySelector("#sleepBtn")?.classList.contains("is-active"),
  settings: JSON.parse(localStorage.getItem("music-hub:settings:v1") || "null")
}))()`);
await clickSelector("#sleepBtn");
await sleep(200);
await clickSelector('#sleepMenu [data-sleep-minutes="15"]');
await sleep(450);
await evaluate(`(() => { window.__realNow = Date.now; const real = window.__realNow; Date.now = () => real() + 16 * 60 * 1000; })()`);
await sleep(1100);
const timerExpired = await evaluate(`(() => {
  const engineState = window.MusicEngine.getState();
  const settings = JSON.parse(localStorage.getItem("music-hub:settings:v1") || "null");
  const result = {
    engineMode: engineState.mode,
    radioPlaying: engineState.radioPlaying,
    playing: engineState.playing,
    label: document.querySelector("#sleepLabel")?.textContent,
    active: document.querySelector("#sleepBtn")?.classList.contains("is-active"),
    settings
  };
  Date.now = window.__realNow;
  return result;
})()`);
record("23", "睡眠定时（设置 / 取消 / 到点暂停）",
  sleepStarted === true && menuOpened.open === true && menuOpened.options.length === 4 &&
  /^1[45]:\d\d$/.test(timerSet.label || "") && timerSet.active === true && timerSet.menuHidden === true &&
  typeof timerSet.settings?.sleepUntil === "number" && timerSet.settings.sleepUntil > timerSet.now + 14 * 60000 && timerSet.settings.sleepMinutes === 15 &&
  timerCancelled.label === "定时" && timerCancelled.active === false && timerCancelled.settings?.sleepUntil === 0 &&
  timerExpired.radioPlaying === false && timerExpired.playing === false && timerExpired.active === false && timerExpired.settings?.sleepUntil === 0,
  { sleepStarted, menuOpened, timerSet: { label: timerSet.label, active: timerSet.active, menuHidden: timerSet.menuHidden, sleepUntil: timerSet.settings?.sleepUntil, sleepMinutes: timerSet.settings?.sleepMinutes }, timerCancelled: { label: timerCancelled.label, active: timerCancelled.active, sleepUntil: timerCancelled.settings?.sleepUntil }, timerExpired },
  { set: { label: "15:00", active: true, menuHidden: true, sleepMinutes: 15 }, cancel: { label: "定时", active: false, sleepUntil: 0 }, expired: { radioPlaying: false, active: false, sleepUntil: 0 } });

/* ---------------------------------------------------------------- */
/* 15–18 移动端                                                      */
/* ---------------------------------------------------------------- */
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await navigate(base + "?mobile=1#/discover");
const mobile = await evaluate(`(() => ({
  title: document.title,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  heroFontSize: getComputedStyle(document.querySelector(".hero-title")).fontSize,
  tabsOverflow: [...document.querySelectorAll("#stationTabs .station-tab")].every(el => el.scrollWidth <= el.clientWidth + 1),
  menuDisplay: getComputedStyle(document.querySelector("#menuBtn")).display,
  navDisplay: getComputedStyle(document.querySelector(".main-nav")).display,
  dockWidth: document.querySelector("#playerDock").getBoundingClientRect().width,
  sleepFits: [...document.querySelectorAll("#playerDock .dock-controls > *")].every(el => el.getBoundingClientRect().right <= document.querySelector("#playerDock").getBoundingClientRect().right + 1)
}))()`);
record("15", "移动端首屏",
  mobile.overflowX === 0 && mobile.tabsOverflow === true && mobile.menuDisplay !== "none" && mobile.navDisplay === "none" && mobile.dockWidth <= 370.5 && mobile.sleepFits === true,
  mobile,
  { overflowX: 0, tabsOverflow: true, menuVisible: true, navHidden: true, dockWidthMax: 370, sleepFits: true });
await screenshot("09-discover-mobile");

await clickSelector("#menuBtn");
await sleep(350);
const mobileMenu = await evaluate(`(() => ({
  open: !document.querySelector("#mobileMenu").hidden,
  links: document.querySelectorAll("#mobileMenu [data-route]").length,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
}))()`);
record("16", "移动端抽屉菜单",
  mobileMenu.open === true && mobileMenu.links === 5 && mobileMenu.overflowX === 0,
  mobileMenu,
  { open: true, links: 5, overflowX: 0 });
await screenshot("10-mobile-menu");
await clickSelector("#menuBtn");
await sleep(250);

await navigate(base + "#/lab");
await sleep(500);
const mobileLab = await evaluate(`(() => ({
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  cell: document.querySelector("#seqGrid .seq-cell").getBoundingClientRect().toJSON(),
  panel: document.querySelector(".lab-panel").getBoundingClientRect().toJSON()
}))()`);
record("17", "移动端节拍工坊",
  mobileLab.overflowX === 0 && mobileLab.cell.width > 24 && mobileLab.cell.width < 30 && mobileLab.panel.width <= 350.5,
  { overflowX: mobileLab.overflowX, cellWidth: Number(mobileLab.cell.width.toFixed(3)), panelWidth: Number(mobileLab.panel.width.toFixed(3)) },
  { overflowX: 0, cellWidth: "≈26.6", panelWidthMax: 350 });
await screenshot("11-lab-mobile");

await navigate(base + "#/saved");
await sleep(450);
const mobileSaved = await evaluate(`(() => ({
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  cards: document.querySelectorAll("#savedContent .pl-card").length,
  empty: !!document.querySelector("#savedContent .empty-state")
}))()`);
record("18", "移动端收藏页",
  mobileSaved.overflowX === 0 && mobileSaved.cards === 1 && mobileSaved.empty === false,
  mobileSaved,
  { overflowX: 0, cards: 1, empty: false });
await screenshot("12-saved-mobile");

const userAgent = await evaluate(`navigator.userAgent`);
const pageVersion = await evaluate(`(() => {
  const text = document.querySelector(".footer-bottom span:last-child")?.textContent || "";
  const match = text.match(/v[0-9.]+/);
  return match ? match[0] : null;
})()`);

checks.sort((a, b) => Number(a.id) - Number(b.id));
const passed = checks.filter((item) => item.status === "PASS").length;
const ok = passed === SCENARIO_COUNT && checks.length === SCENARIO_COUNT && errors.length === 0 && failed.length === 0;
console.log("CHECKS_JSON", JSON.stringify(checks));
console.log("HTTP_FAILURES", JSON.stringify(failed));
console.log("JS_ERRORS", JSON.stringify(errors));
console.log("ACCEPTANCE_RESULT", JSON.stringify({
  ok,
  scenarios: checks.length,
  passed,
  failed: checks.length - passed,
  jsErrors: errors.length,
  httpFailures: failed.length,
  url: base,
  at: new Date().toISOString(),
  userAgent,
  pageVersion,
  viewports: ["1440x1000", "390x844@2x"],
}));
if (!ok) process.exitCode = 1;
ws.close();
