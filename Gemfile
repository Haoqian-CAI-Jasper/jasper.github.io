source "https://rubygems.org"

gem "jekyll"

group :jekyll_plugins do
  gem "jekyll-scholar"
  gem "jekyll-sitemap"
end

group :other_plugins do
  gem "observer"
  gem "nokogiri"
end

# 保持与 _config.yml 的插件清单同步。核心主题及其样式由原始 Gem 提供。
group :al_folio_plugins do
  gem "al_folio_core", "= 1.0.15"
  gem "al_folio_upgrade", "= 1.0.3"
  gem "al_rtl", "= 1.0.0"
  gem "al_math", "= 1.0.2"
end
