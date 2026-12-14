# Wanderest · Bàn giao tối ưu trải nghiệm đi cảnh

Bản Đảo Chuông trên nhánh `feature/mirrorlake-tempest` nối tiếp PR #7. Xem [thời tiết, âm thanh, phép và kiểm thử trên hồ](mirrorlake-tempest.md).

Bản Mirrorlake nối tiếp PR #6 trên nhánh `feature/mirrorlake`. Xem [cách kiểm tra thuyền, phản chiếu và số đo](mirrorlake.md).

Cập nhật trên nhánh `feature/wind-trails` nối tiếp PR #5. Xem [hai vùng mới, cách kiểm thử và các giới hạn về FPS](wind-trails.md).

**Tiếp nối PR #4** — Đọc [kết quả đo mới ở Thung lũng Hổ Phách](valley-frame-pacing.md) trước khi chọn việc tiếp theo. Các số đo và prompt bên dưới ghi lại mốc cũ. Khi tiếp tục, kiểm tra cả nhánh `feature/valley-frame-pacing` và trạng thái PR của nó trước khi chọn nhánh gốc.

Mốc mã nguồn là [88d1b68](https://github.com/lephucchi/wanderest/commit/88d1b684b152596a9118747ae7c12a366a45e5ee) trong [PR #4](https://github.com/lephucchi/wanderest/pull/4). Kiểm tra trạng thái PR trước khi chọn nhánh. [Prompt dùng cho phiên Codex mới](#prompt).

## Mục tiêu của người chơi

Người chơi có thể vào thẳng một cảnh, đi chậm, ngước nhìn mây trời, dừng ở bất cứ chỗ nào đứng được và chụp ảnh. Ưu tiên nhịp chuyển động đều khi xoay máy hoặc đổi hướng, đường chân trời đẹp và giao diện dễ ẩn. Giữ mọi cảnh mở sẵn. Nhiệm vụ, chiến đấu, xây dựng và làm vườn đều tùy chọn. Tránh thêm chỉ dẫn bắt buộc, điểm danh, thời gian chờ hay điều kiện mở máy ảnh.

## Việc cần làm trước

**Giảm khựng khi đi qua Thung lũng Hổ Phách.** Ở đoạn đi bộ, FPS trung bình tăng nhưng p95 vẫn khoảng 117 ms. Nghĩa là khoảng 5% khung hình còn mất từ 117 ms trở lên. Chưa xác định được nguyên nhân chính. Hãy đo trước khi chọn cách sửa.

| Đoạn thử | FPS | p95 (ms) | Tam giác trung bình | Lượt vẽ trung bình |
|---|---:|---:|---:|---:|
| Đứng ở vườn | 12,0 → 13,7 | 150 → 150 | 238.595 → 213.017 | 96 → 96 |
| Giữ W | 12,3 → 14,9 | 117 → 117 | 200.811 → 136.002 | 67 → 64 |
| Ngước lên trời | 17,0 → 26,3 | 83 → 67 | 169.935 → 70.744 | 41 → 40 |

Số liệu trên so sánh `0dc3430` → `88d1b68` trên Chromium dùng SwiftShader, cửa sổ 960×540, Tự động, bộ đệm vẽ cuối mỗi đoạn 480×270. Đây là mẫu ngắn dùng kết xuất phần mềm. Vị trí cuối đoạn W chênh khoảng 0,47 m. Cần đo lại bản gốc ngay trên máy dùng để sửa. Chưa có số đo GPU thật hoặc điện thoại thật.

| Vùng trời ở 88d1b68 | FPS xấp xỉ | Tam giác cuối mẫu | Lượt vẽ cuối mẫu | Chiều rộng bộ đệm cuối mẫu |
|---|---:|---:|---:|---:|
| Đỉnh Biển Mây | 60 | 27.440 | 12 | 629 px |
| Mũi Đèn Đỏ | 59 | 14.237 | 8 | 883 px |
| Đèo Cực Quang | 60 | 12.125 | 8 | 883 px |

Ở Đỉnh Biển Mây, gộp lưới khinh khí cầu đã giảm từ 30 xuống 12 lượt vẽ. Tuyết ở Đèo Cực Quang đã chuyển sang shader. Độ phân giải tự động thay đổi theo tải nên luôn ghi cả kích thước bộ đệm.

## Đo lại trên cùng máy

1. Đọc [AGENTS.md](../AGENTS.md) và [README.md](../README.md). Dùng Node.js 22 trở lên. Chạy `npm ci`, `npm test`, `npm run build`, `npm start`. Mở http://127.0.0.1:4173/ bằng hồ sơ trình duyệt thử riêng. Dựng lại sau mỗi lần sửa.
2. Dùng cùng trình duyệt, GPU, kích thước cửa sổ, tỉ lệ điểm ảnh và chế độ hình ảnh. Với hồ sơ sạch, nhấn O chọn Thung lũng Hổ Phách. Để lặp lại cách khởi tạo cũ, trong hồ sơ thử riêng có thể đặt khóa `nha-cuoi-suoi:v1` thành `{"trip":{"place":0}}` trước khi tải game. Giữ nguyên dữ liệu thật của người chơi.
3. Chờ ít nhất 24 khung hình. Đo riêng 4 giây đứng ở vườn, 4 giây giữ W, thả W rồi kéo nhìn lên và đo thêm 4 giây. Ghi tọa độ, hướng nhìn cuối đoạn và lưu ảnh. Chạy ít nhất 3 lần mỗi bản, báo trung vị từng đoạn. Đo chi phí lần đầu vào làng riêng.
4. Trong mỗi vùng trời, giữ W 1,7 giây rồi đứng ngắm 1,8 giây. Thử thêm xoay máy và chuyển qua lại giữa các cảnh để tìm khựng khi tải tài nguyên.
5. Dùng Performance trong DevTools hoặc Playwright để ghi khoảng cách giữa hai lần gọi requestAnimationFrame liên tiếp. Tính FPS bằng 1.000 chia thời gian trung bình mỗi khung tính bằng ms. Sắp xếp các khoảng theo thứ tự tăng dần để lấy phân vị 95. Ghi cả số khung vượt 50 ms, lượt vẽ, tam giác và kích thước bộ đệm. Đọc renderer.info.render sau khi vẽ xong và trước lần reset kế tiếp. Loại thời gian mở menu, chụp màn hình và tab bị ẩn khỏi mẫu đi bộ.
6. Nếu Tự động đổi độ phân giải khác nhau giữa hai bản, đo thêm một lượt ở Tiết kiệm với cùng kích thước bộ đệm. So sánh ảnh cạnh nhau để phát hiện mất chi tiết, bóng nhấp nháy hoặc vật thể biến mất ở rìa.

## Nơi đọc mã và giả thuyết cần kiểm tra

| Tệp | Điều đã có | Thử nghiệm tiếp theo |
|---|---|---|
| [game.js](../src/game.js), [scenery.js](../src/scenery.js) | frame, draw, drawView, resize và budget điều phối mô phỏng, hiển thị và tỉ lệ vẽ | Đo riêng step, cập nhật cảnh, đưa lệnh vẽ và lần đổi kích thước. Thời gian gọi renderer.render trên CPU không đại diện đầy đủ cho GPU. |
| [visibility.js](../src/visibility.js), [world.js](../src/world.js) | Gom tam giác tĩnh theo ô, chỉ cập nhật chỉ mục khi tập ô nhìn thấy thay đổi. Mỗi mức chi tiết có bộ nhớ đệm riêng. | Ghi thời gian chia ô lần đầu, số lần sao chép và lượng dữ liệu tải lên khi xoay. Kiểm tra đổi mức chi tiết và tam giác cắt ranh giới ô. |
| [river.js](../src/river.js), [grove.js](../src/grove.js), [actors.js](../src/actors.js) | Chi tiết cao giữ phản chiếu và bóng mềm. Tự động và Tiết kiệm dùng bóng sắc hơn. An được lọc theo góc nhìn khi phù hợp. | Đo riêng chi phí cây lá che nhau, bóng và hoạt ảnh. Tắt thử từng phần trong bản đo cục bộ rồi khôi phục. Giữ vật thể ngoài camera khi dựng bóng hoặc phản chiếu. |
| [skies.js](../src/skies.js), [travel.js](../src/travel.js) | Địa điểm 1–3 có tọa độ riêng. Địa điểm 0 là làng. | Theo dõi bộ nhớ và số tài nguyên sau nhiều lần đổi cảnh. Giữ mây, tuyết và khinh khí cầu chuyển động đều. |
| [game.js](../src/game.js), [page.html](../src/page.html) | photo, updateLens, updateFraming và snap điều khiển chụp ảnh | Nếu thao tác lưu gây khựng, đo riêng lần đổi độ phân giải, vẽ lại và mã hóa JPEG. Kiểm tra ảnh tải xuống trước và sau khi sửa. |

Mỗi giả thuyết cần một phép đo riêng. Ưu tiên thay đổi làm giảm p95 và số khung chậm khi đi bộ mà vẫn giữ bố cục, chất lượng ảnh và độ mượt của vùng trời. Nếu kết quả dao động nhiều, báo khoảng đo và phần chưa kết luận được.

## Kiểm tra trước khi bàn giao

- Dùng WASD và cần cảm ứng. Thử đi, dừng, xoay sát tường, nhìn lên, đổi cảnh bằng O và tải lại. Kiểm tra bản lưu cũ, vị trí làng và vị trí vùng trời.
- Thử cửa sổ 960×540 và 390×844. Nhấn K, thu phóng, bật Lưới ⅓, thêm hoặc ẩn người, chuyển trái, phải, giữa. U ẩn giao diện. Space lưu JPEG sạch. Esc trở lại đúng góc chơi. Thử thêm L để xác nhận cảnh hồ vẫn hoạt động.
- Thử cả ba chế độ hình ảnh. Soi cạnh màn hình, cây lay động, mặt nước và bóng. Đính kèm ảnh khi đổi giao diện. [Ảnh mẫu căn bố cục](photo-grid.jpg).
- Bổ sung kiểm thử phù hợp. Chạy `npm test`, `npm run build`, `cmp index.html dist/index.html` và `git diff --check`. Mốc này có 57 kiểm thử. Nếu sửa bản chơi, đưa `index.html` đã dựng vào commit cùng mã nguồn. Giữ khả năng mở riêng tệp này ngoại tuyến.
- Xem [workflow](../.github/workflows/wanderest.yml). Push nhánh feature để chạy CI và Preview. PR nhắm main chạy kiểm thử. Khi PR #4 còn mở, PR kế tiếp nhắm nhánh của #4 có thể chỉ có lượt chạy do push. Kiểm tra đúng SHA. Giữ kín thông tin xác thực và giá trị cấu hình triển khai.

## Prompt

Sao chép nguyên khối dưới đây cho Codex tiếp theo.

```text
Bạn phụ trách tối ưu Wanderest, game đi cảnh 3D chạy trên trình duyệt.
Repo https://github.com/lephucchi/wanderest
Hãy chơi thử, đo, sửa mã, kiểm thử và mở PR để tôi thử Preview.

Đọc AGENTS.md, README.md và docs/performance-handoff.md. Nếu main chưa có tài liệu, đọc tại nhánh feature/scenic-performance của PR #4. Kiểm tra git status, fetch origin, xem PR #4 và các thay đổi đang làm dở. Không ghi đè công việc người khác. Nếu #4 đã merge, tạo feature/valley-frame-pacing từ main mới nhất. Nếu #4 còn mở, tạo nhánh mới từ đầu nhánh #4 và mở PR phụ thuộc nhắm nhánh đó. Nếu #4 đóng mà chưa merge, kiểm tra những gì đã có trên main trước khi chọn phần cần kế thừa.

Mục tiêu là đi dạo thư thái, tự do ngắm mây trời và chụp ảnh ở mọi chỗ đứng được. Mọi nhiệm vụ đều phụ. Giữ tiếng Việt, các cảnh mở sẵn, bản lưu cũ và bản chơi ngoại tuyến.

Ưu tiên giảm khựng khi đi và xoay máy ở Thung lũng Hổ Phách. Đo lại bản gốc trên cùng thiết bị theo tài liệu, tìm nguyên nhân bằng profiler, thử từng thay đổi và triển khai phương án có số liệu tốt nhất. Đừng chỉ hạ độ phân giải, bỏ cảnh vật hoặc tối ưu FPS trung bình. Kiểm tra p95, khung trên 50 ms, tam giác, lượt vẽ, kích thước bộ đệm và ảnh so sánh. Giữ độ mượt cả ba vùng trời. Thử máy ảnh ngang và dọc, JPEG không có giao diện, đổi cảnh, tải lại và cả ba mức đồ họa.

Chạy test và build, cập nhật tài liệu kết quả, commit mã nguồn kèm index.html đã dựng nếu bản chơi thay đổi. Push nhánh riêng, mở PR, kiểm tra GitHub Actions và Vercel Preview. Gửi tôi link chơi thử, PR, bảng trước/sau, cấu hình đo và hạn chế còn lại. Không công khai secret hoặc ID triển khai. Chưa merge hay deploy production khi tôi chưa yêu cầu.
```
