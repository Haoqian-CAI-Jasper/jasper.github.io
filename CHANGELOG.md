# 变更与验收记录

## 2026-12-17　随笔文体和个人页摘句

- 随笔分为散文、诗词和其他三类，可组合初次编辑年份和标签筛选。投稿台同时支持分类、导入和导出。
- 个人页原有的最新投稿列表改为随机展示一条摘句，内容放在 `_data/quotes.yml`，不显示标题。没有填写句子时不占用空间。
- 取消地名词表和自动翻译，保留可选的原文及手填译名。

## 2026-12-17　地点翻译与随笔归档调整

- 项目、随笔和相册允许省略地点。投稿台支持选择常用地名、编辑英简繁三种写法及切换语言预览。网站也能匹配旧稿内的常用地名。
- 随笔按初次编辑日期分组和排序。展示日期仍可单独选择，个人页的最新投稿继续按上传日期排列。
- 更新投稿台的归档提示、随笔筛选菜单、模板及维护说明。

## 2026-12-17　随笔归档与工作经历

- 随笔按上传日期倒序归入“2027年”“2026年”“更早”。保留文章本身选定的展示日期和地点。投稿台可预览归档年份，兼容旧投稿包。
- 英文、简体和繁体首页都在教育经历之后显示工作经历。单位、职位和起止时间由工作经历资料文件维护。

## 2026-12-17　个人推送和相册

- 保留站主更新的站名、简介和中文栏目名称，校对英文、简体、繁体的导航和检索提示。
- 增加个人推送列表、本地 PDF 阅读器、相册配文和后记。新增独立投稿工具，导出后通过现有的 GitHub Desktop 流程发布。
- 上传日期用于排序，访客页面按选择显示初次编辑日期或上传日期及地点。仅复制已发布投稿的已引用附件。

## 2026-12-16　首次发布兼容性修订

