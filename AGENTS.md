# Jasper 个人站的维护约定

本仓库是基于 al-folio v1 的个人网站。所有命令在项目根目录执行。内容发布与部署步骤见 `MAINTENANCE_CN.md` 和 `DEPLOYMENT_CN.md`。

- 保留 `al_folio_core`、API v1、Tailwind 4.1.18、许可证和作者署名。使用主题包的默认布局及已编译的 Tailwind。个人站可按需覆盖局部模板，变更后用 `bundle exec al-folio upgrade overrides audit` 检查，核对差异再确认。
- 统一维护 `_data/ui.yml` 的三语标签和 `_data/navigation.yml` 的路由。站内资源用 `relative_url`，SEO 用 `absolute_url`。主题插件要同步维护 Gemfile 和 _config.yml。
- 不补写未提供的个人经历、论文、课程及作品。无内容的栏目保留空状态。隐私设置默认不启用评论、访客统计和外部数据源。
- 测试用内容仅在 `output/` 下生成。不要提交缓存、原始摄影素材、凭据或构建目录。修改后运行生产构建、`bundle exec ruby test/check.rb`、`npm run check` 和适用的浏览器测试。
- 未经站主授权，不执行推送、远端配置变更或部署。
