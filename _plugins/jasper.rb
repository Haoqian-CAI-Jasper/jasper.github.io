# frozen_string_literal: true
require "nokogiri"
require "digest/sha2"
require "json"
require "cgi"
require "date"
require_relative "pushes"

# al-folio 的 default 布局仍负责页面外壳。这里集中生成路径、三语界面、内容索引。
module Jasper
  LANGS = {
    "en" => ["", "English", "en_US"],
    "zh-Hans" => ["/zh-cn", "简体中文", "zh_CN"],
    "zh-Hant" => ["/zh-hant", "繁體中文", "zh_TW"]
  }.freeze
  SECTIONS = {
    "notes" => "notes", "posts" => "writings", "projects" => "projects",
    "research" => "research", "teachings" => "teaching", "extras" => "others"
  }.freeze
  def self.local(value, lang)
    value.is_a?(Array) ? value.fetch(LANGS.keys.index(lang)) : value
  end

  module Filters
    def local(value, lang)
      Jasper.local(value, lang)
    end

    # 原文可在三个页面共用，也可为每个界面单独填写。
    def quote_lines(values, lang)
      Array(values).map { |line| Jasper.local(line, lang).to_s.gsub(/\A[[:space:]]+|[[:space:]]+\z/, "") }.reject(&:empty?).uniq
    end

    # 同名的 document.pdf 下载时采用作品标题，在磁盘上仍用原路径。
    def download_pdf_name(title, slug)
      name = title.to_s.strip.gsub(/[[:cntrl:]<>:"\\\/|?*]/, "_").sub(/\.pdf\z/i, "")
      name = name[0, 60].sub(/[. ]+\z/, "")
      name = slug if name.empty? || name.match?(/\A(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|\z)/i)
      "#{name}.pdf"
    end

    def display_name(value)
      CGI.escapeHTML(value).sub(/([（(][^()（）]+[）)])\z/, '<em>\1</em>')
    end

    def site_date(value, lang)
      d = Date.parse(value.to_s)
      lang == "en" ? d.strftime("%b %-d, %Y") : d.strftime("%Y年%-m月%-d日")
    end

    def safe_json(value)
      JSON.generate(value).gsub("<", "\\u003c").gsub(">", "\\u003e").gsub("&", "\\u0026")
    end
  end

  # 用 Liquid 块保护 Markdown 和公式，标题可省略。编号按页面、按类型分别计数。
  class Statement < Liquid::Block
    def initialize(tag, markup, tokens)
      super
      @kind = tag
      @title = markup.strip
    end

    def render(context)
      data = context.registers[:page]
      numbers = context.registers[:jasper_numbers] ||= Hash.new(0)
      number = numbers[@kind] += 1
      heading = (data["t"] || {})[@kind].to_s
      heading = "#{heading} #{number}" unless @kind == "proof"
      heading += " · #{CGI.escapeHTML(@title)}" unless @title.empty?
      md = context.registers[:site].find_converter_instance(Jekyll::Converters::Markdown)
      body = md.convert(super(context).strip)
      %(\n\n<aside class="statement #{@kind}" id="#{@kind}-#{number}"><strong>#{heading}</strong>#{body}</aside>\n\n)
    end
  end

  class Pages < Jekyll::Generator
    include Jasper::Pushes
    priority :high

    def generate(site)
      @site = site
      @data = site.data
      @nav = @data.fetch("navigation")
      @profile = @data.fetch("profile")
      @data["languages"] = LANGS
      # 样式和脚本按内容分别更新地址，避免旧缓存影响显示或交互。
      @data["jasper_css_version"] = Digest::SHA256.file(site.in_source_dir("assets/css/jasper.css")).hexdigest[0, 16]
      @data["jasper_js_version"] = Digest::SHA256.file(site.in_source_dir("assets/js/jasper.js")).hexdigest[0, 16]
      @data["top"] = %w[home academics personal teaching cv]
      @parents = {}
      @nav.each { |key, item| Array(item["children"]).each { |child| @parents[child] = key } }
      @ui = LANGS.keys.to_h do |lang|
        [lang, @data.fetch("ui").transform_values { |v| Jasper.local(v, lang) }]
      end
      @data["has_publications"] = File.read(site.in_source_dir("_bibliography/publications.bib")).match?(/^\s*@[a-z]+\s*[{(]/i)
      @data["resources"].each do |resource|
        @data["taxonomy"]["resources"].fetch(resource.fetch("category"))
      end
      inspect_photos
      generate_entries
      add_pushes
      # 固定页只维护一份。遍历副本，避免把刚加入的中文页再生成一遍。
      site.pages.dup.each do |page|
        next unless (key = page.data["section"])
        next if page.data["jasper"]
        route = key == "not_found" ? "/404.html" : @nav.fetch(key).fetch("path")
        variants(page, route, page.data.dup)
      end
      %w[courses albums].each do |type|
        section = type == "courses" ? "teaching" : "photography"
        records = @data.fetch(type).reject { |r| r["published"] == false }
        @data[type] = records
        raise "重复的 #{type} slug" unless records.map { |r| r["slug"] }.uniq.length == records.length
        records.each do |record|
          slug = record.fetch("slug")
          raise "无效的 slug: #{slug}" unless slug.match?(/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/)
          if type == "courses"
            raise "课程状态必须为 current 或 archive" unless %w[current archive].include?(record["status"])
          else
            record.fetch("photos").each do |photo|
              %w[src alt].each { |k| raise "相册 #{slug} 缺少 #{k}" if photo[k].to_s.strip.empty? }
            end
          end
          record["route"] = "#{@nav[section]['path']}#{slug}/"
          variants(nil, record["route"], { "layout" => type == "courses" ? "course" : "album",
                   "record" => record, "section" => section, "cover" => record["cover"] })
        end
      end
      @data["entries"]["teaching"].each do |item|
        raise "讲义没有对应课程: #{item['course']}" unless @data["courses"].any? { |r| r["slug"] == item["course"] }
      end
      index = Jekyll::PageWithoutAFile.new(site, site.source, "", "search.json")
      index.data.merge!("layout" => nil, "sitemap" => false, "jasper_index" => true)
      index.content = "[]"
      site.pages << index
    end

    # 照片以清理后的副本公开。拒绝带 EXIF、XMP 或 IPTC 元数据的文件，高清版同样检查。
    def inspect_photos
      Dir.glob(@site.in_source_dir("assets/photos/**/*")).each do |file|
        next unless File.file?(file)
        bytes = File.binread(file)
        if !file.match?(/\.(?:jpe?g|png|webp)\z/i) || bytes.match?(/Exif\x00\x00|eXIf|EXIF|iTXt|zTXt|tEXt|XMP |xmpmeta|ns\.adobe\.com|Photoshop 3\.0|IPTC/n)
          raise "请用 bin/photo 清理后再发布: #{file}"
        end
      end
      paths = [@profile["personal_cover"]]
      if @profile["personal_cover"] && Array(@profile["personal_cover_alt"]).compact.reject(&:empty?).empty?
        raise "请添加个人栏目的封面描述"
      end
      @data.fetch("albums").each do |album|
        next if album["published"] == false
        album["location"] = localized_location(album["location"])
        Array(album["photos"]).each { |photo| photo["location"] = localized_location(photo["location"]) }
        paths << album["cover"]
        Array(album["photos"]).each { |p| paths.push(p["src"], p["hd"]) }
      end
      paths.compact.each do |path|
        unless path.match?(%r{\A/assets/photos/[\w./-]+\.(jpe?g|png|webp)\z}i) && !path.include?("..") && File.file?(@site.in_source_dir(path))
          raise "请检查相册文件路径: #{path}"
        end
      end
    end

    def generate_entries
      @data["entries"] = {}
      SECTIONS.each do |collection, section|
        docs = @site.collections.fetch(collection).docs.select(&:write?)
        if section == "writings"
          docs.each do |doc|
            raw = doc.data["edited_on"]
            doc.data["edited_on"] = raw ? push_date(raw.to_s, "edited_on") : doc.date.strftime("%F")
          end
          docs = docs.sort_by { |doc| [doc.data["edited_on"], doc.url] }.reverse
        else
          docs = docs.sort_by(&:date).reverse
        end
        items = docs.map do |doc|
          data = doc.data
          data["category"] = essay_category(data["category"]) if section == "writings"
          if @data["taxonomy"].key?(section)
            raise "#{doc.path} 分类不存在" unless @data["taxonomy"][section].key?(data["category"])
          end
          row = data.slice("title", "description", "category", "featured", "tags", "course", "cover")
          row["edited_on"] = data["edited_on"] if section == "writings"
          row.merge("route" => doc.url, "date" => doc.date, "original_lang" => data.fetch("lang", "en"))
        end
        @data["entries"][section] = items
        docs.each_with_index do |doc, idx|
          row = items[idx]
          data = doc.data.dup
          text = doc.content.gsub(/<[^>]+>|\{%.*?%\}/m, " ")
          minutes = text.scan(/\p{Han}/).length / 350.0 + text.scan(/[[:alnum:]&&[^\p{Han}]]+/).length / 210.0
          data.merge!("layout" => "article", "section" => section, "original_lang" => row["original_lang"],
                      "minutes" => [1, minutes.ceil].max, "date" => doc.date, "older" => items[idx + 1],
                      "newer" => idx.positive? ? items[idx - 1] : nil)
          data["related"] = (items - [row]).select do |other|
            (row["category"] && other["category"] == row["category"]) || !(Array(row["tags"]) & Array(other["tags"])).empty?
          end.first(3)
          variants(doc, doc.url, data)
        end
      end
    end

    def variants(original, route, base)
      versions = LANGS.transform_values { |info| info.first + route }
      section = base.fetch("section")
      source_lang = base["original_lang"]
      canonical = source_lang && versions.fetch(source_lang)
      source = original&.content.to_s
      LANGS.each do |lang, (prefix, _label, locale)|
        # 文章的正文与标题保持原文。只收录一份正文，切换语言仍留在原文所在页。
        page = if original && lang == "en"
                 original
               else
                 p = Jekyll::PageWithoutAFile.new(@site, @site.source, versions[lang].delete_prefix("/").delete_suffix("/"),
                                                 "index.#{original ? original.extname.delete_prefix('.') : 'html'}")
                 p.content = source.dup
                 @site.pages << p
                 p
               end
        tr = @ui.fetch(lang)
        name = Jasper.local(@profile.fetch("name"), lang)
        title = base["record"] ? Jasper.local(base["record"].fetch("title"), lang) : (base["title"] || tr.fetch(section))
        links = @nav.transform_values { |v| prefix + v["path"] }
        profile = @profile.transform_values { |v| v.is_a?(Array) && v.empty? ? nil : Jasper.local(v, lang) }
        about = profile["bio"].gsub(/\{(major|university|department|level)\}/) { profile.fetch(Regexp.last_match(1)) }
        desc = base["description"] || (section == "home" ? about : "#{title} · #{name}")
        if base.dig("record", "push")
          summary = Jasper.local(base["record"]["description"], lang)
          desc = summary unless summary.empty?
        end
        data = base.merge("lang" => lang, "prefix" => prefix, "links" => links, "versions" => versions, "locale" => locale,
                          "route" => route, "t" => tr, "jasper" => true, "section" => section, "title" => title,
                          "profile" => profile, "bio" => about, "parent" => @parents[section],
                          "permalink" => versions[lang], "canonical" => canonical || versions[lang], "description" => desc)
        data["sitemap"] = false if section == "not_found" || (source_lang && source_lang != lang)
        if section == "personal"
          data["cover"] ||= profile["personal_cover"]
          data["cover_alt"] ||= profile["personal_cover_alt"]
        end
        data["cover_alt"] ||= title if data["cover"]
        data["schema"] = schema(data)
        page.data.merge!(data)
      end
    end

    def schema(data)
      root = @site.config["url"] + @site.config["baseurl"].to_s.sub(%r{/$}, "")
      home = root + "/"
      person = { "@type" => "Person", "@id" => home + "#person", "name" => @profile["name"].first,
                 "alternateName" => @profile["name"].drop(1), "image" => root + @profile["portrait"],
                 "affiliation" => { "@type" => "CollegeOrUniversity", "name" => @profile["university"].first } }
      type = case data["layout"]
             when "article", "dispatch" then data["section"] == "writings" ? "BlogPosting" : "Article"
             when "album" then "ImageGallery"
             when "about" then "ProfilePage"
             else "WebPage"
             end
      item = { "@type" => type, "url" => root + data["canonical"], "name" => data["title"],
               "inLanguage" => data["original_lang"] || data["lang"], "description" => data["description"],
               "isPartOf" => { "@id" => home + "#site" }, "author" => { "@id" => person["@id"] } }
      item["mainEntity"] = item["author"] if type == "ProfilePage"
      if data["layout"] == "article"
        item["headline"] = data["title"]
        item["datePublished"] = data["date"].strftime("%F")
        item["dateModified"] = (data["last_modified_at"] || data["date"]).to_s[0, 10]
      end
      if data["layout"] == "dispatch"
        item["encoding"] = { "@type" => "MediaObject", "contentUrl" => root + data["record"]["pdf"], "encodingFormat" => "application/pdf" }
      end
      item["image"] = root + (data["cover"] || @site.config["og_image"])
      { "@context" => "https://schema.org", "@graph" => [
        { "@type" => "WebSite", "@id" => home + "#site", "url" => home, "name" => @site.config["title"],
          "inLanguage" => LANGS.keys }, person, item
      ] }
    end
  end
end

Liquid::Template.register_filter(Jasper::Filters)
%w[definition theorem lemma corollary proof].each { |kind| Liquid::Template.register_tag(kind, Jasper::Statement) }

# 使用渲染后的正文生成静态搜索索引，排除导航、测试、模板和重复的界面版本。
Jekyll::Hooks.register :site, :post_render do |site|
  index = site.pages.find { |p| p.data["jasper_index"] }
  next unless index
  entries = (site.pages + site.documents).filter_map do |p|
    d = p.data
    next unless d["jasper"] && d["sitemap"] != false
    body = Nokogiri::HTML5(p.output).at_css('[role="main"]')
    # 列表摘要已经有独立作品页，阅读器的加载与报错文案也不属于正文。
    body.css("script,style,button,nav,[data-no-index],.post-row,.essay-archive a.entry,.document-reader,.document-bar").remove
    content = body.xpath(".//text()").map(&:text).join(" ").gsub(/\s+/, " ").strip
    { "title" => d["title"], "lang" => d["lang"], "text" => content, "url" => p.url, "route" => d["route"],
      "versions" => d["original_lang"] ? d["versions"] : nil, "section" => d["t"][d["section"]] }
  end
  index.output = JSON.generate(entries)
end
