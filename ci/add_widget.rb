# Thêm phần widget (LichWidget) vào dự án Xcode. Chạy sau "cap sync", trong thư mục ios/App.
require 'xcodeproj'
proj = Xcodeproj::Project.open('App.xcodeproj')
app = proj.targets.find { |t| t.name == 'App' } or abort 'KHONG_THAY_TARGET_APP'
# Khai báo lý do dùng kho cài đặt của máy (UserDefaults, phần Preferences dùng để giữ dữ liệu), Apple bắt buộc khi gửi duyệt
app_grp = proj.main_group.children.find { |g| g.respond_to?(:path) && g.path == 'App' } || proj.main_group
unless app.resources_build_phase.files.any? { |f| f.file_ref && f.file_ref.path.to_s.end_with?('PrivacyInfo.xcprivacy') }
  app.add_resources([app_grp.new_file('PrivacyInfo.xcprivacy')])
  proj.save
  puts 'PRIVACY_DA_THEM'
end
if proj.targets.any? { |t| t.name == 'LichWidget' }
  puts 'WIDGET_DA_CO'; exit 0
end
w = proj.new_target(:app_extension, 'LichWidget', :ios, '16.0')
# Bỏ Foundation.framework mà công cụ tự thêm (đường dẫn tới bộ SDK cũ, không cần vì Swift tự liên kết)
w.frameworks_build_phase.files.to_a.each { |bf| ref = bf.file_ref; w.frameworks_build_phase.remove_build_file(bf); ref.remove_from_project if ref }
grp = proj.main_group.new_group('LichWidget', '../LichWidget')
%w[LichWidget.swift LunarData.swift].each { |f| w.add_file_references([grp.new_file(f)]) }
grp.new_file('Info.plist')
app_ver = app.build_configurations.first.build_settings['MARKETING_VERSION'] || '1.0'
w.build_configurations.each do |c|
  s = c.build_settings
  s['PRODUCT_BUNDLE_IDENTIFIER'] = 'com.tolichvannien.app.widget'
  s['PRODUCT_NAME'] = '$(TARGET_NAME)'
  s['INFOPLIST_FILE'] = '../LichWidget/Info.plist'
  s['GENERATE_INFOPLIST_FILE'] = 'NO'
  s['SWIFT_VERSION'] = '5.0'
  s['MARKETING_VERSION'] = app_ver
  s['CURRENT_PROJECT_VERSION'] = '1'
  s['IPHONEOS_DEPLOYMENT_TARGET'] = '16.0'
  s['TARGETED_DEVICE_FAMILY'] = '1'
  s['CODE_SIGN_STYLE'] = 'Automatic'
  s['SKIP_INSTALL'] = 'YES'
  s['APPLICATION_EXTENSION_API_ONLY'] = 'YES'
  s['LD_RUNPATH_SEARCH_PATHS'] = ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks']
  s['DEVELOPMENT_TEAM'] = ENV['APPLE_TEAM_ID'] if ENV['APPLE_TEAM_ID']
end
app.add_dependency(w)
embed = app.new_copy_files_build_phase('Embed Foundation Extensions')
embed.symbol_dst_subfolder_spec = :plug_ins
bf = embed.add_file_reference(w.product_reference)
bf.settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }
proj.save
puts 'WIDGET_DA_THEM'
