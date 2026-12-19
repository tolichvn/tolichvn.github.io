# Thêm phần hình nền màn hình khoá (thư mục Wall, phông, tranh) vào target App. Chạy sau "cap sync", trong thư mục ios/App.
require 'xcodeproj'
proj = Xcodeproj::Project.open('App.xcodeproj')
app = proj.targets.find { |t| t.name == 'App' } or abort 'KHONG_THAY_TARGET_APP'
app_grp = proj.main_group.children.find { |g| g.respond_to?(:path) && g.path == 'App' } || proj.main_group
if app.source_build_phase.files.any? { |f| f.file_ref && f.file_ref.path.to_s.end_with?('WallRender.swift') }
  puts 'WALL_DA_CO'; exit 0
end
grp = app_grp.new_group('Wall', 'Wall')
app.add_file_references(%w[WallData.swift WallRender.swift WallIntent.swift WallPlugin.swift].map { |f| grp.new_file(f) })
fg = app_grp.new_group('WallFonts', 'WallFonts')
app.add_resources(%w[lora-700.ttf bvp-500.ttf bvp-600.ttf bvp-700.ttf].map { |f| fg.new_file(f) })
art = app_grp.new_file('WallArt')
art.last_known_file_type = 'folder'
app.add_resources([art])
proj.save
puts 'WALL_DA_THEM'
