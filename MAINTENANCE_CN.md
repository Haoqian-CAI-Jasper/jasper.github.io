# Jasper 个人网站维护手册

更新内容时，优先修改 Markdown 和 YAML。网站在构建时生成 HTML、站点地图与静态搜索索引。首屏姓名、学校和邮箱统一由资料文件提供。导航文字、空状态和阅读控件统一由界面字典提供。

## 用电脑发布一篇项目、随笔或相册

### 更新已有的网站

1. 在 GitHub Desktop 里选中网站仓库，通过 **Repository → Show in Explorer** 打开含有 _config.yml 的文件夹。如果已有自己尚未保存的改动，先备份。
2. 解压增量更新包，将里面的文件和文件夹合并到仓库根目录，覆盖同名文件。保留原来的 .git 和全部投稿。完整源码包可用于首次安装。
3. 在 **Changes** 核对内容，在 **Summary** 简述这次的改动。按 **Commit to main → Push origin** 提交并推送。等本次部署成功后再到网站查看。后续投稿无需再复制网站更新包。

### 调整子栏目字号和摘句轮换时间

编辑 `_data/display.yml`，只改数字，保留英文冒号及其后的空格。默认值如下表所示。字号按浏览器默认大小折算为像素，窗口宽度不超过 860 像素时使用窄屏设置。

| 要调整的内容 | 电脑端 | 窄屏 |
|---|---|---|
| “项目”“学术成果”等子栏目 | `entry_size: 26` | `entry_size_mobile: 21` |
| “个人”页的摘句 | `quote_size: 20` | `quote_size_mobile: 16` |

“个人”和“学术”共用同一组子栏目字号。调整它们不会改变顶部大标题和文章正文。摘句默认每 20 秒换一句。将 `quote_seconds: 20` 改为 `quote_seconds: 30` 即可改成每 30 秒换一句。填 `0` 可关闭自动轮换，保留手动换句。修改后提交并推送。

### 在“个人”页填写摘句

在网站根目录打开 `_data/quotes.yml`。在文件末尾添加原句，每行一句，保留开头的短横线和空格。想再加一句时，复制一行即可。文件里以 `#` 开头的内容都是说明。

```yaml
- "把这里换成第一句。"
- "把这里换成第二句。"
```

保存后，通过 GitHub Desktop 提交并推送。部署完成后，“个人”页会在四个栏目入口下方随机展示一句，没有标题。点击换句图标会随机换到另一句，自动播放时从此刻重新计时。旁边的暂停按钮可暂停或继续轮换，切到其他标签页时也会自动暂停。只有一句时固定展示并隐藏控制按钮，全部留空时整块隐藏。

三种语言默认展示同一份原文。有意提供不同版本时，可将某一行写成 `- ["English", "简体中文", "繁體中文"]`。每个页面会加载这一语言下全部可选的句子，请只填写愿意公开的内容。

### 设置公开地点

- 地点选填。留空时只显示日期。填入“广州”后，三种语言页面都会显示“广州”。地名不会自动翻译。
- 如要分别显示不同写法，展开“手填地点译名”，在相应语言下填写。未填的语言沿用原文。可在预览区切换语言核对。
- 旧稿中已经保存的三语写法会保留。要改回统一的地名，打开旧稿，展开“手填地点译名”，点“全部沿用原文”并重新导出。用“清空地点”可以把原文和译名一并清空。旧版的地名词表不再参与匹配。

### 为随笔分类

在投稿台点“随笔”，选择 **散文、诗词、其他** 中的一项。新稿默认选中“散文”。项目和相册没有这项设置。

进入网站的“个人 → 随笔”即可按文体筛选。再次点击选中的分类会取消筛选，初次编辑年份和标签条件仍保留。旧稿的 `essays` 对应散文，`poetry` 对应诗词。未分类或无法对应的旧稿会列入其他，原文件保持不变。需要调整时，打开该篇的投稿文件夹，选好分类后用原短名导出。

### 随笔如何按年份归档

打开“个人 → 随笔”，从上到下依次是 **2027年、2026年、更早**。每组按 **初次编辑日期** 从新到旧排列，2025 年及以前的随笔都归入“更早”。点击年份可展开或收起，也可以用“初次编辑年份”筛选。第一篇初次编辑于 2028 年的随笔发布后，列表顶部会自动增加 2028 年。

