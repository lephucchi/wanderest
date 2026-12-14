# Cùng phát triển Wanderest

Wanderest là game đi cảnh 3D trên trình duyệt. Ưu tiên tự do đi bộ, ngắm mây trời, chọn góc và chụp ảnh ở bất cứ vị trí nào có thể đứng. Mọi nhiệm vụ, trồng trọt, xây nhà và chiến đấu đều là hoạt động phụ. Giữ các cảnh mở ngay từ đầu. Không dùng điểm, nhiệm vụ hay thời gian chờ để khóa cảnh hoặc máy ảnh. Giữ giao diện và hướng dẫn bằng tiếng Việt.

Khi thêm cảnh, kiểm tra bố cục ngang và dọc, góc nhìn lên trời, đi bộ, ảnh có và không có nhân vật, chuyển cảnh và tải lại. Đo FPS, số tam giác, lượt vẽ và độ phân giải nội bộ trên cùng thiết bị. Giữ riêng tọa độ của làng và điểm ngắm cảnh.

Đọc [bàn giao hiện tại](docs/performance-handoff.md) trước khi chọn việc. Với Mirrorlake, xem thêm [kiến trúc, điều khiển và tuyến thử Đảo Chuông](docs/mirrorlake-tempest.md).

## Chạy từ bản sao mới

Dùng Node.js 22 LTS trở lên với npm, Git và trình duyệt hỗ trợ WebGL 2. Từ thư mục chứa `package.json`, chạy lần lượt các lệnh sau. Trên PowerShell có thể dùng `npm.cmd` nếu chính sách máy chặn `npm.ps1`.

```sh
git clone https://github.com/lephucchi/wanderest.git
cd wanderest
npm ci
npm test
npm run build
npm start
```

Mở http://127.0.0.1:4173/ rồi nhấp vào cảnh để khóa chuột. Nhấn F để thả chuột. Máy chủ chỉ phục vụ tệp đã dựng. Sau khi sửa mã, chạy lại `npm run build` trong terminal thứ hai rồi tải lại trang.

## Chọn vị trí sửa

| Việc | Tệp chính | Điều cần giữ |
| --- | --- | --- |
| Đi cảnh, mây trời | `src/skies.js`, `src/travel.js` | Chỉ dựng cảnh đang xem, giải phóng tài nguyên khi chuyển cảnh. |
| Điều khiển, camera, giao diện | `src/game.js`, `src/page.html`, `src/views.js` | WASD điều khiển bước đi. E tương tác gần. M và G chỉ đánh dấu. Giữ I để xem góc thứ ba. |
| Trồng trọt, giao thương, xây nhà | `src/farm.js`, `src/progress.js`, `src/region.js` | Trừ vật liệu và trao thưởng đúng một lần. |
| Săn quái | `src/hunt.js`, `src/beast.js` | Tách luật chiến đấu khỏi dựng hình để có thể kiểm thử bằng Node. |
| Địa hình và va chạm | `src/physics.js`, `src/world.js`, `src/guide.js` | Giữ đường qua cầu và các địa điểm tiếp cận được. |
| Nhân vật, cảnh và ánh sáng | `src/actors.js`, `src/art.js`, `src/grove.js`, `src/valley.js`, `src/river.js`, `src/surfaces.js` | Dùng chung vật liệu, gộp lưới tĩnh và kiểm tra lượt vẽ. |
| Nghỉ cuối vụ | `src/rest.js`, `src/game.js` | Tạm dừng vườn, khôi phục đúng cảnh khi tải lại và giải phóng tài nguyên riêng khi thoát. |

## Quy ước triển khai

- Sửa mã nguồn trong `src/`. `build.mjs` đóng gói Three.js và tài nguyên thành `index.html` cùng `dist/index.html`. Khi thay đổi bản chơi, commit `index.html` đã dựng cùng mã nguồn. Thư mục `dist/` dành cho triển khai và được Git bỏ qua.
- Giữ bản chơi ngoại tuyến hoạt động khi chỉ sao chép `index.html`. Ghi nguồn, giấy phép và cách xử lý tài nguyên mới trong [README](README.md). Tránh đưa thông tin liên lạc nội bộ, khóa API hay dữ liệu người chơi vào repo công khai.
- Giữ khóa localStorage `nha-cuoi-suoi:v1` để người chơi cũ tiếp tục được. Thêm trường vào `fresh()`, kiểm tra giá trị trong `readSave()` và viết test cho bản lưu thiếu trường. Dùng hồ sơ trình duyệt riêng để thử xóa hoặc sửa bản lưu.
- Giữ phong cách JavaScript hiện tại với ES modules, nháy đơn và không thêm dấu chấm phẩy cuối dòng. Tách thay đổi định dạng lớn khỏi thay đổi tính năng.

## Kiểm tra trước khi mở pull request

Chạy `npm test` và `npm run build`. Thêm kiểm thử trong `tests/*.test.mjs` cho luật chơi thay đổi. Chọn các tình huống liên quan dưới đây để thử trong trình duyệt.

1. Đi khỏi vườn, nhấn E nhiều lần và kiểm tra nhân vật đứng yên. Dùng G, tự đi qua cầu rồi thử Q, đỡ bằng chuột phải và nhảy né bằng Space.
2. Thử lấy bánh răng khi chưa chọn săn. Kiểm tra Chúa Rễ chỉ mở giáp sau khi né hoặc đỡ thành công.
3. Bán hoặc tặng bí, chọn giờ nghỉ rồi tải lại trang. Xác nhận đúng cảnh, số vụ và phần thưởng. Kiểm tra mục Dừng chân trong sổ tay B không tăng vụ.
4. Với thay đổi đồ họa, so sánh trước và sau trên cùng thiết bị, kích thước cửa sổ, tuyến di chuyển và chế độ hình ảnh. Ghi FPS, các khung hình chậm và độ phân giải vẽ nội bộ. Xem thống kê trong phần tùy chỉnh khi con trỏ đã thả.

## Phối hợp

Ghi phạm vi và các tệp dự kiến sửa trên kế hoạch chung. Nếu cùng chạm tới `src/game.js`, thống nhất trước ai nối chức năng vào vòng lặp. Tạo nhánh riêng từ `main` đã cập nhật. Nếu chưa có quyền đẩy nhánh, dùng fork rồi gửi pull request về `lephucchi/wanderest`.

Trong pull request, ghi cách tái hiện, kết quả kiểm thử và phần chưa kiểm tra. Đính kèm ảnh khi thay đổi giao diện. Khi có xung đột ở `index.html`, hợp nhất mã nguồn trước rồi dựng lại tệp này.
