# 验收报告 · 音乐空间 Music Hub

**结论：29 / 29 项浏览器功能场景通过 · 0 个 JavaScript 错误 · 0 个失败的网络请求。**

| 项目 | 内容 |
| --- | --- |
| 被测线上地址 | <https://littlehuangduck.github.io/music-hub/> |
| 公开验收页 | <https://littlehuangduck.github.io/music-hub/acceptance.html> |
| 版本 | v2.2.0（GitHub Pages，main 分支根目录，HTTPS） |
| 被测提交 | `60e680e`（v2.2.0 一句话唱片功能提交） |
| 验收时间 | 2026-12-15 22:08（Asia/Shanghai） |
| 浏览器 | Microsoft Edge 159.0.0.0 headless，通过 CDP 执行真实点击与键盘事件 |
| 视口 | 桌面 1440×1000；移动 390×844（DPR 2） |
| 运行时 | Node.js v24.16.0 |

## 逐项结果

| # | 验收项 | 实测结果 | 判定 |
| --- | --- | --- | --- |
| 01 | 首屏内容与规模 | `[data-stat]` = 06 / 49 / 05 / 18；6 张歌单卡、3 个电台 tab、3 张发现页文章卡、4 个精选资源卡；横向溢出 0 | PASS |
| 02 | 电台启动 | 点击后 `mode=radio`、`playing=true`，黑胶 `.is-playing`，状态「正在生成 · 76 BPM」 | PASS |
| 03 | 切换频道 | 点击第 2 个 tab 后 `stationIndex=1`，频道与底栏显示「深海低频」 | PASS |
| 04 | 歌单详情 | 弹窗打开、8 首曲目、收藏按钮带 `aria-label`，地址 `#/playlist/rain-jazz` | PASS |
| 05 | 收藏持久化 | `aria-pressed=true`、导航角标 1、`localStorage["music-hub:saved:v2"]` 已写入 | PASS |
| 06 | 关闭弹窗 | 弹窗关闭、地址回到 `#/discover`、页面滚动锁解除 | PASS |
| 07 | 我的收藏页 | 标题「歌单 1」，1 张歌单卡，无空状态 | PASS |
| 08 | 工坊初始化 | 32 个格子（4 轨 × 8 步）、3 个预设、默认 90 BPM | PASS |
| 09 | 工坊播放 | Lo-fi 82 BPM：`mode=lab`、`labPlaying=true`、4 轨、4 个当前步进高亮、按钮「停止播放」 | PASS |
| 10 | 全站搜索 | 输入 `city` 返回 4 条：歌单 1 / 文章 2 / 资源 1 | PASS |
| 11 | 搜索关闭 | 真实 `Escape` 按键后搜索框关闭、滚动锁解除 | PASS |
| 12 | 专栏列表 | 5 张文章卡、4 个筛选项「全部 / 乐评 / 札记 / 指南」、横向溢出 0 | PASS |
| 13 | 文章弹窗 | 弹窗打开、标题正确、正文 6 段、阅读区可滚动、含复制链接按钮 | PASS |
| 14 | 资源库 | 18 张资源卡，计数「显示 18 / 18 个资源」，横向溢出 0 | PASS |
| 15 | 移动端首屏 | 390×844：横向溢出 0，Hero 49.14px，3 个频道 tab 不溢出，底栏宽 370px，定时按钮不溢出 | PASS |
| 16 | 移动端菜单 | 点击展开、6 个导航链接（含「一句话唱片」）、横向溢出 0 | PASS |
| 17 | 移动端工坊 | 格子 26.625px、面板宽 350px、横向溢出 0 | PASS |
| 18 | 移动端收藏页 | 收藏保留，1 张歌单卡、无空状态、横向溢出 0 | PASS |
| 19 | 复制歌单文本 | 剪贴板收到 467 字符纯文本：标题、8 首曲目、来源与线上链接齐全 | PASS |
| 20 | 复制歌单与文章深链 | 歌单 `/#/playlist/rain-jazz`、文章 `/#/article/city-pop-dusk` 均带线上域名 | PASS |
| 21 | 搜索键盘导航 | `city` 结果初始高亮第 1 条；`↓` 到第 2 条文章并保持输入框焦点；`Enter` 打开文章、hash 为 `#/article/city-pop-dusk` | PASS |
| 22 | 频道与音量记忆 | 切第 3 台、音量 0.35；刷新后 `stationIndex=2`、`volume=0.35`、界面显示「日落合成器」，引擎保持 `idle` 不自动出声 | PASS |
| 23 | 睡眠定时 | 15 / 30 / 60 / 关闭 4 个选项；设 15 分钟后显示 `15:00` 并激活，取消恢复「定时」；快进 16 分钟后电台自动暂停、`playing=false`、本地定时记录清空 | PASS |
| 24 | 一句话唱片：入口与默认压片 | 默认文案「雨后的蓝色清晨」自动压片：8 位种子、5 个标签、5 个按钮可用、SVG 封面已渲染、横向溢出 0，生成的 WAV 大于 3 MB | PASS |
| 25 | 一句话唱片：同句同曲 | 同文案同版本号重新生成：种子、BPM、调式、编号与峰值一致，RMS 差小于 `1e-6` | PASS |
| 26 | 一句话唱片：换版与改句 | 「换一版」版本号 +1；改成「凌晨三点的便利店」得到新种子、新封面、5 个标签，下载文件名带 `-v01.wav` | PASS |
| 27 | 一句话唱片：播放与暂停 | 播放后 `playing=true`、`audioState=running`、压片台 `ON AIR`、黑胶旋转；暂停后 `playing=false`、状态 `PAUSED` | PASS |
| 28 | 一句话唱片：分享、下载与唱片架 | 分享链接写入剪贴板；WAV 约 3.6 MB；唱片架写入 localStorage，刷新保留并可重新载入同一版 | PASS |
| 29 | 一句话唱片：移动端与深链 | 390×844 深链 `?p=海边公路的日落&v=2` 恢复文案与版本号；压片台宽 350px、标签不溢出、5 个按钮均在视口内、横向溢出 0 | PASS |