例如，一篇随笔初次编辑于 2026-12-30，上传于 2027-01-02，地点为香港。它始终在 **2026年** 这一组。选择展示初次编辑日期时，简体页显示 **2026-12-30 香港**。改选上传日期后，显示 **2027-01-02 香港**。要移动分组，请修改初次编辑日期。原有 PDF 投稿直接采用已保存的初次编辑日期。

### 日常投稿

1. 用电脑浏览器打开仓库 templates 目录里的 **Jasper-Publisher.html**。也可以打开单独下载的新版投稿台。请先下载到本机，此工具不需要登录，导出不会自动把内容发送到 GitHub。
2. 选 **项目**、**随笔** 或 **相册**，填写标题。公开地点和简短介绍均可留空。项目可勾选“同时显示在首页的精选项目中”。随笔会根据初次编辑日期自动归档，投稿台会提示所在年份。
3. 填写 **初次编辑日期** 和 **上传日期**。在“对外展示的日期”选择其中一个。例如初次编辑为 2025-09-01，上传为 2025-10-03，地点为香港。默认显示 **2025-10-03 香港**，改选初次编辑后显示 **2025-09-01 香港**。项目和相册按上传日期从新到旧排列。上传日期是记录字段，未来日期也会随本次部署立即公开。
4. 项目或随笔选择一份 PDF。访客点击标题进入阅读页，使用左右箭头翻页、输入页码跳转，或按加减号缩放。点击百分比恢复适应宽度。列表和阅读页都可以打开 PDF 原件，阅读页另有下载按钮。
5. 相册选择一张或多张 JPG、PNG 或 WebP。为照片逐张填写配文，也可为读屏器填写画面描述。通过上移和下移排序，第一张用作封面。满五张时，宽屏第一张放大，后续图片按行排列。缩略图可能裁切，点击可以看全图。在“相册后记”写多段长文，留空时页面不显示这个区域。
6. 确认右侧预览。网址短名默认自动生成，也可自行输入小写英文、数字和短横线。点 **导出投稿包**，解压后将 _pushes 文件夹合并到仓库根目录。根目录下的 _pushes 和 _data 应该并列。请勿直接把 ZIP 放进仓库。
7. 在 GitHub Desktop 中确认本次投稿只增加了对应文件夹内的 post.json 和附件。填好提交说明，点 **Commit to main → Push origin**。部署成功后从“个人”进入项目、随笔或相册查看对应的投稿。点击“新建”开始下一条，不要复用上篇的短名。

### 相册提交后没有显示

1. 在 GitHub 的 **Actions → Deploy site** 打开最新一次部署。如果 **Build and verify** 失败，网站会停在上一次发布的版本，同批提交的其他相册也不会更新。
2. 检查 `_pushes/相册短名/post.json` 与图片是否位于同一个文件夹。解压后不要多套一层 `_pushes`。如需调整配文，可在 `templates/Jasper-Publisher.html` 中点“打开已有投稿”，选择直接包含 `post.json` 的那一层。工具会检查网页图和高清图，指出缺失的文件及照片序号。
3. 手动修改时，`src` 填网页图文件名，`hd` 填高清图文件名，没有高清图时省略 `hd`。大小写和扩展名都要与文件一致。拍摄日期、地点等放在 `caption`，`alt` 给读屏器使用。下方是 `photos` 中的一条记录。

```json
{
  "src": "photo-008.jpg",
  "caption": "2026 12 04 拍摄于南头古城",
  "alt": "拍摄于南头古城",
  "hd": "photo-008-hd.jpg"
}
```

同一相册中，图片引用和文字都相同的记录只显示一次。不同照片可以使用同一句配文。修改后提交并推送，等最新部署变绿，再打开“个人 → 相册”。

### 修改、撤下和隐私

