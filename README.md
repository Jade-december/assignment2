# Jadeite · 个人博客

陈玉瑶的新媒体交互设计课程第二次作业：一个用 Jekyll 搭建、部署在 GitHub Pages 上的个人博客「Jadeite」。米白纸底，蕾丝与童话小物点缀，收着随笔、喜欢的歌、工作学习记录与图片。「我喜欢的歌」一页做成唱片架与唱片机：把唱片拖到唱机上就会出声，抬起唱臂暂停，放下续播，拖回唱片架停止。

- [GitHub Pages](https://jade-december.github.io/assignment2/)
- [关于](https://jade-december.github.io/assignment2/about/) · [随笔](https://jade-december.github.io/assignment2/essays/) · [我喜欢的歌](https://jade-december.github.io/assignment2/songs/) · [工作学习](https://jade-december.github.io/assignment2/work/) · [图片](https://jade-december.github.io/assignment2/gallery/) · [其他](https://jade-december.github.io/assignment2/other/) · [归档](https://jade-december.github.io/assignment2/archive/) · [标签](https://jade-december.github.io/assignment2/tags/)
- [任务书](Brief.md) · [产品需求文档](PRD.md) · [项目计划](Plan.md) · [设计规范](Design.md) · [技能说明](Skills.md) · [Agent 行为准则](Agent.md) · [交接说明](Handoff.md)

网站基于 Jekyll（GitHub Pages 内置构建）与原生 HTML / CSS / JavaScript，无前端框架、无构建工具；唱片机交互为手写脚本（`assets/js/record-player.js`），歌曲《莲花空行》是本地 mp3，标题字为子集化的木刻明朝体 woff2。

## 启动

仓库本身就是 Jekyll 源，GitHub Pages 从 `main` 分支根目录构建（`baseurl: /assignment2`），推送后 1—2 分钟线上自动更新，不需要本地装任何东西。

想在本地预览（可选，需要 Ruby 3 与 Jekyll 4）：

```
gem install jekyll bundler
jekyll serve --baseurl /assignment2
```

然后访问 http://127.0.0.1:4000/assignment2/ 。不装环境也可以：直接改 `_posts/` 里的文章并推送，等线上刷新。

## 操作

- **首页**：左侧固定导航（随笔 / 我喜欢的歌 / 工作学习 / 其他 / 图片 / 关于）与站内照片墙，中间是最新文章卡片；小屏左上角按钮展开菜单。
- **随笔 / 工作学习 / 其他**：按分区列出文章卡片（标题、简介、日期、分类、标签）；点卡片进入正文。
- **我喜欢的歌**：唱片架上摆着六张唱片。点封套展开这张唱片里的感悟；**把唱片拖到唱机上**，唱片落盘、唱臂落下并开始播放——《莲花空行》会真的出声（进度与时间跟着走），其余五张没有音频文件，保持转盘旋转 + 计时的无声演示。点**「抬起唱臂」**暂停，按钮变成「放下唱臂」，再点从原位置续播；把唱片从唱机拖回唱片架，播放停止、唱机复位。也可以直接点一下唱片把它放上唱机。
- **图片**：照片墙。
- **归档 / 标签**：按时间与标签浏览全部文章。
- **关于**：博主简介与站点说明。
- **手机端**：导航收进菜单按钮；文章与唱片页单列排布。

## 写一篇新文章

1. 在 `_posts/` 新建文件，文件名 `日期-英文标题.md`，例如 `2026-12-31-my-new-post.md`。
2. 开头写 front matter（最小示例）：

```yaml
---
layout: post
title: "文章标题"
description: "一句话简介，显示在首页卡片上"
date: 2026-12-31
section: essays        # essays / songs / work / other
categories: [分类]
tags: [标签1, 标签2]
---
```

3. 正文用 Markdown 写。写「我喜欢的歌」的唱片时，可加 `feeling`（封套内的感悟）、`feeling_long: true`、`disc_color: "#FF4A9B"`；要让它真的出声，加 `audio: /assets/audio/文件名.mp3`。
4. 提交并推送（第一次先 `git pull`）：

```
git add . && git commit -m "新增：文章标题" && git push
```

## 目录

```
assignment2/
├── _config.yml         站点配置（标题、作者、baseurl、exclude）
├── _posts/             24 篇文章（随笔 5、喜欢的歌 6、工作学习 11、其他 2）
├── _layouts/           页面模板：home / post / category / vinyl / desk / about / archive / tags / default / page
├── _includes/          组件：header / footer / sidebar / post_list / section_tabs / photo_wall / side_photo_wall
├── assets/
│   ├── css/style.css   全站样式（米白纸底、粉紫点缀、蕾丝与贴纸）
│   ├── js/record-player.js  唱片机交互（拖放播放、抬臂暂停、续播、复位）
│   ├── audio/          歌曲《莲花空行》（lotus-dakini.mp3，320kbps）
│   ├── fonts/          qiji-display.woff2（子集化标题字）
│   └── img/            52 张图片素材（蕾丝框、贴纸、照片、木芙蓉背景等）
├── index.html          首页（layout: home）
├── essays.html / songs.html / work.html / other.html / gallery.html  分区页
├── tags.html / archive.html / about.md  标签、归档、关于
├── README.md + 七份项目文档
```

## 部署

GitHub Pages，仓库 `Jade-december/assignment2`，`main` 分支根目录，由 Pages 内置的 Jekyll 构建（无需 Actions）；`_config.yml` 的 `exclude` 已排除项目文档与 README，不会作为页面发布。
