# 技能说明 · Jadeite 个人博客

本项目由人（陈玉瑶）与 AI 工具协作完成。下面列出完成这次作业实际用到的技能（能力）与边界。

## 1. 内容规划与 Jekyll 站点架构

- **做什么**：设计博客分区（随笔 / 我喜欢的歌 / 工作学习 / 其他 / 图片 / 关于）与文章 front matter 规范；搭建 `_config.yml`、10 套布局（home / post / category / vinyl / desk / about / archive / tags / default / page）与 7 个组件（header / footer / sidebar / post_list / section_tabs / photo_wall / side_photo_wall）。
- **产出**：`Jade-december/assignment2` 仓库结构与 24 篇文章。
- **边界**：文章内容与感悟由人撰写；不用 GitHub Pages 不支持的 Jekyll 插件。

## 2. 手账风格界面（HTML / CSS）

- **做什么**：米白纸底 + 粉紫 + 苹果红的色板；纸感卡片、封套、标签、蕾丝与贴纸素材的排布；详情页、分区页与唱片页的版式；字体子集化（`qiji-display.woff2` 约 47KB，仅用于固定标题字）。
- **用在哪**：`assets/css/style.css`、各 `_layouts/`、`_includes/`。
- **产出**：统一而有个性的视觉。
- **边界**：素材只用本地图片，不引外链图片与字体服务。

## 3. 唱片机交互（原生 JS）

- **做什么**：写 `assets/js/record-player.js`：唱片拖拽（指针事件）、落盘判定、点击备用入口；播放状态机（`playing` / `current` / `loadedDisc` / `audio`）统一控制唱片旋转、唱臂、按钮文案、正在播放条与计时；接入 `<audio>` 实现真实播放，无音频唱片走可视化计时演示。
- **用在哪**：`_layouts/vinyl.html`、`assets/css/style.css`、`assets/js/record-player.js`、`_posts/` 中带 `audio:` 的文章。
- **产出**：拖上即播、抬臂暂停、放下续播、拖回复位。
- **边界**：只有已放入 `assets/audio/` 的歌曲会出声，其余保持演示模式；不自动播放。

## 4. 音频文件处理

- **做什么**：把加密的 `.ncm` 音乐文件还原为可播放的 mp3（保留 320kbps 原音质），校验可完整解码后放入 `assets/audio/`，并用 `relative_url` 在模板里输出路径，保证 `baseurl` 下可用。
- **产出**：`assets/audio/lotus-dakini.mp3`，在线上可访问、可播放。
- **边界**：仅处理本人拥有/自用的音乐文件；不提供下载入口与传播用途说明。

## 5. 测试与验证

- **做什么**：用真实 Chrome 在本地与线上各跑一遍：拖唱片上机后确认音频在播且时间前进；抬起唱臂后确认 `currentTime` 停住；放下唱臂确认从原位置续播；把唱片拖走后确认复位；检查无音频唱片仍可演示；检查手机视口。
- **产出**：验证记录与截图。
- **边界**：验证以实际浏览器行为为准，不以代码推断代替实测。

## 6. 文档与发布

- **做什么**：写清「怎么发新文章」「每个目录管什么」「怎么在线上复测」；维护八份项目文档；部署到 GitHub Pages 并线上复核。
- **产出**：本目录文档与 https://jade-december.github.io/assignment2/ 。

## 工具与环境

- 站点：Jekyll（GitHub Pages 内置构建）、Liquid 模板、Markdown（kramdown）。
- 前端：原生 HTML / CSS / JavaScript，无框架、无打包。
- 浏览器：Chrome / Edge；验证时真实 GPU，手机视口 390×844。
- 部署：GitHub Pages（`Jade-december/assignment2`，`main` 根目录，`baseurl: /assignment2`）。