- 修改时点击“打开已有投稿”，选择 _pushes 下直接包含 post.json 的单篇文件夹。浏览器要求读取文件夹时，只选择这一篇。修改后保留原短名，重新导出。先备份并核对新内容，再用解压后的整篇文件夹替换旧文件夹，避免保留已删除的照片。打开已有相册仅改文字时，原有网页图和高清图直接沿用。
- 从网页撤下时，在该篇 post.json 中将 "published" 改为 false 后提交并推送。仓库和历史提交仍可能保留内容。尚未准备公开的文件请留在仓库之外。
- 每条投稿展示选定的一个完整日期，填写了地点才会显示地名。随笔列表还会显示初次编辑年份分组，源码中同时有两个日期。公开仓库可直接查看源码。上传 PDF 前请检查文档属性、正文及批注。工具原样保留 PDF。照片通过本机重新编码生成 JPEG，网页图最长边 1600 像素，较大的原图另生成高清版。透明区域转为白底。工具不会读取拍摄地点来填写公开地点。
- 新投稿不依赖 Markdown。继续使用既有 Markdown、相册 YAML 和笔记 PDF 附件也可以。下面的模板操作与投稿工具是两种独立的发布方式，同一篇只使用一种。
- 投稿台可以直接编辑单语和三语地点。手动编辑时，location 可以省略、填一个地名，或按英文、简体、繁体的顺序填三个字符串，如 ["Guangzhou", "广州", "廣州"]。如另有手填三语的标题、简介、配文或后记，请继续通过 post.json 编辑这些稿件，避免覆盖其他语言的内容。PDF 正文不自动翻译。

## 1. 从哪里开始

在本机解压 ZIP，打开包含 `Gemfile` 的项目根目录。首次安装及本地预览见 [README](README.md)。在 Windows 上建议在 WSL2 的 Linux 文件系统中解压并执行下列命令。所有文本以 UTF-8 保存，YAML 层级使用两个空格缩进。含冒号、井号或纯数字的字符串建议加双引号。

| 要修改的内容 | 文件 | 说明 |
| --- | --- | --- |
| 姓名、简介、学校、专业、邮箱、兴趣、头像 | `_data/profile.yml` | 三语数组顺序为英文、简体、繁体 |
| 个人推送 | `_pushes/短名/post.json` | 用投稿台生成，每篇一个文件夹 |
| 子栏目字号、摘句字号和秒数 | `_data/display.yml` | 窄屏和电脑端分别设置字号 |
| “个人”页随机摘句 | `_data/quotes.yml` | 每行一句，空白行不展示 |
| 首页教育经历 | `_data/education.yml` | 每条记录占一行，顺序与文件一致 |
| 首页工作经历 | `_data/work.yml` | 单位、职位、起止时间，每条记录占一行 |
| 首页社交账号 | `_data/social.yml` | YouTube、哔哩哔哩、小红书、知乎、X、Instagram、Facebook 的完整主页链接 |
| 标签页标题、域名、基础路径 | `_config.yml` | 标题和姓名相互独立，改完重启服务 |
| 固定页文字及下拉菜单 | `_data/ui.yml`、`_data/navigation.yml` | 分类名称另放在 `_data/taxonomy.yml` |
| 课程、专题相册、学术资源、网页简历 | `_data/courses.yml`、`albums.yml`、`resources.yml`、`cv.yml` | 文件均在 `_data/` 下，空列表写 `[]` |
| 学术发表与正文引用 | `_bibliography/publications.bib`、`_bibliography/papers.bib` | 前者展示本人发表，后者存放阅读文献 |
| 深浅配色、间距、移动端断点 | `assets/css/jasper.css` | 优先调整开头的 CSS 变量 |
| 站点行为 | `assets/js/jasper.js`、`assets/js/reader.js` | 前者控制导航、主题、搜索和筛选，后者负责阅读与看图 |

### 语言与空状态

- 第一次访问根路径显示英语。简体路径为 `/zh-cn/`，繁体为 `/zh-hant/`，都位于项目路径之下。文档中的语言代码固定使用 `en`、`zh-Hans`、`zh-Hant`。繁体界面按简体字形转换，不另改地区用词。
- 地球菜单保存主动选择。直接打开中文地址、英文内页、带锚点的根地址或英文首页 `/?lang=en` 时，其明确地址优先。只有未指定语言的根入口会恢复偏好。关闭本地存储后，站点仍可通过链接切换。首次主题为深色，与操作系统配色无关。
- 新增内容只需要写原文一次。文章、笔记、研究、项目、讲义和其他详情页会有三种界面，正文不做自动翻译。文章用原文语言版本作规范网址，搜索只保留一份原文。固定页面提供三种语言互链及 `x-default`。顶部搜索也可用 Ctrl+K 或 ⌘K 打开，方向键移动，Enter 进入，Esc 关闭。搜索覆盖渲染后的正文和资料，不提取附件内部文字。
- 暂无材料时保留空列表或空文件。简历、学术成果、学术发表、教学等栏目会显示三语待更新状态。主页联系区显示 Email 和已配置的社交主页。页脚的更新日期取构建时间，时区为 UTC+8，页面重新构建时会刷新。每篇文章的修改日期另填。

