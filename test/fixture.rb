# frozen_string_literal: true
# 在独立子目录中试发布所有模板。目录在 _config.yml 的排除清单里。
require "fileutils"
require "yaml"
require "date"
require "tmpdir"
require "open3"
require "json"
include FileUtils
root = File.expand_path("..", __dir__)
Dir.chdir(root)
where = "output/fixture"
abort "请使用新的测试目录，或先移走旧 output/fixture" if File.exist?(where)
mkdir_p(where)
%w[_config.yml _data _plugins _pages _layouts _includes assets _bibliography robots.txt].each { |file| cp_r(file, where) }
%w[_research _projects _posts _teachings _notes _extras].each { |name| mkdir_p("#{where}/#{name}") }
def template(file)
  File.read("templates/#{file}").sub("published: false", "published: true")
end
def records(file)
  YAML.safe_load(template("#{file}.yml"), permitted_classes: [Date, Time])
end
def save(dir, file, value)
  File.write("#{dir}/_data/#{file}.yml", YAML.dump(value))
end

%w[cv resources].each { |name| save(where, name, records(name)) }
save(where, "quotes", ["", "  ", "测试摘句 A <tag> & B", "测试摘句 A <tag> & B", ["Sample line", "测试摘句二", "測試摘句二"]])
save(where, "work", [
  { "employer" => ["QA Lab", "测试单位", "測試單位"], "role" => ["Assistant", "测试职位", "測試職位"], "start" => "2025-09" },
  { "employer" => "QA Studio", "role" => "Intern", "start" => "2024-01", "end" => "2024-07" }
])
courses = records("courses")
save(where, "courses", courses + [courses.first.merge("slug" => "previous", "status" => "archive")])
albums = records("albums")
pictures = albums.first.fetch("photos")
pictures << pictures.first.merge("title" => "Photo 2", "src" => "/assets/photos/album/two.jpg", "hd" => "/assets/photos/album/two-hd.jpg")
save(where, "albums", albums)
tool = system("magick", "-version", out: File::NULL) ? "magick" : "convert"
Dir.mktmpdir do |tmp|
  [["one", "410x300"], ["two", "290x430"]].each do |name, size|
    image = "#{tmp}/#{name}.png"
    system(tool, "-size", size, "gradient:#da9faf-#191622", image, exception: true)
    system("bash", "#{root}/bin/photo", image, "album/#{name}", chdir: where, exception: true)
  end
end

# 有效的一页 PDF，仅供预览和下载测试，不引用外部文件。
pdf = +"%PDF-1.4\n"
objects = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Count 2 /Kids [3 0 R 5 0 R] >>",
           "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 120 130] /Resources << >> /Contents 4 0 R >>"]
stream = "0.9 0.6 0.7 rg 10 10 100 110 re f\n"
objects << "<< /Length #{stream.bytesize} >>\nstream\n#{stream}endstream"
second = "BT /F1 12 Tf 12 60 Td (Page two) Tj ET\n"
objects << "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 120 130] /Resources << /Font << /F1 7 0 R >> >> /Contents 6 0 R >>"
objects << "<< /Length #{second.bytesize} >>\nstream\n#{second}endstream"
objects << "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
offsets = []
objects.each_with_index { |obj, i| offsets << pdf.bytesize; pdf << "#{i + 1} 0 obj\n#{obj}\nendobj\n" }
start = pdf.bytesize
pdf << "xref\n0 5\n0000000000 65535 f \n"
offsets.each { |offset| pdf << format("%010d 00000 n \n", offset) }
pdf << "trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n#{start}\n%%EOF\n"
%w[handout questions solutions].each { |n| File.binwrite("#{where}/assets/files/#{n}.pdf", pdf) }
File.write("#{where}/assets/files/notebook.html", '<!doctype html><html lang="en"><title>QA</title><body><pre>42</pre></body></html>')
File.write("#{where}/_bibliography/papers.bib", "@book{fixture, title={QA Reference}, author={Test, A.}, year={2000}}\n")
File.write("#{where}/_bibliography/publications.bib", "@book{fixturepub, title={QA Publications}, author={Test, B.}, year={2001}}\n")
File.write("#{where}/_notes/test.md", template("note.md").sub("# references:", "references:").sub("# pdf:", "pdf:")
  .sub("notes.pdf", "handout.pdf").sub("# notebook:", "notebook:").sub("【笔记标题】", "QA Mathematics") +
  "\n\n## Reference\n\n{% cite fixture %}\n\n![Curve]({{ '/assets/img/curves.svg' | relative_url }})\n")