零错误守卫：`HTTP_FAILURES []`（无状态码 ≥ 400 的请求）· `JS_ERRORS []`（无异常、无 console.error、无 Log error）。

## 可视化验收

公开验收页包含逐项结果、指标总览与 14 张精选线上实拍截图（测试共生成 18 张）：

**<https://littlehuangduck.github.io/music-hub/acceptance.html>**

| 桌面端 | 移动端 |
| --- | --- |
| ![电台播放](acceptance/shots/02-radio-playing.png) | ![移动端首屏](acceptance/shots/09-discover-mobile.png) |
| ![歌单详情](acceptance/shots/03-playlist-modal.png) | ![移动端工坊](acceptance/shots/11-lab-mobile.png) |
| ![节拍工坊](acceptance/shots/04-lab.png) | |
| ![全站搜索](acceptance/shots/05-search.png) | |
| ![睡眠定时](acceptance/shots/13-sleep-menu.png) | |
| ![文章阅读](acceptance/shots/07-article-modal.png) | |
| ![资源库](acceptance/shots/08-resources.png) | |
| ![一句话唱片](acceptance/shots/14-oracle-desktop.png) | ![一句话唱片移动端](acceptance/shots/18-oracle-mobile.png) |
| ![一句话唱片换句](acceptance/shots/15-oracle-prompt.png) | |
| ![一句话唱片播放中](acceptance/shots/16-oracle-playing.png) | |
| ![本地唱片架](acceptance/shots/17-oracle-shelf.png) | |

## 原始证据

- 机器可读结果：[acceptance/report.json](acceptance/report.json)
- 最近一次浏览器运行日志：[acceptance/live-run.log](acceptance/live-run.log)
- 截图目录：[acceptance/shots/](acceptance/shots/)
- 静态自检：`node scripts/verify.mjs`（文件齐全、JS 语法、本地引用、内容规模与 ID 唯一性、验收报告一致性、无外部音频依赖）
- 浏览器验收脚本：[scripts/acceptance-live.mjs](scripts/acceptance-live.mjs)
- 报告生成脚本：[scripts/build-acceptance-report.mjs](scripts/build-acceptance-report.mjs)

## 自己复现

```bash
git clone https://github.com/LittleHuangDuck/music-hub.git
cd music-hub
node scripts/verify.mjs
```

浏览器验收（需 Node.js 22+ 与 Edge/Chrome）：

```bash
# 终端 A：启动带远程调试端口的无头浏览器
msedge --headless=new --remote-debugging-port=9223 --disable-gpu --mute-audio about:blank

# 终端 B：对线上页面执行验收并生成报告
node scripts/acceptance-live.mjs > acceptance/live-run.log
node scripts/build-acceptance-report.mjs
node scripts/verify.mjs
```

可选环境变量：`MUSIC_HUB_URL`（默认线上地址）、`MUSIC_HUB_CDP`（默认 `http://127.0.0.1:9223`）、`MUSIC_HUB_SHOTS`（截图目录）。
