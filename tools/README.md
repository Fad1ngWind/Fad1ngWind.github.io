# 网站维护工具说明

## 博客文章导入（`content/posts/`）

博客源稿统一存放在工作区上层的 `../content/posts/<slug>/index.md`（也可通过环境变量 `BLOG_CONTENT_ROOT` 指定其他目录）。每篇文章目录内放置对应的本地图片文件夹（如 `images/` 或 `assets/`），并在 `index.md` 顶部使用 YAML Frontmatter 声明元数据：

```yaml
---
title: "文章标题"
slug: "url-slug"
date: "2026-11-30 12:00:00"
category: "理论"
tags: ["标签1", "标签2"]
summary: "一句话摘要"
copyLocalImages: true
stripTitleHeading: false
draft: false
---
```

新增或修改文章后，在工作区根目录运行（或在 `site/` 目录运行）：

```bash
npm run blog:import
```

这条命令会一次完成：

- 自动扫描 `content/posts/` 下未标记 `draft: true` 的文章；
- 复制文章目录内通过相对路径引用的本地图片到 `assets/blog/<slug>/`；
- 渲染行内公式、块级公式和 Obsidian 风格提示块；
- 更新文章页、博客列表、归档、分类、标签、搜索和站点地图，并同步统一顶部英文导航；
- 检查全部文章是否残留 Markdown 标记、公式错误或缺失图片。

只检查当前网站、不重新导入时运行：

```bash
npm run blog:check
```

预览副本可以通过 `BLOG_SITE_ROOT` 指定输出目录，避免改动正式网站：

```bash
BLOG_SITE_ROOT=/path/to/preview npm run blog:import
```

## GitHub 活跃度快照刷新

按需刷新 `/about/` 页的 `Telemetry & Activity` 区块：

```bash
node tools/refresh-github-stats.mjs --dry-run
node tools/refresh-github-stats.mjs
```

## 首页与封面资源

封面背景壁纸保存在 `assets/landing/wallpapers/`（本地 WebP），由 `assets/landing/cover.js` 按 `sessionStorage` 顺序轮换。首页人物图片使用 WebP 展示，照片推荐质量 82，流程图推荐质量 88，例如：

```bash
cwebp -mt -m 6 -q 82 assets/homepage/media/profile-2.jpg -o assets/homepage/media/profile-2.webp
```

Vercel 只为封面壁纸、首页 WebP 图片和 WOFF2 字体设置一天的浏览器缓存。HTML、CSS、JavaScript 和简历 PDF 沿用默认重新验证策略。

## 发布前检查

建议直接在工作区根目录运行全量自检：

```bash
npm run verify
```

并在本地预览（`npm run dev`）确认首页封面壁纸、统一顶栏导航、博客检索及足迹地图加载正常。
