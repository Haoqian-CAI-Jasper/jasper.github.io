# frozen_string_literal: true
# 可运行于本地与发布流程，不发送网络请求。
require "nokogiri"
require "yaml"
require "json"
require "uri"
require "pathname"

config = YAML.safe_load_file("_config.yml")
dest = Pathname.new(ARGV[0] || "_site").expand_path
base = ENV.fetch("BASEURL", config["baseurl"].to_s).delete_suffix("/")
host = config.fetch("url")
root = host + base
errors = []
pages = {}
refs = 0
failures = lambda { |name, msg| errors << "#{name}: #{msg}" }
index = JSON.parse((dest + "search.json").read)
sitemap = Nokogiri::XML((dest + "sitemap.xml").read) { |c| c.strict }.remove_namespaces!.xpath("//loc").map(&:text)
abort "Duplicate sitemap URLs" unless sitemap == sitemap.uniq
abort "Duplicate search URLs" unless index.map { |item| item["url"] }.uniq.size == index.size
paths = lambda do |url, origin|
  next unless url
  next if url.start_with?("mailto:", "data:", "tel:")
  if url.start_with?("https://", "http://")
    next unless url.start_with?(host + "/")
    url = url.delete_prefix(host)
  end
  url = url.split(/[?#]/, 2).first
  next origin if url.nil? || url.empty?
  if url.start_with?("/")
    unless url.start_with?(base + "/")
      failures.call(origin, "missing baseurl #{url}")
      next
    end
    path = dest + URI::DEFAULT_PARSER.unescape(url.delete_prefix(base + "/"))
  else
    path = origin.dirname + URI::DEFAULT_PARSER.unescape(url)
  end
  path = path.cleanpath
  path += "index.html" if path.directory?
  refs += 1
  failures.call(origin, "missing #{url}") unless path.file? && path.to_s.start_with?(dest.to_s + "/")
  path
end

dest.glob("**/*.html").each do |file|
  name = file.relative_path_from(dest).to_s
  next if name.start_with?("assets/")
  html = file.read
  doc = Nokogiri::HTML5(html)
  pages[file] = doc
  failures.call(name, "demo/private content") if html.match?(/Albert Einstein|al-folio\/publications|Write your biography|example_pdf|googletagmanager|giscus\.app|disqus\.com/)
  if ENV["CLEAN"] == "1" && html.match?(/QA (Essay|Mathematics|extras|Publications)|QA-searchable|【[^】]+】|example\.org|album-slug/)
    failures.call(name, "test or template content")
  end
  ids = doc.css("[id]").map { |n| n["id"] }
  failures.call(name, "duplicate id") unless ids.uniq.size == ids.size
  failures.call(name, "h1 / title") unless doc.css("h1").size == 1 && doc.at_css("title")&.text&.include?(config["title"])
  failures.call(name, "language") unless %w[en zh-Hans zh-Hant].include?(doc.at_css("html")["lang"])
  doc.css("img").each { |img| failures.call(name, "alt: #{img['src']}") if img["alt"].to_s.empty? }
  doc.css("iframe").each { |f| failures.call(name, "iframe title") if f["title"].to_s.empty? }
  doc.css("[aria-controls]").each { |e| failures.call(name, "aria-controls") unless ids.include?(e["aria-controls"]) }
  doc.css("[src],link[href],a[href]").each do |e|
    attr = e["src"] || e["href"]
    paths.call(attr, file)
    if attr.start_with?("#") && !ids.include?(URI::DEFAULT_PARSER.unescape(attr.delete_prefix("#")))
      failures.call(name, "missing fragment #{attr}")
    end
    if e["src"] && attr.match?(%r{\A(?:https?:)?//})
      failures.call(name, "external embedded asset #{attr}")
    end
  end
  next if name.end_with?("404.html")
  canonical = doc.at_css('link[rel="canonical"]')&.[]("href")
  own = root + "/" + name.delete_suffix("index.html")
  failures.call(name, "canonical") unless canonical&.start_with?(root + "/") && sitemap.include?(canonical)
  failures.call(name, "SEO mismatch") unless doc.at_css('meta[property="og:url"]')&.[]("content") == canonical
  paths.call(doc.at_css('meta[property="og:image"]')&.[]("content"), file)
  failures.call(name, "sharing metadata") unless doc.at_css('meta[name="twitter:card"]') && doc.at_css('meta[property="og:image"]')
  graph = JSON.parse(doc.at_css('script[type="application/ld+json"]').text).fetch("@graph")
  failures.call(name, "schema") unless graph.last["url"] == canonical && graph.first["@type"] == "WebSite"
  unless doc.at_css("article.article")
    alternate = doc.css("link[hreflang]").to_h { |e| [e["hreflang"], e["href"]] }
    failures.call(name, "hreflang") unless alternate.keys.sort == %w[en x-default zh-Hans zh-Hant] &&
      alternate["en"] == alternate["x-default"] && alternate[doc.at_css("html")["lang"]] == own
  end
  if canonical == own
    failures.call(name, "not indexed") unless index.any? { |row| root + row["url"] == own }
  end
end
index.each do |row|
  paths.call(base + row.fetch("url"), dest + "search.json")
  row.fetch("versions", nil)&.each_value { |url| paths.call(base + url, dest + "search.json") }
end
sitemap.each do |loc|
  failures.call(loc, "wrong host") unless loc.start_with?(root + "/")
  paths.call(loc, dest + "sitemap.xml")
end
dest.glob("assets/**/*.css").each do |file|
  file.read.scan(/url\(['"]?([^'")]+)['"]?\)/).flatten.each { |url| paths.call(url, file) unless url.start_with?("#") }
end
%w[templates test bin docs _pushes Gemfile _data README.md MAINTENANCE_CN.md DEPLOYMENT_CN.md CHANGELOG.md assets/img/证件照.jpg].each do |item|
  failures.call(item, "unexpected published file") if (dest + item).exist?
end
abort errors.uniq.join("\n") unless errors.empty?
puts "PASS · #{pages.size} HTML · #{index.size} search · #{sitemap.size} sitemap · #{refs} local references"
