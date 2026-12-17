# 部署与回滚

本交付为本地修改版。没有修改 GitHub 仓库、Pages 设置、DNS、Actions 或邮件偏好。以下步骤供站主决定发布时执行。工作流仅在推送到指定默认分支或手动运行后才会部署。

## 更新已有网站

使用本次增量包或发布新投稿时，按[中文维护手册](MAINTENANCE_CN.md)第一节操作即可。已有仓库请保留 .git。下文的首次整包替换流程只适用于初次部署。

## Windows 首次发布，使用 GitHub Desktop

先确认用的是修订包。本文包含本节，且 `.github/workflows/deploy.yml` 中为 `ruby-version: "3.3"`。GitHub 会自动安装 Ruby 3.3 系列的可用补丁版本。仅发布时本机无需安装 Ruby、Jekyll 或 Node.js。下面与第 3 节命令行方案二选一。

1. **准备本地副本。** 将压缩包解压到一个新文件夹。登录 [GitHub Desktop](https://desktop.github.com/)，选 **File → Clone repository → URL**，输入 `https://github.com/Haoqian-CAI-Jasper/jasper.github.io`，选另一个全新的本地目录，点击 **Clone**。切换到 `main`，检查 **History** 中最新提交。若与原始版本 `e322ec2` 不同，先保留新增的真实资料和配置。
2. **完整替换模板。** 选 **Repository → Show in Explorer**。在资源管理器开启“显示隐藏的项目”。仅在刚刚克隆的目录中操作，保留隐藏的 **.git** 目录，其余旧文件和目录全部移到仓库外的备份文件夹。把解压后 `jasper-website` 里面的所有内容复制过来。此时 `.git`、`.github`、`_config.yml` 和 `Gemfile` 应该在同一层。若找不到 `.git`，先检查是否打开了正确的目录。避免仅覆盖同名文件，否则旧的示例页面和工作流会保留下来。
3. **检查并一次提交。** 回到 Desktop → Changes，检查删除清单里没有要保留的个人文件。确认 `.github/workflows/` 里仅有 `deploy.yml`，主页邮箱和证件照可公开，且未混入压缩包或备份。Summary 输入 `Publish Jasper's personal website`。点 **Commit to main** 将修改存到本地。确定要更新 GitHub 时，点一次 **Push origin**。
4. **先等构建。** 打开 [Actions](https://github.com/Haoqian-CAI-Jasper/jasper.github.io/actions/workflows/deploy.yml) 看刚推送的那次 **Deploy site**。旧提交的失败记录不会自动消失。新记录变绿后，确认出现 `gh-pages` 分支。若出现红叉，点进第一个失败步骤，核对它的报错。重跑旧记录仍可能使用旧配置。
5. **启用站点。** 打开 [Settings → Pages](https://github.com/Haoqian-CAI-Jasper/jasper.github.io/settings/pages)，选择 **Deploy from a branch → gh-pages → / (root) → Save**。等 Pages 的部署完成，再通过 **Visit site** 查看网页。无自定义域名时预期网址见第 1 节。

如果在第 4 步看到 `Unavailable version 3.3.5`，核对刚推送的 `main` 分支工作流是否已经改为 `ruby-version: "3.3"`，并确认查看的是新提交。参见 [ruby/setup-ruby 的版本说明](https://github.com/ruby/setup-ruby#supported-versions) 和 [GitHub Pages 官方发布源说明](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 1. 确认地址

当前配置按账号 `Haoqian-CAI-Jasper` 下的项目仓库 `jasper.github.io` 准备。假设该项目使用 GitHub Pages 的默认项目路径，预期首页为 [项目站地址](https://haoqian-cai-jasper.github.io/jasper.github.io/)。实际地址以仓库 Settings → Pages 显示的结果为准。

| 场景 | `_config.yml` 的 `url` | `baseurl` | 额外操作 |
| --- | --- | --- | --- |
| 维持当前项目仓库 | `https://haoqian-cai-jasper.github.io` | `/jasper.github.io` | 当前默认 |
| 改为账号主页仓库 | `https://haoqian-cai-jasper.github.io` | `""` | 仓库名改为 `Haoqian-CAI-Jasper.github.io`，更新本地 Git 地址 |
| 直接使用独立域名根目录 | `https://你的完整域名` | `""` | 按实际域名配置 Pages、DNS 和 CNAME |
| 域名下仍有子目录 | `https://你的完整域名` | `/实际子目录` | 保留真实访问路径 |

`url` 不加末尾斜线。非空的 `baseurl` 以斜线开头，末尾无斜线。域名和仓库路径不要重复写。英文首页为根路径，中文路径为其下的 `zh-cn/` 和 `zh-hant/`。站点地图使用 `sitemap.xml`，搜索使用 `search.json`。项目站的 `robots.txt` 位于子目录，搜索引擎通常读取主机根目录的规则，不能依靠子目录文件限制访问。

## 2. 先在本机确认

在解压后的 `jasper-website` 内按 [README](README.md) 安装依赖。用 [维护手册](MAINTENANCE_CN.md) 中的命令构建和自测。确保源代码目录里没有私人文件、未公开的试题答案或密钥。已公开邮箱和原包照片会进入源仓库。

```bash
JEKYLL_ENV=production bundle exec jekyll build --trace
bundle exec ruby test/check.rb
npm ci
npm run check
```

如使用根域名，另执行 `BASEURL="" npm test`。修改成其他子目录时，浏览器测试需要把 `BASEURL` 改为新前缀。站点源代码、文档、隐藏配置和模板放在默认分支，生成的网页由工作流推送至 `gh-pages`。不需要手动提交 `_site/`。

## 3. 首次整包替换，集中提交一次

**先核对远端有没有新改动。** 原始 GitHub ZIP 的归档标识为 `e322ec24ad1516d5f0fb01a4c964af814378fe84`。旧的示例页和工作流已清理，直接向旧文件夹覆盖会留下旧文件。以下方案在全新的临时目录中保留 Git 历史，再以修改版文件构造一个新快照。它会把新快照中缺失的旧文件列入删除清单，请在提交前逐项查看。

1. 在电脑上新建一个空目录，把本包解压到其中。确认目录里有 `jasper-website/_config.yml`。下列命令从同一个父目录执行，适用于 WSL2、Git Bash 或 macOS/Linux 的 Bash。Git 认证需要有权更新工作流文件，不要把访问令牌写进命令、网址或仓库。
2. 获取仓库历史并确认当前基线。这里的 `--no-checkout` 会创建只有 Git 历史的全新工作目录。不要在已有工作副本内执行。

```bash
git clone --no-checkout https://github.com/Haoqian-CAI-Jasper/jasper.github.io.git jasper-release
cd jasper-release
git branch --show-current
git rev-parse HEAD
git log -1 --oneline
```

若当前提交与基线不同，先查看 `git diff --name-status e322ec24ad1516d5f0fb01a4c964af814378fe84 HEAD`，将后续需要保留的真实改动合入修改版。若无法确认基线，可另行正常克隆到其他目录做对照。检查已有 `CNAME`、域名配置、本人添加的文件和自定义工作流。确认默认分支为 `main` 或 `master`，否则同步调整工作流的分支列表。

3. 复制整个目录的内容，包括点开头的隐藏文件。这里的 `/.` 不可改成 `/*`。操作前请确认使用的是刚解压的源码。不要把另一个 `.git` 目录复制进来。

```bash
git branch backup-before-jasper HEAD
cp -a ../jasper-website/. .
git add -A
git diff --cached --stat
git diff --cached --name-status
git diff --cached -- .github/workflows/deploy.yml _config.yml
git ls-files .github/workflows
```

只保留一条本站的 `deploy.yml`。确认 `.al-folio-overrides.yml`、`Gemfile.lock`、两份中文说明、模板和原始 LICENSE 在内，`_site`、`vendor`、`node_modules`、`output` 均未加入。新快照中不应有旧的 Einstein 页面、博客样例及旧工作流。若结果不符合预期，先停止发布，在本地调整文件后重新执行 `git add -A` 和检查。

4. 确认无误后执行一次提交和推送。

```bash
git commit -m "Personalize Jasper's multilingual al-folio website"
git push origin HEAD
```

若默认分支受保护，改在新分支提交，推送该分支后通过 Pull Request 合并。拒绝非快进推送时先拉取并合并新改动，避免强制覆盖。日常维护可正常克隆、修改、检查、提交和推送，无需反复执行首次整包替换。

## 4. 核对 GitHub Actions 和 Pages

- Actions → Deploy site 应显示当前提交。步骤依次为检出源码、配置 Ruby 和 Bundler、检查 JS 语法、生产构建、验证站内链接和 SEO、生成 `.nojekyll`、部署到 `gh-pages`。工作流沿用 JamesIves 的分支发布方式。
- 仓库需要允许 Actions 执行相关操作，令牌在该任务内需要 `contents: write` 以写入 `gh-pages`。如果组织策略或分支保护拒绝写入，检查失败步骤和策略。不需要把个人访问令牌提交到源码。
- 第一次成功生成 `gh-pages` 后，在 Settings → Pages → Build and deployment 选择 **Deploy from a branch**，分支为 `gh-pages`，目录为 `/ (root)`。已经使用该方式时不必重复调整。若原先选择其他发布源，先核对其差异。
- 等 Pages 显示实际地址，在无痕窗口检查英文深色首页、两个中文页面、返回英文、搜索、移动菜单和 CV。直接打开 `sitemap.xml`、`search.json` 和 `assets/img/favicon.ico` 验证路径。再检查页面源代码中的 `canonical` 和 `hreflang` 是否对应真实域名。
- 工作流只响应 `main` 或 `master` 中的默认分支和手动触发。仅改常规说明、模板时不会自动运行，Pull Request 和定时任务不触发本站部署。可在默认分支手动运行 **Run workflow**。GitHub 可能另行运行 Pages 自身的发布流程。工作流数量的调整不改变账号通知设置，也不能保证没有邮件。

## 5. 改域名

确认域名归属和 Pages 中的目标地址后，先依据上表修改 `url` 与 `baseurl`。在项目根新建 `CNAME` 文件，仅一行完整主机名，不含协议、斜线、路径和端口。用自己的真实主机名替换下方的示意值。

```text
www.example.org
```

在 Pages 的 Custom domain 中填同一主机名，按该页面的校验提示在域名服务商配置 DNS。子域名的 CNAME 目标只用账号主页主机名，不带项目路径。根域名记录以设置界面和服务商当时的说明为准。核验成功后再启用 HTTPS。重新构建，检查 `_site/CNAME` 和分享卡片的网址。

工作流清理发布分支时保留已有 `CNAME`，避免误删生效的域名。恢复 GitHub 默认域名时，需同步清理 Pages 的自定义域名、源分支和发布分支中不再使用的 `CNAME`，移除旧 DNS 指向，并在干净的输出目录重新构建。原包和本包默认均不提供专属域名。

## 6. 回滚

- **尚未推送**时可保留临时目录做对照，原有远端不会变化。首次替换前创建的 `backup-before-jasper` 是本地备份分支。
- **已经推送**时，在正常检出、没有未保存修改的工作副本中检查 `git log --oneline -8`，找到引入问题的那次提交。下方的 `COMMIT_ID` 换成该提交的实际哈希。

```bash
git pull --ff-only
git revert COMMIT_ID
git push origin HEAD
```

该方法新增一个回退提交并保留历史。若涉及合并提交或冲突，先确认主线和需要恢复的文件。回退整个首次个性化提交也会恢复旧示例和旧工作流，只想修复一页时可从已知正常的版本恢复特定文件后重新提交。回滚后检查 Actions、Pages、域名和三语路径。仓库设置与 DNS 需分别恢复。