### 更新教育经历

第一条记录用 `{university}`、`{major}` 和 `{enrolled}` 读取 `_data/profile.yml` 里的学校、专业和入学年月。页面会在中文专业名后加上“专业”或“專業”。修改状态时，编辑 `_data/education.yml` 的 `status` 以及可选的 `short_status`。

1. 打开 `_data/education.yml`，复制末尾从 `- school` 到 `end` 的五行模板，粘贴在文件末尾并删除每行开头的 `# `。每条记录的短横线都要顶格。
2. 分别填写学校、专业或学位、状态。每组文字依次填写英文、简体中文和繁体中文。新增记录的中文专业名请写全。
3. 按 `YYYY-MM` 填写 `start` 和 `end`。在读时省略 `end`，页面会显示“至今”。毕业时补上 `end` 并同步更新状态。切换个人简介中的就读学校前，先把旧记录里的花括号字段换成当时的实际内容。
4. 保存后，新记录会排在上一条下方，学校、专业、状态和时间按列对齐。窄屏优先显示 `short_program` 和 `short_status`，有 `short_school` 时校名使用简称，完整校名保留在提示中。过长的记录可在教育经历区域内横向滑动。

### 更新工作经历

首页的工作经历位于教育经历下方。打开 `_data/work.yml`，暂时留空时保留 `[]`，页面显示“敬请期待”。

1. 首次填写时删掉末尾的 `[]`，去掉示例四行开头的 `# `，保留缩进。
2. 在 `employer` 填单位，`role` 填职位。可用一种语言，也可按英文、简体、繁体的顺序填写三种语言。
3. 用 `YYYY-MM` 填写开始月份 `start` 和结束月份 `end`。仍在职时删掉 `end` 这一行，页面会显示“至今”。
4. 新增经历时从 `- employer` 开始复制一条记录。页面按文件里的顺序逐行显示。

### 例子一　补充学术兴趣

把 `_data/profile.yml` 中的 `interests: []` 改为三段真实文字。下面的方括号文字仅说明位置。

```yaml
interests:
  - "【英文内容】"
  - "【简体中文内容】"
  - "【繁體中文內容】"
```

简介中可引用 `{university}`、`{department}`、`{major}`、`{level}`。显示用姓名以 `name` 三个值为准，末尾中英文括号内的别名会自动使用强调样式。更新姓名时也同步 `_config.yml` 中的作者字段及分享图。英文专业名称目前采用 Mathematics and Applied Mathematics 的工作译法。

### 管理首页的社交链接

用 GitHub Desktop 打开仓库，在 `_data/social.yml` 中修改对应平台的完整 HTTPS 网址。保留双引号，清空为 `""` 即可隐藏。记录顺序就是网站上的图标顺序。改完保存后，只提交这一个文件即可更新账号。

在英文、简体和繁体首页分别检查。宽屏上图标位于邮箱旁，窄屏上位于邮箱下方。鼠标悬停或按 Tab 聚焦会出现平台名，点击在新标签页打开。图标保存在 `_includes/icon.liquid`，三语名称保存在 `_data/ui.yml`。页面无需载入第三方社交组件。

### 更换证件照

保留已经授权公开的照片。当前源照片为 `assets/img/证件照.jpg`，它不会复制到网页输出，但源仓库若公开，仓库里的原图仍可见。以后可以从站点目录外的文件生成成品。当前夜景版使用独立的网站图标，若只更换首页照片，执行下方前两行即可，不要执行后面的循环与 ICO 生成命令。以下示例使用 ImageMagick 7，并假设输入是正方形、人物居中。建议先预览 32 像素的裁切。

```bash
src="../portrait-source.jpg"
magick "$src" -auto-orient -strip -resize 800x800 -quality 93 assets/img/portrait.webp
for size in 16 32 48 180; do
  magick "$src" -auto-orient -strip -gravity center -crop 72%x72%+0+0 +repage -resize "${size}x${size}" "assets/img/portrait-${size}.png"
done
magick assets/img/portrait-48.png assets/img/portrait-32.png assets/img/portrait-16.png assets/img/favicon.ico
```

