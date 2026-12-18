# frozen_string_literal: true
require "date"
require "json"

module Jasper
  # 只有已发布记录中明确引用的文件进入成品，文章配置与草稿留在源码中。
  class PushFile < Jekyll::StaticFile
    def url
      "/assets/pushes/#{relative_path}"
    end
  end

  module Pushes
    PUSH_SECTIONS = %w[projects writings photography].freeze
    PHOTO_METADATA = /Exif\x00\x00|eXIf|EXIF|iTXt|zTXt|tEXt|XMP |xmpmeta|ns\.adobe\.com|Photoshop 3\.0|IPTC/n

    def load_pushes
      root = @site.in_source_dir("_pushes")
      return [] unless File.directory?(root)
      raise "投稿目录不能是符号链接" if File.symlink?(root)

      Dir.glob(File.join(root, "*", "post.json")).sort.filter_map do |filename|
        slug = File.basename(File.dirname(filename))
        begin
          raise "目录名请用小写字母、数字及短横线" unless slug.match?(/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/)
          raise "不能使用符号链接" if File.symlink?(File.dirname(filename)) || File.symlink?(filename)
          record = JSON.parse(File.read(filename, encoding: "bom|utf-8"))
          raise "请设置 published 为 true 或 false" unless [true, false].include?(record["published"])
          next unless record["published"]
          prepare_push(root, slug, record)
        rescue StandardError => e
          raise Jekyll::Errors::FatalException, "_pushes/#{slug}/post.json · #{e.message}"
        end
      end.sort_by { |row| [row["uploaded_on"], row["slug"]] }.reverse
    end

    def push_text(value, field, optional: false)
      return "" if optional && value.nil?
      valid = ->(s) { s.is_a?(String) && (optional || !s.strip.empty?) }
      return value if valid.call(value) || (value.is_a?(Array) && value.size == 3 && value.all?(&valid))
      raise "#{field} 请填写文字或英、简、繁三项文字"
    end

    # 和投稿台使用相同的兼容规则。旧稿没有分类时不猜测其文体。
    def essay_category(value)
      case value.to_s.strip.downcase
      when "prose", "essays", "散文", "随笔", "隨筆" then "prose"
      when "poetry", "诗词", "詩詞" then "poetry"
      else "others"
      end
    end

    # 单个地名在三语页面上保留原文。仅使用稿件明确提供的译名。
    def localized_location(value)
      return if value.nil? || value == []
      names = Array(push_text(value, "location", optional: true)).map { |s| s.gsub(/\A[[:space:]]+|[[:space:]]+\z/, "") }
      source = [names[1], names[2], names[0]].compact.find { |s| !s.empty? }
      return unless source
      return source unless value.is_a?(Array)
      names.map { |name| name.empty? ? source : name }
    end

    def push_date(value, field)
      unless value.is_a?(String) && value.match?(/\A\d{4}-\d{2}-\d{2}\z/) && Date.iso8601(value).iso8601 == value
        raise "#{field} 需要 YYYY-MM-DD 格式的日期"
      end
      value
    rescue Date::Error
      raise "#{field} 日期不存在"
    end

    def prepare_push(root, slug, raw)
      section = raw.fetch("section")
      raise "section 无效" unless PUSH_SECTIONS.include?(section)
      uploaded = push_date(raw["uploaded_on"], "uploaded_on")
      edited = push_date(raw["edited_on"], "edited_on")
      key = raw.fetch("show_date", "uploaded_on")
      raise "show_date 可选 uploaded_on 或 edited_on" unless %w[edited_on uploaded_on].include?(key)
      row = { "push" => true, "slug" => slug, "section" => section, "route" => "#{@nav.fetch(section)['path']}#{slug}/",
              "title" => push_text(raw["title"], "title"), "location" => localized_location(raw["location"]),
              "description" => push_text(raw["description"], "description", optional: true),
              "uploaded_on" => uploaded, "edited_on" => edited,
              "display_date" => key == "edited_on" ? edited : uploaded,
              "tags" => [], "featured" => section == "projects" && raw["featured"] == true }
      row["category"] = essay_category(raw["category"]) if section == "writings"
      if section == "photography"
        photos = raw["photos"]
        raise "相册需要至少一张照片" unless photos.is_a?(Array) && !photos.empty?
        row["afterword"] = push_text(raw["afterword"], "afterword", optional: true)
        row["photos"] = photos.map.with_index(1) do |photo, i|
          raise "第 #{i} 张照片需要包含 src 的对象" unless photo.is_a?(Hash)
          caption = push_text(photo["caption"], "照片 #{i} 的配文", optional: true)
          title = push_text(photo["title"], "照片 #{i} 的标题", optional: true)
          alt = photo["alt"] || [caption, title, row["title"]].find { |text| !text.empty? }
          image = { "src" => push_file(root, slug, photo["src"], :photo, "第 #{i} 张照片的 src"),
                    "alt" => push_text(alt, "照片 #{i} 的替代文字"),
                    "caption" => caption, "title" => title }
          if photo["hd"] && photo["hd"] != photo["src"]
            image["hd"] = push_file(root, slug, photo["hd"], :photo, "第 #{i} 张照片的 hd")
          end
          image
        end.uniq # 只合并同册中图片和文字都相同的记录，保留首次出现的顺序。
        row["cover"] = row["photos"].first["src"]
      else
        row["pdf"] = push_file(root, slug, raw["pdf"], :pdf)
      end
      row
    end

    def push_file(root, slug, name, kind, field = "pdf")
      pattern = kind == :pdf ? /\A[a-zA-Z0-9_-]+\.pdf\z/i : /\A[a-zA-Z0-9_-]+\.(?:jpe?g|webp|png)\z/i
      unless name.is_a?(String) && pattern.match?(name)
        hint = kind == :pdf ? "请检查 PDF 扩展名" : "请用 JPG、PNG 或 WebP，拍摄日期和地点请写入 caption"
        raise "#{field} 只填同目录下的文件名。#{hint}"
      end
      file = PushFile.new(@site, root, slug, name)
      @push_assets ||= {}
      return file.url if @push_assets[file.url]
      raise "#{field} 找不到文件或文件是链接 #{name}" unless File.file?(file.path) && !File.symlink?(file.path)
      if kind == :pdf
        raise "请检查 PDF 文件 #{name}" unless File.binread(file.path, 5) == "%PDF-"
      else
        bytes = File.binread(file.path)
        valid = case File.extname(name).downcase
                when ".webp" then bytes.start_with?("RIFF") && bytes[8, 4] == "WEBP"
                when ".png" then bytes.start_with?("\x89PNG\r\n\x1a\n".b)
                else bytes.start_with?("\xFF\xD8\xFF".b)
                end
        raise "#{field} 图片格式有误 #{name}" unless valid
        raise "#{field} 请先清理照片元数据 #{name}" if bytes.match?(PHOTO_METADATA)
      end
      file.data["sitemap"] = false
      @site.static_files << file
      @push_assets[file.url] = true
      file.url
    end

    # 随笔以初次编辑日期归档，项目和相册按上传日期排列。
    def essay_archive(rows)
      years = { "2027" => [], "2026" => [], "earlier" => [] }
      rows.each do |row|
        year = row.fetch("edited_on")[0, 4]
        key = year < "2026" ? "earlier" : year
        (years[key] ||= []) << row
      end
      years.keys.sort_by(&:to_i).reverse.map { |key| { "key" => key, "entries" => years[key] } }
    end

    def add_pushes
      @push_assets = {}
      pushes = load_pushes
      @data["albums"] = pushes.select { |p| p["section"] == "photography" } + @data.fetch("albums")
      %w[projects writings].each do |key|
        rows = @data["entries"].fetch(key)
        fresh = pushes.select { |p| p["section"] == key }
        fresh.each do |item|
          raise "网址与旧文章重复 #{item['route']}" if rows.any? { |r| r["route"] == item["route"] }
          variants(nil, item["route"], { "layout" => "dispatch", "record" => item, "section" => key })
        end
        @data["entries"][key] = (rows + fresh).sort_by do |r|
          date = key == "writings" ? r.fetch("edited_on") : (r["uploaded_on"] || r["date"].strftime("%F"))
          [date, r["route"]]
        end.reverse
      end
      @data["essay_archive"] = essay_archive(@data["entries"].fetch("writings"))
    end
  end
end
