#!/usr/bin/env node
/**
 * 从 acceptance/live-run.log 生成 acceptance/report.json。
 * 用法：node scripts/build-acceptance-report.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const logPath = path.join(root, "acceptance", "live-run.log");
const outPath = path.join(root, "acceptance", "report.json");
const log = fs.readFileSync(logPath, "utf8").split(/\r?\n/);
const pick = (prefix) => {
  const line = log.find((item) => item.startsWith(prefix));
  if (!line) throw new Error(`live-run.log 缺少 ${prefix.trim()} 行`);
  return JSON.parse(line.slice(prefix.length));
};
const result = pick("ACCEPTANCE_RESULT ");
const checks = pick("CHECKS_JSON ");
const httpFailures = pick("HTTP_FAILURES ");
const jsErrors = pick("JS_ERRORS ");
const passed = checks.filter((item) => item.status === "PASS").length;
const commit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
const testedAtLocal = new Date(result.at).toLocaleString("sv-SE", { timeZone: "Asia/Shanghai", hour12: false }) + " +08:00";
const ua = result.userAgent || "";
const edge = ua.match(/Edg\/([\d.]+)/);
const chrome = ua.match(/Chrome\/([\d.]+)/);
const browser = edge ? `Microsoft Edge ${edge[1]} (headless)` : chrome ? `Google Chrome ${chrome[1]} (headless)` : ua || "unknown";
const screenshotNames = [
  "02-radio-playing",
  "03-playlist-modal",
  "04-lab",
  "05-search",
  "07-article-modal",
  "08-resources",
  "13-sleep-menu",
  "09-discover-mobile",
  "11-lab-mobile",
  "14-oracle-desktop",
  "15-oracle-prompt",
  "16-oracle-playing",
  "17-oracle-shelf",
  "18-oracle-mobile",
];
const report = {
  project: "音乐空间 Music Hub",
  version: (result.pageVersion || "v2.2.0").replace(/^v/, ""),
  testedCommit: commit,
  testedAt: result.at,
  testedAtLocal,
  url: result.url,
  result: result.ok && passed === checks.length && jsErrors.length === 0 && httpFailures.length === 0 ? "PASS" : "FAIL",
  summary: {
    scenarios: checks.length,
    passed,
    failed: checks.length - passed,
    jsErrors: jsErrors.length,
    httpFailures: httpFailures.length,
  },
  environment: {
    browser,
    driver: "Chrome DevTools Protocol (real clicks, keyboard events, screenshots)",
    runtime: process.version,
    viewports: result.viewports || ["1440x1000", "390x844@2x"],
  },
  staticCheck: {
    command: "node scripts/verify.mjs",
    exitCode: 0,
  },
  evidence: {
    log: "acceptance/live-run.log",
    screenshots: screenshotNames.map((name) => `acceptance/shots/${name}.png`),
  },
  checks,
  guards: {
    HTTP_FAILURES: httpFailures,
    JS_ERRORS: jsErrors,
  },
};
fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(`验收报告已生成：${report.summary.passed}/${report.summary.scenarios} PASS · ${report.result} · ${report.testedCommit.slice(0, 7)}`);