更换 `assets/img/share.png` 可以改变默认分享图，建议使用 1200 × 630 像素。当前图片仅含站点名称、姓名与线条图形。单篇封面优先于默认图。

## 2. 九类发布模板

`templates/` 仅用于复制，整目录均已排除。Markdown 的 `---` 之间是 YAML 头。新增 Markdown 时先留 `published: false`，改好标题、日期、语言及文件路径后改成 `true`。课程和相册条目同样支持该开关。资源及 CV 只添加准备好公开的条目。YAML 列表第一次填入记录时应**替换整行 `[]`**，以后将新记录追加到已有列表下。不要把两个顶层列表嵌在一起。

| 内容 | 从 templates/ 复制 | 发布位置 | 需要核对 |
| --- | --- | --- | --- |
| 学习笔记 | `note.md` | `_notes/slug.md` | `category`、`tags`、可选 `pdf`、`notebook`、`references` |
| 学术成果 | `research.md` | `_research/slug.md` | 简介、问题、方法、进展与可选附件 |
| 教学课程 | `courses.yml` | `_data/courses.yml` | 唯一 `slug`、学期、状态、习题课与答疑时间地点 |
| 习题课讲义 | `handout.md` | `_teachings/course-week.md` | `course` 必须对应一条已发布课程的 `slug` |
| 个人项目 | `project.md` | `_projects/slug.md` | 介绍、过程、成果、图片、技术栈及可选 GitHub 地址 |
| 个人随笔 | `writing.md` | `_posts/YYYY-MM-DD-slug.md` | 在 `category` 填文体。默认按 `date` 归档，可另填 `edited_on` 指定初次编辑日期 |
| 专题相册 | `albums.yml` | `_data/albums.yml` | 可选的公开地点、时间、标签、图片说明与高清路径 |
| 学术资源 | `resources.yml` | `_data/resources.yml` | 分类、标题、链接和说明 |
| 网页简历 | `cv.yml` | `_data/cv.yml` | 只加入已确认的栏目和条目 |

`slug` 使用小写英文字母、数字和短横线，站内同一集合中不重复。文章路径不含日期，因此不同日期的同名文章也要换一个短名。课程短名请避开 `handouts`。文章日期建议为 `YYYY-MM-DD`，修改时间用 `last_modified_at`。模板中的日期只为演示格式，发布前替换。未来日期的文章需到日期之后再触发一次构建。

### 例子二　写一篇笔记

```bash
cp templates/note.md _notes/your-topic.md
```

填写正文，按需要打开文件头中带 `#` 的可选字段，删掉示范段落。分类标识见下表，新增类别可在 `_data/taxonomy.yml` 的对应分组加入标识和三语名称。标签为自由填写的列表，如 `tags: [极限, 连续性]`。首篇内容发布后，列表出现分类和标签筛选。筛选同时满足两个条件。

| 位置 | 可用分类标识 |
| --- | --- |
| 个人随笔 | `prose` 散文、`poetry` 诗词、`others` 其他 |
| 学习笔记 | `analysis` 数学分析、`linear-algebra` 线性代数、`algebra` 抽象代数、`number-theory` 数论、`probability` 概率论、`ode` 常微分方程、`pde` 偏微分方程、`others` 其他 |
| 学术资源 | `books` 教材、`databases` 网站与数据库、`tools` 软件与计算工具、`courses` 学习资料与公开课程 |

### 例子三　课程与归档

1. 按 `courses.yml` 填入课程，给每次开课分配独立短名，如 `your-course-2026-fall`。设置 `status: current`。`tutorial` 与 `office` 均可写多组时间和地点。
2. 公告写入 `announcements`。`handouts` 可直接附 PDF，网页讲义则复制 `templates/handout.md`，将 `course` 设为同一个短名。独立页面和讲义列表会自动生成。
3. 习题写入 `exercises`，答案尚未公开时可省略 `solutions`。`links` 适合课程网站或校内资源。**不要把未公开的答案放入公开仓库或 assets 目录。** 隐藏入口不能限制文件访问。
4. 结课后只改 `status: archive`。原课程网址和相关讲义保持可用，下次开课另建一条记录。

