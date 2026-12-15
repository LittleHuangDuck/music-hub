/**
 * 线上浏览器验收：真实点击、键盘事件、DOM / localStorage / Web Audio 状态检查。
 * 依赖 Node.js 22+（内置 WebSocket）与一个开启远程调试端口的 Edge/Chrome。
 *
 * 用法：
 *   msedge --headless=new --remote-debugging-port=9223 --disable-gpu --mute-audio about:blank
 *   node scripts/acceptance-live.mjs
 *
 * 可选环境变量：
 *   MUSIC_HUB_URL   被测地址，默认线上页面
 *   MUSIC_HUB_CDP   CDP 地址，默认 http://127.0.0.1:9223
 *   MUSIC_HUB_SHOTS 截图输出目录，默认系统临时目录下 music-hub-shots
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const base = process.env.MUSIC_HUB_URL || "https://littlehuangduck.github.io/music-hub/";
const cdpBase = process.env.MUSIC_HUB_CDP || "http://127.0.0.1:9223";
const outDir = process.env.MUSIC_HUB_SHOTS || path.join(os.tmpdir(), "music-hub-shots");
fs.mkdirSync(outDir, { recursive: true });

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
const errors = [];
const failed = [];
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

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");
await send("Network.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });

await navigate(base);
await evaluate(`localStorage.clear()`);
await navigate(base);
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
  hasLabPanel: !!document.querySelector("#labPanel"),
  heroFont: getComputedStyle(document.querySelector(".hero-title")).fontFamily
}))()`);
console.log("INITIAL", JSON.stringify(initial));
await screenshot("01-discover-desktop");

await evaluate(`document.querySelector("#heroPlay").click()`);
await sleep(900);
console.log("AFTER_PLAY", JSON.stringify(await evaluate(`(() => ({
  engine: window.MusicEngine.getState(),
  vinyl: document.querySelector("#heroVinyl").className,
  label: document.querySelector("#heroPlayLabel")?.textContent,
  dockName: document.querySelector("#dockName")?.textContent,
  dockLive: document.querySelector("#dockLive")?.className,
  dockStatus: document.querySelector("#dockStatus")?.textContent
}))()`)));

await evaluate(`document.querySelectorAll("#stationTabs .station-tab")[1].click()`);
await sleep(700);
console.log("STATION_2", JSON.stringify(await evaluate(`(() => ({
  engine: window.MusicEngine.getState(),
  tab: document.querySelector("#stationTabs .station-tab.is-active")?.innerText,
  name: document.querySelector("#stationName")?.textContent,
  live: document.querySelector("#dockName")?.textContent
}))()`)));
await screenshot("02-radio-playing");

await evaluate(`document.querySelector("#playlistGrid .pl-card .card-hit").click()`);
await sleep(500);
console.log("MODAL", JSON.stringify(await evaluate(`(() => ({
  open: document.querySelector("#detailDialog").open,
  title: document.querySelector("#dialogTitle")?.textContent,
  tracks: document.querySelectorAll("#detailDialog .track").length,
  saveButtons: document.querySelectorAll("#detailDialog [data-save]").length,
  saveLabel: document.querySelector("#detailDialog [data-save]")?.getAttribute("aria-label"),
  hash: location.hash
}))()`)));
await screenshot("03-playlist-modal");

await evaluate(`document.querySelector("#detailDialog [data-save]").click()`);
await sleep(400);
console.log("AFTER_SAVE_MODAL", JSON.stringify(await evaluate(`(() => ({
  modalPressed: document.querySelector("#detailDialog [data-save]")?.getAttribute("aria-pressed"),
  savedCount: document.querySelector("#savedCount")?.textContent,
  storage: localStorage.getItem("music-hub:saved:v2")
}))()`)));

await evaluate(`document.querySelector("#detailDialog .dialog-close").click()`);
await sleep(400);
console.log("AFTER_CLOSE", JSON.stringify(await evaluate(`(() => ({ open: document.querySelector("#detailDialog").open, hash: location.hash, locked: document.documentElement.classList.contains("is-locked") }))()`)));

await evaluate(`document.querySelector('.main-nav [data-route="saved"]').click()`);
await sleep(500);
console.log("SAVED_VIEW", JSON.stringify(await evaluate(`(() => ({
  view: document.querySelector(".view:not([hidden])")?.dataset.view,
  heading: document.querySelector("#savedContent h2")?.textContent,
  cards: document.querySelectorAll("#savedContent .pl-card").length,
  empty: !!document.querySelector("#savedContent .empty-state")
}))()`)));

await evaluate(`document.querySelector('.main-nav [data-route="lab"]').click()`);
await sleep(500);
console.log("LAB_INIT", JSON.stringify(await evaluate(`(() => ({
  view: document.querySelector(".view:not([hidden])")?.dataset.view,
  cells: document.querySelectorAll("#seqGrid .seq-cell").length,
  presets: document.querySelectorAll(".lab-presets [data-lab-preset]").length,
  pattern: window.MusicEngine.getState().labPattern,
  bpm: window.MusicEngine.getState().labBpm
}))()`)));
await evaluate(`document.querySelector('[data-lab-preset="lofi"]').click()`);
await evaluate(`document.querySelectorAll("#seqGrid .seq-cell")[3].click()`);
await evaluate(`document.querySelector("#labToggle").click()`);
await sleep(800);
console.log("LAB_PLAY", JSON.stringify(await evaluate(`(() => ({
  engine: window.MusicEngine.getState(),
  gridClass: document.querySelector("#seqGrid").className,
  current: document.querySelectorAll("#seqGrid .seq-cell.is-current").length,
  bpmText: document.querySelector("#labBpmValue")?.textContent,
  label: document.querySelector("#labToggle")?.innerText,
  activePreset: document.querySelector(".lab-presets .is-active")?.textContent,
  tracks: document.querySelectorAll("#seqGrid .seq-row").length,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
}))()`)));
await screenshot("04-lab");

await evaluate(`document.querySelector("#searchBtn").click()`);
await sleep(350);
await evaluate(`(() => { const input = document.querySelector("#searchInput"); input.value = "city"; input.dispatchEvent(new Event("input", { bubbles: true })); })()`);
await sleep(350);
console.log("SEARCH", JSON.stringify(await evaluate(`(() => ({
  open: document.querySelector("#searchDialog").open,
  results: document.querySelectorAll("#searchResults .search-result").length,
  groups: [...document.querySelectorAll("#searchResults .search-group-title")].map(el => el.textContent)
}))()`)));
await screenshot("05-search");
await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
await sleep(450);
console.log("SEARCH_CLOSED", JSON.stringify(await evaluate(`(() => ({ open: document.querySelector("#searchDialog").open, locked: document.documentElement.classList.contains("is-locked") }))()`)));

await evaluate(`document.querySelector('.main-nav [data-route="articles"]').click()`);
await sleep(500);
console.log("ARTICLES", JSON.stringify(await evaluate(`(() => ({
  view: document.querySelector(".view:not([hidden])")?.dataset.view,
  count: document.querySelectorAll("#articleGrid .article-card").length,
  filters: [...document.querySelectorAll("#articleFilters .chip")].map(el => el.textContent),
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
}))()`)));
await screenshot("06-articles");

await evaluate(`document.querySelector("#articleGrid .article-card .card-hit").click()`);
await sleep(500);
console.log("ARTICLE_MODAL", JSON.stringify(await evaluate(`(() => ({
  open: document.querySelector("#detailDialog").open,
  title: document.querySelector("#dialogTitle")?.textContent,
  paragraphs: document.querySelectorAll("#detailDialog .article-reader p").length,
  readerScrolls: document.querySelector("#dialogPanel").scrollHeight > document.querySelector("#dialogPanel").clientHeight
}))()`)));
await screenshot("07-article-modal");
await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
await sleep(400);

await evaluate(`document.querySelector('.main-nav [data-route="resources"]').click()`);
await sleep(500);
console.log("RESOURCES", JSON.stringify(await evaluate(`(() => ({
  view: document.querySelector(".view:not([hidden])")?.dataset.view,
  count: document.querySelectorAll("#resourceGrid .res-card").length,
  countLabel: document.querySelector("#resourceCount")?.textContent,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
}))()`)));
await screenshot("08-resources");

await evaluate(`document.querySelector('.main-nav [data-route="discover"]').click()`);
await sleep(400);

await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await navigate(base + "?mobile=1#/discover");
console.log("MOBILE", JSON.stringify(await evaluate(`(() => ({
  title: document.title,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  heroFontSize: getComputedStyle(document.querySelector(".hero-title")).fontSize,
  heroLines: document.querySelector(".hero-title").getClientRects().length,
  tabsOverflow: [...document.querySelectorAll("#stationTabs .station-tab")].every(el => el.scrollWidth <= el.clientWidth + 1),
  menuDisplay: getComputedStyle(document.querySelector("#menuBtn")).display,
  navDisplay: getComputedStyle(document.querySelector(".main-nav")).display,
  dockWidth: document.querySelector("#playerDock").getBoundingClientRect().width
}))()`)));
await screenshot("09-discover-mobile");

await evaluate(`document.querySelector("#menuBtn").click()`);
await sleep(350);
console.log("MOBILE_MENU", JSON.stringify(await evaluate(`(() => ({
  open: !document.querySelector("#mobileMenu").hidden,
  links: document.querySelectorAll("#mobileMenu [data-route]").length,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
}))()`)));
await screenshot("10-mobile-menu");
await evaluate(`document.querySelector("#menuBtn").click()`);

await navigate(base + "#/lab");
await sleep(500);
console.log("MOBILE_LAB", JSON.stringify(await evaluate(`(() => ({
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  cell: document.querySelector("#seqGrid .seq-cell").getBoundingClientRect().toJSON(),
  panel: document.querySelector(".lab-panel").getBoundingClientRect().toJSON()
}))()`)));
await screenshot("11-lab-mobile");

await navigate(base + "#/saved");
console.log("MOBILE_SAVED", JSON.stringify(await evaluate(`(() => ({
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  cards: document.querySelectorAll("#savedContent .pl-card").length,
  empty: !!document.querySelector("#savedContent .empty-state")
}))()`)));
await screenshot("12-saved-mobile");

console.log("HTTP_FAILURES", JSON.stringify(failed));
console.log("JS_ERRORS", JSON.stringify(errors));
const ok = errors.length === 0 && failed.length === 0;
console.log("ACCEPTANCE_RESULT", JSON.stringify({ ok, scenarios: 18, jsErrors: errors.length, httpFailures: failed.length, url: base, at: new Date().toISOString() }));
if (!ok) process.exitCode = 1;
ws.close();