File.write("#{where}/_notes/second.md", template("note.md").sub("analysis", "ode").sub("[极限, 连续性]", "[ODE]").sub("【笔记标题】", "QA ODE"))
File.write("#{where}/_research/test.md", template("research.md"))
File.write("#{where}/_teachings/test.md", template("handout.md").sub("# pdf:", "pdf:"))
File.write("#{where}/_extras/test.md", template("research.md").sub("【研究题目】", "QA extras"))
File.write("#{where}/_projects/test.md", template("project.md").sub("featured: false", "featured: true")
  .sub("stack: []", "stack: [Ruby, Jekyll]").sub("# github:", "github:").sub("OWNER/REPOSITORY", "alshedivat/al-folio")
  .gsub(/^# ( +-| +title| +alt| +caption|images:)/, '\1').sub("/assets/files/process.jpg", "/assets/photos/album/one.jpg"))
(1..3).each do |n|
  text = template("writing.md").sub("【文章标题】", "QA Essay #{n}").sub("2026-01-01", "2025-01-0#{n}")
      .sub("# cover:", "cover:").sub("/assets/files/cover.jpg", "/assets/photos/album/two.jpg")
      .sub("tags: []", "tags: [sample, essay]")
  text = text.sub("category: prose", ["", "category: poetry", "category: essays"][n - 1])
  text = text.sub("# edited_on: \"2025-12-31\"", "edited_on: \"2025-12-31\"\nuploaded_on: \"2028-05-01\"") if n == 3
  text += "\n\n## 测试小节\n\n固定原文 QA-searchable\n\n" + ("阅读进度测试。 " * 450)
  File.write("#{where}/_posts/2025-01-0#{n}-essay-#{n}.md", text)
end

# 投稿文件和附件仅写入 output/fixture。顺序刻意与公开显示的日期不同。
def push(where, slug, fields)
  dir = File.join(where, "_pushes", slug)
  mkdir_p(dir)
  info = { "published" => true, "title" => "QA #{slug}", "location" => ["Harbour", "港湾", "港灣"],
           "edited_on" => "2024-07-02", "uploaded_on" => "2025-08-09", "show_date" => "uploaded_on" }
  File.write("#{dir}/post.json", JSON.pretty_generate(info.merge(fields).compact))
  dir
end
%w[projects writings].each do |section|
  dir = push(where, "pdf-#{section}", "section" => section, "pdf" => "document.pdf",
             "edited_on" => (section == "writings" ? "2026-12-06" : "2024-07-02"),
             "uploaded_on" => (section == "writings" ? "2027-01-02" : "2025-08-09"),
             "show_date" => (section == "writings" ? "uploaded_on" : "edited_on"),
             "featured" => section == "projects", "category" => "travel", "description" => "QA PDF")
  cp("#{where}/assets/files/handout.pdf", dir + "/document.pdf")
end
{ "autumn-note" => ["2027-09-12", "2027-01-01"], "spring-note" => ["2027-04-08", "2027-03-04"] }.each do |slug, dates|
  dir = push(where, slug, "section" => "writings", "pdf" => "document.pdf", "uploaded_on" => dates.first,
             "category" => (slug == "spring-note" ? "prose" : "poetry"),
             "location" => (slug == "spring-note" ? "广州" : nil), "edited_on" => dates.last, "show_date" => "edited_on")
  cp("#{where}/assets/files/handout.pdf", dir + "/document.pdf")
end
dir = push(where, "photo-test", "section" => "photography", "uploaded_on" => "2025-09-28",
           "title" => ["QA Series", "测试图集", "測試圖集"], "description" => "QA photographs",
           # 第一个记录重复。另有两张不同的照片使用同一句配文，两张都须保留。
           "photos" => [1, 1, 2, 3, 4, 5, 6, 7, 8, 9].map { |n|
             { "src" => "p#{n}.jpg", "caption" => "Caption #{n == 3 ? 2 : n}", "alt" => "QA image #{n}" }
           },
           "afterword" => "First paragraph.\n\nSecond paragraph.\n<escaped> & punctuation.")
(1..9).each { |n| cp("#{where}/assets/photos/album/#{n.odd? ? 'one' : 'two'}.jpg", "#{dir}/p#{n}.jpg") }
dir = push(where, "unpublished", "published" => false)
File.binwrite(dir + "/draft.pdf", pdf)
puts "Fixture source: #{where}"
