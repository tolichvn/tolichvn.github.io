# Mã nguồn web Tờ Lịch Vạn Niên (tolichvannien.com)

Nhánh này chỉ để sao lưu mã nguồn. Web chạy từ nhánh `main` (bản đã dựng).

- Dựng web: `BASE=https://tolichvannien.com node build.js` → thư mục `dist/`
- `src/lunar.js`: tính âm lịch (thuật toán Hồ Ngọc Đức, múi giờ +7)
- `src/app.js`, `src/style.css`, `src/anh.js`: giao diện, công cụ tạo ảnh tờ lịch
- `src/art/`: tranh Đông Hồ (w00–w51 theo tuần, 4 mùa, Tết)
- `src/shop.json`: link mua lịch Shopee
- `art-plan/RULES.txt`: quy tắc vẽ tranh (NGHIÊM CẤM chữ Hán)
- `fanpage/`: ảnh đại diện, ảnh bìa fanpage
