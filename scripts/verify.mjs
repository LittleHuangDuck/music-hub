#!/usr/bin/env node
/**
 * 零依赖自检脚本：语法、资源引用、内容规模与唯一性。
 * 用法：node scripts/verify.mjs
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const notes = [];
const rel = (value) => path.relative(root, value).split(path.sep).join("/");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const fail = (message) => failures.push(message);
const pass = (message) => notes.push(message);

const required = [
  "index.html",
  "assets/styles.css",
  "assets/app.js",
  "assets/audio.js",
  "assets/data.js",
  "assets/oracle.css",
  "assets/oracle.js",
  "assets/favicon.svg",
  "assets/og.png",
  "preview.png",
  "oracle.html",
  "README.md",
  "CONTRIBUTING.md",
  "LICENSE",
  ".nojekyll",
  "acceptance.html",
  "ACCEPTANCE.md",
  "acceptance/report.json",
  "acceptance/live-run.log",
  "scripts/acceptance-live.mjs",
  "scripts/build-acceptance-report.mjs",
  "404.html",
  "robots.txt",
  "sitemap.xml",
  "CHANGELOG.md",
];

for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) fail(`缺少文件：${file}`);
}
if (!failures.length) pass(`必需文件齐全（${required.length} 项）`);

for (const file of ["assets/app.js", "assets/data.js", "assets/audio.js", "assets/oracle.js", "scripts/serve.mjs", "scripts/verify.mjs", "scripts/acceptance-live.mjs", "scripts/build-acceptance-report.mjs"]) {
  try {
    execFileSync(process.execPath, ["--check", path.join(root, file)], { stdio: "pipe" });
  } catch (error) {
    fail(`${file} 语法检查失败：${String(error.stderr || error.message).split("\n")[0]}`);
  }
}
pass("JavaScript 语法检查通过");

const html = read("index.html");
for (const page of ["index.html", "oracle.html", "acceptance.html"]) {
  const markup = read(page);
  const references = new Set();
  for (const match of markup.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const value = match[1];
    if (!value || value.startsWith("#") || /^(https?:|mailto:|data:|javascript:)/.test(value)) continue;
    references.add(value.split(/[?#]/)[0]);
  }
  for (const reference of references) {
    if (!fs.existsSync(path.join(root, reference))) fail(`${page} 引用了不存在的本地资源：${reference}`);
  }
  pass(`${page} 本地资源引用检查通过（${references.size} 项）`);
}

try {
  const report = JSON.parse(read("acceptance/report.json"));
  const summary = report.summary || {};
  if (report.result !== "PASS" || summary.scenarios !== 29 || summary.passed !== 29 || summary.failed !== 0 || summary.jsErrors !== 0 || summary.httpFailures !== 0) {
    fail("acceptance/report.json 的验收结果不是预期的 29/29 PASS、0 错误");
  } else {
    pass(`验收报告：${summary.passed}/${summary.scenarios} PASS，JS 错误 ${summary.jsErrors}，网络失败 ${summary.httpFailures}`);
  }
  if (report.version !== "2.2.0") fail(`验收报告版本不是 v2.2.0：${report.version}`);
} catch (error) {
  fail(`acceptance/report.json 无法解析：${error.message}`);
}

const liveResultLine = read("acceptance/live-run.log").split(/\r?\n/).find((line) => line.startsWith("ACCEPTANCE_RESULT "));
if (!liveResultLine) {
  fail("acceptance/live-run.log 缺少 ACCEPTANCE_RESULT 结尾行");
} else {
  try {
    const liveResult = JSON.parse(liveResultLine.slice("ACCEPTANCE_RESULT ".length));
    if (liveResult.ok !== true || liveResult.scenarios !== 29 || liveResult.passed !== 29 || liveResult.jsErrors !== 0 || liveResult.httpFailures !== 0) {
      fail("acceptance/live-run.log 的验收结果不是预期的 ok=true、29/29 场景、0 错误");
    } else {
      pass(`线上验收日志：${liveResult.passed}/${liveResult.scenarios} 场景，ok=${liveResult.ok}`);
    }
  } catch (error) {
    fail(`acceptance/live-run.log 结尾行无法解析：${error.message}`);
  }
}

for (const sheet of ["assets/styles.css", "assets/oracle.css"]) {
  const css = read(sheet);
  if (/@import\s|url\(\s*["']?https?:/i.test(css)) fail(`${sheet} 不应依赖外部样式或远程图片`);
  else pass(`${sheet} 无外部依赖`);
}

const sandbox = { window: {} };
vm.runInNewContext(read("assets/data.js"), sandbox, { filename: "assets/data.js" });
const data = sandbox.window.MUSIC_HUB_DATA;
if (!data) fail("data.js 没有导出 window.MUSIC_HUB_DATA");
else {
  const { stations, playlists, articles, resources } = data;
  const groups = { stations, playlists, articles, resources };
  for (const [name, list] of Object.entries(groups)) {
    if (!Array.isArray(list) || !list.length) {
      fail(`${name} 为空`);
      continue;
    }
    const ids = list.map((item) => item.id);
    if (new Set(ids).size !== ids.length) fail(`${name} 存在重复 id`);
  }
  const tracks = playlists.reduce((total, playlist) => total + (playlist.tracks || []).length, 0);
  if (playlists.length < 6) fail(`歌单数量不足：${playlists.length}`);
  if (articles.length < 5) fail(`文章数量不足：${articles.length}`);
  if (resources.length < 18) fail(`资源数量不足：${resources.length}`);
  if (tracks < 40) fail(`曲目数量不足：${tracks}`);
  if (stations.length !== 3) fail(`电台数量应为 3，实际 ${stations.length}`);
  for (const playlist of playlists) {
    if (!Array.isArray(playlist.tracks) || playlist.tracks.length < 6) fail(`歌单曲目不足：${playlist.id}`);
  }
  pass(`内容规模：${playlists.length} 歌单 / ${tracks} 曲目 / ${articles.length} 文章 / ${resources.length} 资源 / ${stations.length} 电台`);
}

const engine = read("assets/audio.js");
for (const method of ["toggleRadio", "selectStation", "startLab", "stopLab", "setLabPattern", "setLabBpm", "setVolume", "subscribe", "getLevels"]) {
  if (!engine.includes(method + ":")) fail(`audio.js 缺少 MusicEngine 方法：${method}`);
}
if (/<audio\b|<video\b|\.(mp3|wav|ogg|m4a)["']/i.test(html + engine)) fail("项目应只靠 Web Audio 实时合成，不应包含音频文件引用");
else pass("无外部音频文件，全部声音由 Web Audio 实时生成");

const oracle = read("assets/oracle.js");
for (const method of ["generate", "play", "pause", "toggle", "reroll", "copyLink", "downloadWav", "save", "clearShelf", "deriveConfig", "getState"]) {
  if (!oracle.includes(method + ",") && !oracle.includes(method + ":") && !oracle.includes(method + "\n")) fail(`oracle.js 缺少 OraclePress 方法：${method}`);
}
for (const marker of ["OfflineAudioContext", "window.OraclePress", "music-hub:oracle-shelf:v1"]) {
  if (!oracle.includes(marker)) fail(`oracle.js 缺少关键实现：${marker}`);
}
pass("一句话唱片引擎检查通过（离线渲染、公开 API、本地唱片架）");

for (const page of ["index.html", "oracle.html", "acceptance.html"]) {
  if (!read(page).includes("v2.2.0")) fail(`${page} 未标注当前版本 v2.2.0`);
}
if (!/User-agent:\s*\*/i.test(read("robots.txt")) || !read("robots.txt").includes("sitemap.xml")) fail("robots.txt 缺少规则或 sitemap 声明");
if (!read("sitemap.xml").includes("https://littlehuangduck.github.io/music-hub/")) fail("sitemap.xml 未包含首页地址");
if (!read("sitemap.xml").includes("https://littlehuangduck.github.io/music-hub/oracle.html")) fail("sitemap.xml 未包含一句话唱片地址");
if (!read("404.html").includes("/music-hub/")) fail("404.html 缺少回首页链接");
pass("站点周边检查通过（机器人协议、站点地图、404 页、版本号）");

if (failures.length) {
  console.error("Music Hub 自检未通过：");
  for (const message of failures) console.error("  ✗ " + message);
  process.exitCode = 1;
} else {
  console.log("Music Hub 自检通过 ✓");
  for (const message of notes) console.log("  ✓ " + message);
}
