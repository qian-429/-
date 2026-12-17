# 墨码 · 钱兆杰的个人博客

科技风 / 古风 / 简约风的个人博客，手写 HTML、CSS 与少量 JavaScript，托管在 GitHub Pages。

- 线上地址：https://qian-429.github.io/-/
- GitHub：https://github.com/qian-429
- 作者：钱兆杰（qian-429）

## 页面

- `index.html`：首页、精选文章、手记、关于
- `posts.html`：文章列表，支持分类筛选与搜索
- `about.html`：关于我
- `posts/*.html`：文章详情
- `css/style.css`：全部样式
- `js/main.js`：主题切换、星图、筛选、阅读进度、复制代码
- `assets/`：图标、社交分享封面和文章配图

## 本地预览

```powershell
python -m http.server 8000
```

然后打开 http://localhost:8000/ 。

## 部署

推送到 `main` 分支，在仓库 **Settings → Pages** 中选择 **Deploy from a branch**，分支 `main`，目录 `/ (root)`。站点为纯静态文件，`.nojekyll` 已包含在根目录。