### 用 Markdown 编写项目、随笔和其他内容

- `featured: true` 使项目进入首页。`stack` 为字符串列表，`images` 中每张图片需要 `src`、`alt`，可带 `title`、`caption` 和 `hd`。`github` 只在填写真实地址后显示。
- 文章的二级和三级标题自动生成目录。阅读时间按每分钟约 350 个汉字或 210 个英文词估算。上一篇、下一篇按同一集合的时间顺序生成，相关文章取同分类或共享标签的最多三条。可用专注按钮隐藏外围导航，再按按钮或 Esc 退出。
- 点击封面、独立正文图片或项目配图可放大。已带链接的正文图片保留原链接。分享按钮优先调用系统分享，再尝试复制当前链接，最后可手动复制。不会加载外部分享插件。
- 其他内容可用 `_extras/slug.md` 扩展。复制研究或文章模板，去掉不需字段，写入标题、日期、语言和正文即可。固定入口仍是 `/personal/others/`。
- 本人论文放在 `_bibliography/publications.bib`，首条有效记录发布后，学术发表页会自动显示。正文参考书目单独维护，避免将引用误当作本人发表。

## 3. 数学、文献和文件

### 数学公式与定理

用 `$x^2$` 写行内公式。独立公式使用成对的 `$$`。需编号时把 `equation` 或 `align` 放在块内，标签建议使用英文短名。

```latex
$$
\begin{equation}
  e^{i\pi}+1=0 \label{eq:euler}
\end{equation}
$$

见公式 $\eqref{eq:euler}$。
```

`definition`、`theorem`、`lemma`、`corollary`、`proof` 是五种 Liquid 环境。编号按本页各类型独立累计，证明末尾加方框。代码块使用三反引号并注明语言，Rouge 在构建时高亮。想展示 Liquid 原文时用 `{% raw %}` 和 `{% endraw %}` 包裹。

```liquid
{% theorem 可选标题 %}
这里写定理和 $a+b$。
{% endtheorem %}

{% proof %}
这里写证明。
{% endproof %}
```

在 `_bibliography/papers.bib` 添加真实 BibTeX 条目，在 Markdown 头设 `references: true`，正文用 `{% cite source-key %}` 引用对应键。文末按实际引用顺序列出条目。浏览器检查文内链接是否定位到文末，避免出现 `(missing reference)`。

### 附件和链接

在 YAML 中填写从站点根开始的路径，例如 `pdf: /assets/files/handout.pdf`。模板会补项目路径。PDF 面板同时提供预览、新窗口打开与下载，移动端是否能内嵌浏览取决于浏览器的 PDF 阅读器。Markdown 内部链接也要经 Liquid 处理。

```liquid
![图形文字说明]({{ '/assets/files/diagram.svg' | relative_url }})
[本语言的学习笔记首页]({{ page.links.notes | relative_url }})
[下载讲义]({{ '/assets/files/handout.pdf' | relative_url }})
```

### TikZ 转为 SVG

本机安装提供 `standalone`、TikZ 和 `pdflatex` 的 TeX Live，以及含 `pdftocairo` 的 Poppler。使用单页、自包含的可信 TeX 源文件。下面的例子可保存在仓库外。

```latex
\documentclass[tikz,border=3pt]{standalone}
\begin{document}
\begin{tikzpicture}
\draw[->] (-1.5,0)--(1.5,0);
\draw[->] (0,-0.5)--(0,2);
\draw[blue,very thick,domain=-1.3:1.3] plot (\x,{\x*\x});
\end{tikzpicture}
\end{document}
```

```bash
bash bin/tikz ../diagram.tex assets/files/diagram.svg
```

插入上面的 Markdown 图片语法。检查线条在深浅色下的清晰度，黑色线条必要时可在 TeX 中添加白色底板。发布只需要 SVG。

### Jupyter Notebook

