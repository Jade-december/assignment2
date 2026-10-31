# 我的学习博客（Jekyll 源仓库）

这是部署在 GitHub Pages 上的个人博客的**源码仓库**。

## 怎么发新文章

1. 在 `_posts/` 文件夹里新建一个文件，文件名必须是 `日期-英文标题.md`，例如：

   ```
   2026-10-31-my-new-post.md
   ```

2. 文件开头加上这段信息（改成你自己的）：

   ```
   ---
   layout: post
   title: "文章标题"
   description: "一句话简介，显示在首页卡片上"
   date: 2026-10-31
   categories: [分类]
   tags: [标签1, 标签2]
   ---

   正文从这里开始，用 Markdown 写……
   ```

3. 在仓库根目录执行 Git 三步（第一次先 pull）：

   ```bash
   git pull
   git add .
   git commit -m "新增：文章标题"
   git push
   ```

4. 等几分钟，刷新博客就能看到新文章。

## 目录说明

| 目录/文件 | 作用 |
|-----------|------|
| `_posts/` | 所有文章（发文章只动这里） |
| `_layouts/` | 页面模板（不用动） |
| `_includes/` | 页头页脚组件（不用动） |
| `assets/css/style.css` | 全站样式（不用动） |
| `_config.yml` | 站点配置：标题、作者、描述 |
| `about.md` | 关于页 |

## 线上地址

https://jade-december.github.io/assignment2/