- 只读检查发现，公开仓库的[上次部署](https://github.com/Haoqian-CAI-Jasper/jasper.github.io/actions/runs/49715404492)在安装 Ruby 时失败。Ubuntu 26.04 运行器无法安装指定的 Ruby 3.3.5。上一版交付包也沿用了该版本。
- 将 `.github/workflows/deploy.yml` 的 `ruby-version` 调整为 `"3.3"`，由 `ruby/setup-ruby` 选用可用补丁版。保留 Bundler 4.0.6 和现有锁文件。更新 README，并在部署手册开头增加 Windows 上的 GitHub Desktop 操作步骤。站点内容和主题保持不变。
- 在本地 Linux 上换用报错中列出的 Ruby 3.3.14，从空安装目录按锁文件使用本地缓存安装 59 个 gem。项目路径和根路径的生产构建均通过，各 42 个 HTML、2,090 处站内引用。测试站生成 78 个 HTML、检查 3,735 处站内引用。工作流语法、两个脚本语法、主题覆盖检查、Chromium 正式站及测试站回归均通过。本轮未重跑 Firefox 和 WebKit。
- 核查时远程 Pages 尚未启用。没有推送或执行远端部署，GitHub 托管环境的实际运行结果仍待站主发布时确认。

## 2026-12-16　Jasper 三语个人站

基于本次上传的 `jasper.github.io-main(2).zip` 独立副本，原归档标识 `e322ec24ad1516d5f0fb01a4c964af814378fe84`。执行依据为本次上传的 `PROJECT_SPEC(1).md` 全文。原归档和原 MIT 许可证均保持不变。未推送、未部署、未变更远端设置。

### 文件变更

| 修改范围 | 具体文件与结果 |
| --- | --- |
| 主题与依赖 | `_config.yml`、`Gemfile`、`Gemfile.lock` 保留 al-folio API v1、核心主题 1.0.15、Tailwind 4.1.18 和关闭的 Bootstrap 兼容层。沿用主题的 default 布局及 Tailwind、代码配色、语言标签和数学插件。移除未用的远端文章导入、分析、评论、图表和演示依赖，取消从 Git 地址安装 Terser |
| 主题覆盖 | `_includes/head.liquid`、`header.liquid`、`footer.liquid`、`scripts.liquid` 以及 `_layouts/about.liquid`、`course.liquid`。六项覆盖已确认并记录于 `.al-folio-overrides.yml` |
| 站点生成 | 新增 `_plugins/jasper.rb`、`_layouts/section.liquid`、`article.liquid`、`album.liquid`。重写 `_pages/` 下 13 个固定页入口及 404 入口。生成三语路径、静态全文索引、定理环境和 JSON-LD。`robots.txt`、canonical、hreflang、分享图与 Sitemap 均使用站点配置 |
| 内容及字典 | `_data/profile.yml`、`navigation.yml`、`ui.yml`、`taxonomy.yml`、`courses.yml`、`albums.yml`、`resources.yml`、`cv.yml`。保留 `_posts/`、`_projects/`、`_teachings/`，新增 `_notes/`、`_research/`、`_extras/` 和 `_bibliography/publications.bib`。清空演示书目 `papers.bib` |
| 界面组件 | `_includes/` 内增加 `icon`、`empty`、`entries`、`card`、`teaching`、`resources`、`resource-link`、`cv-sections`、`pdf`、`albums`、`photo`、`photo-meta` 等 Liquid 组件 |
| 页面资源 | `assets/css/jasper.css`、`assets/js/jasper.js`、`assets/js/reader.js`。从原首页指向的 `证件照.jpg` 导出 WebP、16/32/48/180 像素图标和多尺寸 ICO。新增 `curves.svg` 与 `share.png`。为字体、公式、图片、附件分别保留 `assets/fonts/`、`mathjax/`、`photos/`、`files/` |
| 维护与检查 | `bin/photo`、`bin/tikz`、`bin/notebook.py`、`bin/curves.mjs`、`test/check.rb`、`test/browser.cjs`、`test/fixture.rb`、`package.json`、`package-lock.json`、`.gitattributes`、`.gitignore`、`AGENTS.md`、`README.md`、`MAINTENANCE_CN.md`、`DEPLOYMENT_CN.md` 和 `templates/` 的九类模板 |
| 清理 | 移除原始示例博客、书籍、新闻、项目、课程、虚构人物资料、社交账号、演示媒体、示例截图、旧版容器与上游维护工具、演示专用测试及文档。保留可维护的个人站源码和所需依赖 |
| 自动化 | 将原包 22 份工作流 YAML 精简至 `.github/workflows/deploy.yml`。保留默认分支构建及 JamesIves 对 gh-pages 的发布方式，增加构建后校验和并发控制。去掉 PR 重复运行、Giscus 配置写入、Docker 镜像、自动发版、统计、引用更新、格式评论、演示截图等任务。JS/CSS 无需在线压缩或 PurgeCSS，以免删除动态类 |

### 需求落实与设计取舍

- **Q1–Q10**　英文根路径，简体及繁体独立页面。仅主动选择写入本机存储。正文、数学公式、标题保留原语言。通过正文语言的规范地址合并重复索引。
- **Q11–Q22**　学术、个人两个一级链接旁设独立展开按钮。个人封面使用原创参数曲线，无虚构照片。界面使用 Inter、EB Garamond 及按语种选取的 Noto Sans/Serif SC、TC，附系统回退。默认深色。浅色次文字改为 `#6D6771`、链接改为 `#9E4261`，改善小字对比度。尊重减少动态效果偏好。
- **Q23–Q29**　简介、教育、学术兴趣、精选项目和 Email 联系区域齐全。未发布近期动态、博客列表、地址或格言。已确认文件名和原图为 1280 × 1280 的证件式人像，按原首页配置使用，未做独立身份认证。专业英文名称沿用交接文档工作译法。更新时间为本站构建时间。
- **Q30–Q36**　学科、标签、Markdown、PDF、MathJax、编号、交叉引用、五种环境、代码、目录、阅读进度、BibTeX、课程与资源已接入。TikZ 在本机预编译成 SVG，Notebook 在本机转换为禁脚本的 HTML。所附脚本不在 Actions 中执行用户的笔记本或 TeX 源码。
- **Q37–Q45**　项目、文章、相册、其他均有列表和详情。站内提供专题与瀑布流、高清查看、版权声明和全窗口浏览。未加图片水印，不读取相机信息来显示位置，网页图未启用懒加载。未开评论、站点分析或第三方计数。
- **Q46–Q56**　CV 保留入口及空状态，通过 YAML 添加栏目。未擅自填写履历或附加 PDF 简历、打印版。作品、研究、课程及学术兴趣没有真实资料时保持空白或待更新。九类模板与全部测试内容均从站点输出排除。
- **本地资源**　MathJax 使用原版 3.2.2 的 TeX-SVG 完整入口和本地扩展，校验主脚本 SHA-256。字体由 Fontsource Variable 提供，EB Garamond 为 5.3.1，Inter 和四组 Noto 为 5.3.2。中文字体按 Unicode 分片。站点依靠本地 SVG 图标，未引入远端图标包。
- **搜索与隐私**　构建后按正文生成 `search.json`，在浏览器本地匹配。索引不包含演示内容，无法查询 PDF 内页或 Notebook 附件内部文本。网站不装跟踪脚本，托管服务自身的运行日志由服务商控制。

### 本地实测

| 项目 | 结果 |
| --- | --- |
| 依赖 | Linux x86_64，Ruby 3.3.5、Bundler 4.0.6、Jekyll 4.4.1、Node 24.24.0。空依赖目录用冻结锁文件安装成功，共 59 个 gems。`npm ci`、两个浏览器脚本的语法检查均通过 |
| 生产构建 | `JEKYLL_ENV=production bundle exec jekyll build --trace` 成功。项目路径 `/jasper.github.io` 与空路径分别生成 42 份页面，均为 39 份三语固定页和 3 份 404。站点地图及搜索各 39 条 |
| 静态校验 | 两种路径各检查 2,090 处站内引用，通过。检查页面语言、漏出内容、重复 ID、图片文字、锚点、资源、站点地图、JSON-LD、分享卡片、canonical 和 hreflang。`jekyll serve` 本地 HTTP 检查可读取英文首页、简体数学笔记页、头像和 39 条搜索记录 |
| 独立夹具 | 九类发布模板生成独立测试站，78 份站点 HTML、57 条搜索记录、57 个地图地址，另含沙箱附件。验证分类、资料、项目、条目关系、研究、课程、公告、讲义、练习和答案入口、文章及相册。测试材料未发布 |
| 浏览器 | Playwright 1.57.0，Chromium 143.0.7499.0、Firefox 144.0.2、WebKit 26.0。三个引擎均通过项目站及夹具测试，空路径另用 Chromium 通过。首页宽度测试覆盖 320、390、680、768、860、861、1024、1440 像素。修复尺寸变化时移动菜单焦点偶发丢失，额外两轮 WebKit 测试均通过 |
| 功能及可访问性 | 验证默认英文深色、主题记忆、语言选择与明确地址优先、键盘菜单、Esc、搜索、目录、原文保留、筛选、关联阅读、专注、进度条、图片放大、相册切换和高清图。Chromium 额外检查原生全屏及代表页面的 axe-core WCAG 2.0/2.1 A 和 AA 自动规则。修复行内 SVG 换行、代码颜色及公式引用焦点问题后，通过所测规则 |
| 数学和附件 | 浏览器检出 3 个 MathJax 排版结果并核对公式链接与目标 ID、5 种数学环境、Rouge 和 BibTeX 文献跳转。PDF 面板、HTTP 类型、下载文件头通过，pdfinfo 识别一页。另用 pdfLaTeX 和 pdftocairo 实际生成 SVG，用 nbconvert 7.18.0 导出 HTML 并在浏览器读到保存的示范输出 42 |
| 图片隐私 | 注入 EXIF 的测试副本会被构建拒绝。经 `bin/photo` 输出的两种尺寸均未检出该元数据标记。已测试无水印显示、浏览及翻页 |
| 工作流及核心 | `actionlint 1.7.10` 通过。`al-folio upgrade overrides audit` 识别六个已确认覆盖。`al-folio upgrade audit` 为 0 个阻断、1 个非阻断提示，原因是本地 SVG 已替代 `al_icons`。本地临时 Git 仓库验证新快照可识别旧文件删除并保留隐藏配置 |

### 未覆盖范围

未触发远端 Actions 或 Pages，未核实分支写入权限、域名、DNS、HTTPS、邮件通知以及搜索引擎真实收录和社交平台缓存。没有进行真机 iOS、Android、桌面 Safari 或完整人工读屏验收。浏览器 PDF 插件内部的逐页显示和打印、操作系统原生分享面板未做人工验收，复制链接分支用模拟剪贴板测试。未逐一请求外部资料网址。上游面向演示站的专有回归、Docker 与 Lighthouse 流程已撤下，未将其列为通过。所有实测范围以此表及 `test/` 中的脚本为准。
