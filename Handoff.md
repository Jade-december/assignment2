# 交接说明 · Jadeite 个人博客

## 1. 当前状态

- 线上地址：https://jade-december.github.io/assignment2/ （仓库 `Jade-december/assignment2`，`main` 分支根目录，GitHub Pages 内置 Jekyll 构建，`baseurl: /assignment2`）。
- 栏目：首页、随笔、我喜欢的歌、工作学习、其他、图片、标签、归档、关于；共 24 篇文章（随笔 5、歌 6、工作学习 11、其他 2）。
- 「我喜欢的歌」已接入真实音频：《莲花空行》（`assets/audio/lotus-dakini.mp3`，320kbps，3 分 51 秒）。交互：拖唱片上唱机即播、抬臂暂停、放下续播、拖回唱片架复位；其余五张为无声演示。

## 2. 文件地图

| 路径 | 作用 |
| --- | --- |
| `_config.yml` | 站点标题、描述、作者、`url` + `baseurl`、`permalink`、`exclude`（已排除 README 与项目文档） |
| `_posts/` | 全部文章；文件名 `YYYY-MM-DD-slug.md`；front matter 字段：`layout: post`、`title`、`description`、`date`、`section`、`categories`、`tags`；唱片附加 `feeling`、`feeling_long`、`disc_color`、`audio` |
| `_layouts/home.html` | 首页：侧栏 + 最新文章卡片流 |
| `_layouts/category.html` | 分区页（随笔 / 其他）：页头 + 文章卡片列表 |
| `_layouts/post.html` | 文章页 |
| `_layouts/vinyl.html` | 我喜欢的歌：唱片架 + 唱片机；输出 `data-song` 与 `data-audio`（`relative_url`） |
| `_layouts/desk.html` | 工作学习：桌面布局 `desk-board` |
| `_layouts/about.html` / `archive.html` / `tags.html` / `page.html` / `default.html` | 关于、归档、标签与通用骨架 |
| `_includes/header.html` | 顶部导航（随笔 / 我喜欢的歌 / 工作学习 / 其他 / 图片 / 关于）与小屏菜单 |
| `_includes/sidebar.html`、`side_photo_wall.html`、`photo_wall.html`、`post_list.html`、`section_tabs.html`、`footer.html` | 侧栏、照片墙、文章列表、分区标签、页脚 |
| `assets/css/style.css` | 全站样式：色板变量、布局、封套 / 唱片 / 唱机、响应式 |
| `assets/js/record-player.js` | 唱片机交互状态机（详见下节） |
| `assets/audio/lotus-dakini.mp3` | 《莲花空行》音频 |
| `assets/fonts/qiji-display.woff2` | 子集化标题字（仅固定标题字使用） |
| `assets/img/` | 52 张图片：蕾丝框、贴纸、图标、照片、木芙蓉背景等 |
| `index.html`、`essays.html`、`songs.html`、`work.html`、`other.html`、`gallery.html`、`tags.html`、`archive.html`、`about.md` | 各页面入口（只写 front matter 与少量内容，交给布局渲染） |

## 3. 关键机制

1. **唱片机状态**（`record-player.js`）：
   - `drag`：一次拖拽的起点 / 当前元素；`loadedDisc`：当前放在唱机上的唱片原件；`current = { song, src }`；`playing` 是否播放；`audio` 当前 `<audio>`；`visualStart` 无音频演示的起始时刻。
   - 拖到唱机上方放下（或直接点唱片）→ 放上唱机并按 `src` 创建 / 复用 `<audio>` 播放；没有 `src` 则走可视化计时。
   - 「抬起唱臂」→ `audio.pause()`，转盘停止（CSS `animation-play-state: paused` 保持角度），按钮变「放下唱臂」；再点 → `audio.play()` 从 `currentTime` 续播。
   - 把唱片拖回唱片架 → 停止并清空播放状态、按钮与「正在播放」复位。
   - 音频元素预载：页面加载后预先 `createElement('audio')` 并 `preload`，拖上后尽快出声。
2. **`data-audio` 生成**：`_layouts/vinyl.html` 里 `data-audio="{% if post.audio %}{{ post.audio | relative_url }}{% endif %}"`；文章写 `audio: /assets/audio/xxx.mp3` 即可。
3. **唱片显示**：CSS 用 `.turntable.has-disc` 控制唱机上是否显示唱片，`.turntable.playing` 才旋转；停在半路时用 `animation-play-state: paused`，不重置角度。
4. **页面路由**：各分区页在根目录以 `permalink` 定义（`/essays/`、`/songs/`、`/work/`、`/other/`、`/gallery/`、`/tags/`、`/archive/`、`/about/`）。

## 4. 常见修改

### 发新文章

见 `README.md`「写一篇新文章」；要点：文件名 `YYYY-MM-DD-slug.md`，front matter 必须有 `section`（`essays` / `songs` / `work` / `other`），否则不会出现在分区页。

### 新增一张有声音的唱片

1. 把 mp3 放进 `assets/audio/`（建议 ≤ 10MB）。
2. 在 `_posts/` 新建（或编辑）该唱片文章，front matter 加 `section: songs`、`feeling`（封套内页一段话）、`disc_color`、`audio: /assets/audio/文件名.mp3`。
3. 推送后在线上「我喜欢的歌」页实测：拖上能播、抬臂暂停、放下续播。

### 改视觉

- 色板与间距：`assets/css/style.css` 顶部 `:root` 变量。
- 封套 / 唱片 / 唱机样式：同文件 `.record`、`.sleeve`、`.disc`、`.turntable`、`.platter-vinyl`、`.stop-btn` 段落。
- 新增装饰图放 `assets/img/`，在对应布局里引用时用 `relative_url`。

## 5. 本地预览与发布

```
# 本地（可选，需 Ruby + Jekyll）
jekyll serve --baseurl /assignment2

# 或者不装环境：直接改 Markdown 并推送
git pull
git add -A && git commit -m "说明改动" && git push
# 1—2 分钟后由 GitHub Pages 自动构建：https://jade-december.github.io/assignment2/
```

## 6. 已知限制与排查

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| 拖上唱片没声音 | 音频 404 / `data-audio` 为空 / 路径没带 `baseurl` | 看线上 mp3 是否 200；确认模板使用了 `relative_url` |
| 抬臂后声音还在 | 只停了 CSS 动画没 `pause()` | 检查暂停分支是否调用 `audio.pause()` |
| 放下后从头开始 | 续播时重新创建了 `audio` | 复用同一音频元素，从 `currentTime` 继续 |
| 唱片转、动画不动 | `playing` 类与 `animation-play-state` 被覆盖 | 检查 `.turntable.playing` 与暂停类的关系 |
| 新文章不显示 | 缺 `section` 或日期在未来 | 补 `section`；确认 `date` 不晚于今天 |
| 简历文档被线上访问 | `exclude` 漏了文件名 | 加入 `_config.yml` 的 `exclude` |
| 线上没更新 | Pages 构建延迟与缓存 | 等 1—2 分钟并强刷；到 Actions 看 Pages 构建状态 |

## 7. 验收自测

1. 打开线上首页 → 四个分区各点一篇；图片、标签、归档、关于各看一次。
2. 打开「我喜欢的歌」→ 拖《莲花空行》上唱机，听是否出声且时间前进 → 抬臂暂停（停住）→ 放下续播 → 拖回唱片架（复位）。
3. 点另一张无音频唱片，确认可视化演示正常。
4. 手机视口（390×844）：导航菜单、唱片页与文章页。
5. 控制台无报错（favicon 404 除外）。
