# 个人网站

这个 React 网站在 GitHub Pages 上展示计算机与金融课程、CS 自学指南、书影音和学习经历。每个页面都有独立的 HTML 网址，可以直接打开、收藏和分享。

## 本地预览

使用 Node.js 22.12 或更高版本，在项目目录运行以下命令。

```sh
npm ci
npm run dev
```

打开终端显示的本地网址。修改组件或课程内容后，预览服务会重新生成页面，刷新浏览器即可查看。

## 更新内容

- `content/curriculum.json` 保存五个方向的培养方案课程与课程介绍。仅在本人确认结课并提出更新后，才填写该课程的 `references` 和 `labs`。每项可以包含 `title`、`url` 和 `description`。
- `content/guide.json` 保存 CS 自学指南的主题、课程顺序、搜索词和来源。每门课程或专题的正文单独保存在 `content/articles/<slug>.html`，资源更新与原有资料均收在对应正文中。页面目录根据正文二级标题及其 `id` 生成。
- `content/collection.json` 保存片单、书单和豆瓣链接。首页、关于页及各栏目的 React 组件在 `src/` 中。

## 发布到 GitHub Pages

运行 `npm run build`，再把修改的源码、数据以及生成的 HTML 和 `archive.js` 一起提交到 `main`。网站沿用 GitHub Pages 的 **Deploy from a branch → main → / (root)** 发布设置。直接更新页面、在项目子路径打开课程、使用原有书签都可以沿用现有网址。

如需单独导出一份可上传的静态网站，可运行 `npm run build -- --outdir dist`。导出目录包含全部页面、本地脚本、样式和许可文件。