先在本地检查并保存单元格输出，移除私人路径、令牌和个人数据。可使用 Python 虚拟环境。

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install nbconvert==7.18.0 beautifulsoup4
python3 bin/notebook.py ../lesson.ipynb assets/files/lesson.html
```

笔记头写 `notebook: /assets/files/lesson.html`。转换器读取已保存结果，去除脚本和外部嵌入，网页通过沙箱展示。动态控件、在线运行和依赖 JavaScript 的交互图表不在静态预览范围内。需保证公式可交叉引用时请写进笔记正文。

## 4. 手动发布相册与隐私

```bash
bash bin/photo ../original.jpg album-name/frame-01
```

在项目根运行。脚本使用 ImageMagick 处理方向、转 sRGB、清理元数据，生成 `/assets/photos/album-name/frame-01.jpg` 和 `frame-01-hd.jpg`。网页图最长边 1600 像素，高清版按原几何尺寸重新编码。相同输出名会覆盖原文件，请先检查名称。不会添加水印。

- 将两条路径分别填入相册的 `src` 和 `hd`，封面可使用其中一张网页图。相册的 `tags` 用于主题，照片的 `location`、`date`、`caption` 由本人决定公开内容。每张图提供能描述画面的 `alt`。`width` 和 `height` 可填写网页图实际像素以稳定排版。
- 相册页提供专题与全部照片两种视图。点击图片进入占满窗口的看图模式，用左右键或触屏横扫翻页。支持原生全屏的浏览器会显示额外按钮。网页图默认正常加载，打开查看器才请求该张高清版本。版权声明只在网页上显示。
- “个人”栏目标题保持纯色背景。使用本节的 YAML 模板时，图片放在 `assets/photos/` 下。用投稿台导出的相册继续放在 `_pushes/`，不用再复制一份照片。
- 构建会对相册目录扫描常见 EXIF、XMP、IPTC 与文本元数据标记，发现风险会中止。原片存放在仓库以外。不要把未清理文件放入 `assets/files/` 绕开检查。此检查无法判断照片画面、文件名、历史提交或文字说明是否暴露位置。

## 5. 修改后的检查

```bash
JEKYLL_ENV=production bundle exec jekyll build --trace
bundle exec ruby test/check.rb
npm ci
npm run check
npx playwright install chromium firefox webkit
BROWSERS=chromium,firefox,webkit npm test
```

浏览器测试依赖 Playwright 及相应操作系统库。默认测试交付时的初始内容，新增真实内容、改姓名或改域名后可同步调整 `test/browser.cjs` 中的预期值。静态检查会检查内部链接、站点地图、结构化数据、语言地址、图片说明和模板泄漏，不请求外部站点。

### 空路径复测

```bash
JEKYLL_ENV=production bundle exec jekyll build --baseurl "" -d output/root
BASEURL="" bundle exec ruby test/check.rb output/root
BASEURL="" SITE_DIR=output/root npm test
```

### 独立测试站

首次需要 ImageMagick。该命令把九类模板组装成仅供测试的副本。已有 `output/fixture` 时，为避免覆盖，先将旧测试目录移出项目。实际发布只上传 `_site/`，绝不上传 `output/`。

```bash
bundle exec ruby test/fixture.rb
JEKYLL_ENV=production bundle exec jekyll build -s output/fixture -d output/rendered --config output/fixture/_config.yml
bundle exec ruby test/check.rb output/rendered
FIXTURE=1 BROWSERS=chromium,firefox,webkit npm test
```

独立测试会生成模拟附件、参考文献、合成色块及 Notebook HTML。若要验证真实导出程序，构建前可用本手册的转换命令写入 `output/fixture/assets/files/notebook.html` 和 `output/fixture/assets/files/diagram.svg`，并在测试笔记插入 SVG。模板、自测脚本、维护文档均不参加正式索引。

### 常见问题

| 现象 | 检查 |
| --- | --- |
| 样式丢失，导航后 404 | 核对域名及 `baseurl`，项目站不能省略仓库名 |
| 修改后列表没有显示 | 检查目录、`published`、日期、分类、YAML 缩进与空数组是否已替换 |
| 讲义构建失败 | 核对 `course` 是否对应一条已发布课程的 `slug` |
| 参考文献缺失 | 确认引用键、两份 BibTeX 文件和 `references: true` |
| 跳转到记忆的语言 | 使用英文首页 `/?lang=en` 或主动从地球菜单选择 English |
| 主题升级提示本地覆盖有变化 | 先用 `bundle exec al-folio upgrade overrides diff 文件路径` 阅读差异，核实后再执行 `bundle exec al-folio upgrade overrides accept 文件路径` |
