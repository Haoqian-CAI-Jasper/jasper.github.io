# Jasper’s Personal Website

Haoqian Cai (Jasper) 的三语个人网站。基于上传的 al-folio v1 项目，沿用 Jekyll 4.4.1、`al_folio_core 1.0.15` 的默认布局、Tailwind 4.1.18、`al_math`、`al_rtl`、Jekyll Scholar 和 Sitemap。中文界面与英文界面共用内容源。主页默认英文和深色。

**添加个人推送**，请在电脑浏览器中打开 [Jasper-Publisher.html](templates/Jasper-Publisher.html)。按[投稿步骤](MAINTENANCE_CN.md)导出 ZIP，解压后合并其中的 _pushes 目录并提交。网站自动生成三语推送列表、阅读页和相册。既有的 Markdown 页面仍可使用。

**只想在 Windows 上发布**，直接按[部署手册](DEPLOYMENT_CN.md)开头的 GitHub Desktop 流程操作即可。工作流自动选择 Ruby 3.3 系列可用的补丁版。

**首次使用**可按以下顺序阅读。

1. [中文维护手册](MAINTENANCE_CN.md) 说明资料更新、九类模板、数学排版、图片处理和测试。
2. [部署与回滚](DEPLOYMENT_CN.md) 说明项目路径、一次提交、GitHub Actions、域名调整及回退。
3. [改动与验收](CHANGELOG.md) 记录实际修改、测试范围、已知限制及技术选择。
4. [九类模板](templates/) 可复制到内容目录。模板本身不会出现在网站上。

## 本地预览

推荐 Linux、macOS 或 Windows 的 WSL2。本地已验证 Ruby 3.3.14 和 3.3.5，均使用 Bundler 4.0.6。首次安装需要网络，Ruby 本地扩展需要编译工具。先解压，进入能看到 `_config.yml` 的目录。

```bash
gem install bundler -v 4.0.6
bundle config set --local path vendor/bundle
bundle install
bundle exec jekyll serve --host 127.0.0.1
```

浏览器打开 [本地首页](http://127.0.0.1:4000/jasper.github.io/)。按 Ctrl+C 停止。配置或 Ruby 插件变化后重启。站点使用 HTTP 路径和本地 JSON 搜索，应通过本地服务器预览。

```bash
JEKYLL_ENV=production bundle exec jekyll build --trace
bundle exec ruby test/check.rb
```

网页运行无需数据库、CMS 或 npm 服务。Node.js 仅用于开发检查和重绘装饰曲线。字体、数学渲染器及图标均在本站提供。发布前请核对 [部署说明](DEPLOYMENT_CN.md)，本包未关联远程仓库，也没有执行推送。

## 站点结构

| 路径 | 用途 |
| --- | --- |
| `_pages/`、`_data/` | 固定页入口、导航、三语文字、资料与结构化内容 |
| `_notes/`、`_research/`、`_bibliography/` | 学习笔记、学术成果、BibTeX |
| `_data/quotes.yml` | “个人”页的随机摘句。在空引号里填写原文，每行一句 |
| `_teachings/`、`_projects/`、`_posts/`、`_extras/` | 讲义、项目、随笔、其他 |
| `_plugins/jasper.rb` | 多语言路由、内容索引、公式环境、相册检查、SEO 数据 |
| `_includes/`、`_layouts/` | 个人站视图及主题局部覆盖 |
| `assets/` | 字体、头像、图标、样式、脚本、图片、附件和 MathJax |
| `bin/`、`test/` | 辅助处理脚本与可复现检查 |
| `.github/workflows/deploy.yml` | 一条构建、验证并发布到 gh-pages 的工作流 |

## PDF 阅读器

个人栏目的 PDF 使用本地 PDF.js 5.6.205。原件链接和下载按钮独立于阅读器。阅读器仅在打开 PDF 详情页时载入。组件的 [Apache 2.0 许可](assets/pdfjs/LICENSE)、[说明](assets/pdfjs/NOTICE.txt) 与字体、字符映射和解码器的许可一并保留在 assets/pdfjs 目录。

## 署名与许可

原项目 [al-folio](https://github.com/alshedivat/al-folio) 由 Maruan Al-Shedivat 及贡献者开发，原 MIT 文本保留在 [LICENSE](LICENSE)。所附 Inter、EB Garamond、Noto Sans SC/TC、Noto Serif SC/TC 的授权见各自 `assets/fonts/*/LICENSE.txt`，MathJax 3.2.2 的 Apache 2.0 文本见 [assets/mathjax/LICENSE](assets/mathjax/LICENSE)。站主个人资料、照片及后续作品的授权由权利人另行决定。
