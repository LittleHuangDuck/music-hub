# 音乐空间 · Music Hub

> 把耳朵，借给下一首歌。

一个不追热点的音乐社区：6 张编辑歌单、49 首私藏曲目、5 篇长读、18 个精选资源，还有一间在浏览器里实时生成声音的合成器电台、八步节拍工坊、一枚可以伴你入睡的定时器，以及把一句话压成一张唱片的「一句话唱片」。

**[在线体验 →](https://littlehuangduck.github.io/music-hub/)** · **[一句话唱片 →](https://littlehuangduck.github.io/music-hub/oracle.html)** · **[验收报告（29/29 通过）](https://littlehuangduck.github.io/music-hub/acceptance.html)** · **[更新日志](CHANGELOG.md)** · **[提交建议](https://github.com/LittleHuangDuck/music-hub/issues)** · **[贡献指南](CONTRIBUTING.md)**

![音乐空间首页预览](preview.png)

## 为什么是「音乐空间」

- **真歌单，不是随机列表**：6 张歌单围绕雨天爵士、City Pop、专注、公路、东方采样与深夜代码展开，每首歌都配了一句选曲理由。
- **打开就有声音**：3 个电台频道（雨夜爵士 / 深海低频 / 日落合成器）与 8 步节拍工坊全部用 Web Audio API 实时合成，不加载任何音频文件，也没有版权曲库依赖。
- **可以读、可以搜、可以收藏**：5 篇原创长读、18 个实用资源，支持全站搜索（按 `/`，`↑` / `↓` 选择、`Enter` 打开）、歌单/文章详情、一键复制歌单与深链，以及本地收藏夹（`localStorage`）。
- **记得你的选择**：电台频道、音量与尚未到期的睡眠定时都会保存在本地；刷新页面后恢复设置，但不会自动出声。
- **睡眠定时**：电台条上可设置 15 / 30 / 60 分钟后自动暂停；到时若正在播放节拍工坊，则结束节拍播放。
- **一句话唱片**：输入一句话，根据文字哈希确定性地生成 BPM、调式、和弦、节奏型、封面与四轨实时合成音乐；可播放、换版、复制分享链接、下载 16-bit WAV，并保存到本地唱片架。离线渲染 8 小节（约 24 秒），不需要任何音频文件。
- **零构建、零外部请求、零追踪**：纯 HTML / CSS / JavaScript，部署到 GitHub Pages 即可运行；没有框架、没有打包步骤、没有第三方分析脚本。
- **从零重写**：本站为 v2.0.0 全新重写，v2.1.0 打磨了键盘操作、深链分享、设置记忆与睡眠定时，v2.2.0 带来「一句话唱片」。

## 功能地图

| 页面 | 你可以做什么 |
| --- | --- |
| **发现** | 打开电台、切换 3 个频道、看实时频谱、浏览编辑歌单、精选专栏与资源 |
| **专栏** | 按「乐评 / 札记 / 指南」筛选 5 篇长读，打开沉浸式阅读弹窗 |
| **资源** | 按类型筛选或搜索 18 个网站与工具：乐理 / 工具 / 采样 / 灵感 / 资料库 |
| **工坊** | 在 4 轨 × 8 步音序器里点格子、换预设（Boom Bap / House / Lo-fi）、调 BPM、启动实时合成 |
| **一句话唱片** | 写一句话，现场压成一张可播放、可分享、可下载的唱片；支持换版、深链与本地唱片架 |
| **睡眠定时** | 在底部电台条选择 15 / 30 / 60 分钟后暂停，随时可取消或调整 |
| **我的收藏** | 收藏歌单、文章与资源；收藏数据只保存在当前浏览器 |
| **搜索** | 点击放大镜或按 `/`，跨歌单、文章、资源即时检索 |

## 本地运行

需要 Node.js 18+（仅用于本地静态服务器与自检）或任意静态服务器。

```bash
node scripts/serve.mjs
# 打开 http://127.0.0.1:8787/
```

也可以使用：

```bash
python -m http.server 8787
```

> 请通过 `http://` 打开页面，不要直接双击 `index.html`，否则浏览器可能阻止音频自动播放或部分脚本行为。

## 提交前自检

```bash
node scripts/verify.mjs
```

脚本会检查本地资源引用、JavaScript 语法、内容规模与 ID 唯一性、验收报告计数、站点地图/机器人协议/404 页，并确认项目没有引用任何外部音频文件。

## 验收

验收报告公开在 [littlehuangduck.github.io/music-hub/acceptance.html](https://littlehuangduck.github.io/music-hub/acceptance.html)：

- 对线上页面执行 **29 组浏览器功能场景**，每组都有真实断言，全部通过
- 实时交互：电台播放与切台、歌单详情、收藏持久化、工坊节拍、全站搜索与键盘导航、文章弹窗、资源筛选、复制歌单/深链、频道与音量记忆、睡眠定时、一句话唱片的压片/确定性/换版/播放/分享/下载/唱片架/移动端深链
- 两个视口：桌面 1440×1000、移动 390×844，均无横向溢出
- **0 个 JavaScript 错误，0 个失败请求**
- 附 14 张精选线上实拍截图（共生成 18 张）、原始运行日志、`acceptance/report.json` 与可复现脚本

原始证据：[acceptance.html](acceptance.html) · [ACCEPTANCE.md](ACCEPTANCE.md) · [acceptance/report.json](acceptance/report.json) · [acceptance/live-run.log](acceptance/live-run.log)

复现方式（需要 Node.js 22+ 与开启 CDP 9223 端口的 Edge/Chrome）：

```bash
node scripts/acceptance-live.mjs > acceptance/live-run.log
node scripts/build-acceptance-report.mjs
node scripts/verify.mjs
```

## 项目结构

```text
music-hub/
├─ index.html                # 单页应用骨架与全部视图
├─ oracle.html               # 一句话唱片：文字 → 封面 → 唱片 → WAV
├─ 404.html                  # 离线可用的唱片主题 404 页
├─ assets/
│  ├─ styles.css             # 暖纸色编辑台 × 黑胶电台视觉系统
│  ├─ oracle.css             # 一句话唱片的压片台、黑胶与唱片架样式
│  ├─ oracle.js              # 文字哈希、离线渲染、WAV 编码与唱片架
│  ├─ data.js                # 歌单 / 文章 / 资源 / 电台文案
│  ├─ app.js                 # 路由、搜索、收藏、详情弹窗、可视化、音序器 UI
│  ├─ audio.js               # Web Audio 合成引擎（MusicEngine）
│  ├─ favicon.svg
│  └─ og.png                 # 1200×630 分享卡片
├─ scripts/
│  ├─ serve.mjs              # 零依赖本地预览服务器
│  ├─ verify.mjs             # 自检脚本
│  ├─ acceptance-live.mjs    # 线上浏览器验收脚本（CDP，29 个断言场景）
│  └─ build-acceptance-report.mjs # 从验收日志生成 report.json
├─ acceptance.html           # 公开验收报告页
├─ acceptance/               # 验收截图、原始日志、report.json
├─ .github/ISSUE_TEMPLATE/   # Issue 模板
├─ robots.txt / sitemap.xml  # 搜索收录
├─ CHANGELOG.md              # 版本记录
├─ preview.png               # README 首页截图
└─ LICENSE                   # MIT
```

## 技术说明

- **数据与呈现分离**：所有歌单、文章、资源集中在 `assets/data.js` 的 `window.MUSIC_HUB_DATA`，改内容不用动交互逻辑。
- **音频引擎**：`assets/audio.js` 暴露 `window.MusicEngine`，包含 `toggleRadio`、`selectStation`、`startLab`、`stopLab`、`setLabPattern`、`setLabBpm`、`setVolume`、`subscribe`、`getLevels` 等方法。声音只在用户首次点击后创建 `AudioContext`。
- **一句话唱片引擎**：`assets/oracle.js` 暴露 `window.OraclePress`，由文字哈希派生确定性参数，用 `OfflineAudioContext` 渲染后编码 16-bit WAV；同一句话 + 同一版本号始终得到同一张唱片。
- **可视化**：底部电台条与 Hero 区的频谱柱来自实时 `AnalyserNode` 数据，而不是预设动画。
- **响应式**：桌面端双栏 Hero，移动端单栏 + 抽屉菜单；已在 1440px 与 390px 视口做过交互与溢出测试。
- **无障碍**：语义化标签、键盘可达按钮、`aria-pressed` / `aria-expanded` 状态、搜索结果键盘导航、`prefers-reduced-motion` 降级与跳过导航链接。
- **本地状态**：收藏保存在 `music-hub:saved:v2`，电台/音量/睡眠定时保存在 `music-hub:settings:v1`，一句话唱片架保存在 `music-hub:oracle-shelf:v1`；不会上传到服务器。

## 内容与版权

- 歌单中提及的歌曲、音乐人仅用于推荐与评论，不包含任何音频下载或盗版资源。
- 文章与页面文案为本站原创；资源链接归属于各自的作者与网站。
- 所有界面配乐由浏览器实时合成，不使用任何第三方录音或采样。

## 贡献

欢迎补充歌单、文章、资源或改进交互。请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)，或者直接[开一个 Issue](https://github.com/LittleHuangDuck/music-hub/issues)。

## License

[MIT](LICENSE) © 2026 LittleHuangDuck
