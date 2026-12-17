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

    # 原有的单一地名也可匹配三语词表。手填的译名优先，空白地点不输出。
    def localized_location(value)
      return if value.nil? || value == []
      names = Array(push_text(value, "location", optional: true)).map { |s| s.gsub(/\A[[:space:]]+|[[:space:]]+\z/, "") }
      source = [names[1], names[2], names[0]].compact.find { |s| !s.empty? }
      return unless source

      @location_names ||= @data.fetch("locations", []).each_with_object({}) do |row, table|
        raise "地点词表每行需要英、简、繁三项文字" unless row.is_a?(Array) && row.size == 3 && row.all? { |s| s.is_a?(String) && !s.strip.empty? }
        row.each { |s| table[s.downcase] = row }
      end
      defaults = @location_names[source.downcase] || [source] * 3
      return defaults unless value.is_a?(Array)
      names.each_with_index.map { |name, i| name.empty? ? defaults[i] : name }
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
      if section == "photography"
        photos = raw["photos"]
        raise "相册需要至少一张照片" unless photos.is_a?(Array) && !photos.empty?
        row["afterword"] = push_text(raw["afterword"], "afterword", optional: true)
        row["photos"] = photos.map.with_index(1) do |photo, i|
          caption = push_text(photo["caption"], "照片 #{i} 的配文", optional: true)
          title = push_text(photo["title"], "照片 #{i} 的标题", optional: true)
          alt = photo["alt"] || [caption, title, row["title"]].find { |text| !text.empty? }
          image = { "src" => push_file(root, slug, photo["src"], :photo), "alt" => push_text(alt, "照片 #{i} 的替代文字"),
                    "caption" => caption, "title" => title }
          image["hd"] = push_file(root, slug, photo["hd"], :photo) if photo["hd"] && photo["hd"] != photo["src"]
          image
        end
        row["cover"] = row["photos"].first["src"]
      else
        row["pdf"] = push_file(root, slug, raw["pdf"], :pdf)
      end
      row
    end

    def push_file(root, slug, name, kind)
      pattern = kind == :pdf ? /\A[a-zA-Z0-9_-]+\.pdf\z/i : /\A[a-zA-Z0-9_-]+\.(?:jpe?g|webp|png)\z/i
      raise "附件只填本目录的文件名，请检查扩展名" unless name.is_a?(String) && pattern.match?(name)
      file = PushFile.new(@site, root, slug, name)
      raise "附件不存在或为链接 #{name}" unless File.file?(file.path) && !File.symlink?(file.path)
      if kind == :pdf
        raise "请检查 PDF 文件 #{name}" unless File.binread(file.path, 5) == "%PDF-"
      else
        bytes = File.binread(file.path)
        valid = case File.extname(name).downcase
                when ".webp" then bytes.start_with?("RIFF") && bytes[8, 4] == "WEBP"
                when ".png" then bytes.start_with?("\x89PNG\r\n\x1a\n".b)
                else bytes.start_with?("\xFF\xD8\xFF".b)
                end
        raise "请检查图片格式 #{name}" unless valid
        raise "请先清理照片元数据 #{name}" if bytes.match?(/Exif\x00\x00|eXIf|EXIF|iTXt|zTXt|tEXt|XMP |xmpmeta|ns\.adobe\.com|Photoshop 3\.0|IPTC/n)
      end
      @push_assets ||= {}
      unless @push_assets[file.url]
        file.data["sitemap"] = false
        @site.static_files << file
        @push_assets[file.url] = true
      end
      file.url
    end

    # 随笔以初次编辑日期归档。个人首页的最新投稿仍按上传日期排列。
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
      @data["recent_pushes"] = pushes.first(6)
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
