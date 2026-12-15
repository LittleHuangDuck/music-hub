# 参与音乐空间

感谢你愿意为音乐空间添一块砖。这个项目刻意保持简单：零依赖、纯静态、所有内容集中在 `assets/data.js`。

## 可以贡献什么

- 一张有明确主题与选曲逻辑的歌单
- 一篇原创乐评、札记或聆听指南
- 一个真正反复使用的音乐工具 / 学习资源 / 样本库
- 交互、视觉、无障碍或移动端体验的改进
- 错别字、失效链接与事实性勘误

## 本地开发

```bash
git clone https://github.com/LittleHuangDuck/music-hub.git
cd music-hub
node scripts/serve.mjs
```

打开终端提示的本地地址。修改后运行：

```bash
node scripts/verify.mjs
```

若改动涉及用户可见交互，请同步更新 `scripts/acceptance-live.mjs` 中的断言，并在线上验收后运行 `node scripts/build-acceptance-report.mjs` 重新生成 `acceptance/report.json`。

## 添加内容

### 歌单

在 `assets/data.js` 的 `playlists` 数组中追加对象，至少包含：

```js
{
  id: "your-playlist-id",
  no: "07",
  title: "歌单标题",
  en: "PLAYLIST TITLE",
  tags: ["标签一", "标签二"],
  cover: "rain", // rain | city | focus | road | east | code
  accent: "#ffb454",
  note: "适合在什么时候听",
  desc: "一句话推荐理由",
  tracks: [
    { t: "曲目名", a: "音乐人", y: "年份", note: "为什么选它" }
  ]
}
```

### 文章

在 `articles` 中追加对象。`body` 仅使用简单标签：`<p>`、`<p class="lead">`、`<h3>`、`<blockquote>`、`<strong>`。请确保标题、摘要和正文均为原创。

### 资源

在 `resources` 中追加对象，优先选择真实可用、无恶意跳转的链接：

```js
{
  id: "resource-id",
  kind: "tool", // learn | tool | sample | inspire | community
  name: "资源名称",
  desc: "它解决什么问题",
  tags: ["标签"],
  url: "https://example.com/",
  badge: "免费" // 免费 | 开源 | 部分免费 | 付费
}
```

## 设计约定

- 保持零依赖：不要把整站改造成某个前端框架项目。
- 不引入受版权保护的音频、图片或未经授权的长段文字。
- 新交互请兼顾键盘操作与移动端；新增动画需尊重 `prefers-reduced-motion`。
- 不要提交个人密钥、Token 或用户数据。

## 提交流程

1. 从 `main` 创建分支：`git checkout -b feat/your-change`
2. 完成修改并运行 `node scripts/verify.mjs`
3. 如涉及交互变化，同步更新验收脚本并在部署后重新生成验收报告
4. 提交：`git commit -m "feat: 简短说明"`
5. 推送并打开 Pull Request，描述改动内容并附上截图（如涉及界面变化）

对于小的错别字或链接修正，也可以直接开 Issue。

## 行为准则

保持友善、就事论事。这里欢迎不同的音乐品味，但不欢迎人身攻击、垃圾推广与任何形式的歧视。
