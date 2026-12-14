# Wanderest · Bàn giao ngày 14/12/2026

[Chơi trên production](https://wanderest.vercel.app/) · [Cách chơi](../README.md) · [Quy ước](../AGENTS.md) · [Prompt cho phiên mới](#prompt)

## Điểm bắt đầu

Mốc game [395422e](https://github.com/lephucchi/wanderest/commit/395422e2877114bf58f9442111bf1c850db84f4a) gồm các thay đổi #4–#8. Sau phát hành, tạo nhánh từ main mới nhất. Kiểm tra git status, git fetch origin và gh pr list trước khi sửa. Giữ nguyên thay đổi của người khác.

| Phạm vi | Nơi đọc |
|---|---|
| Đảo Chuông, mưa, âm thanh, phép và số đo mới nhất | [Mirrorlake mở rộng](mirrorlake-tempest.md) |
| Chèo, thả trôi, phản chiếu, chụp ảnh | [Mirrorlake](mirrorlake.md) |
| Đồng Hoa Gió, Rừng Đom Đóm và ánh sáng | [Hai đường mòn](wind-trails.md) |
| Thung lũng, cây cối, xoay camera | [Đo thời gian khung hình](valley-frame-pacing.md) |

## Việc tiếp theo

1. Tái hiện khung chậm gần 100 ms khi tung phép. Đo riêng lần đầu và khi lặp lại, ghi trace CPU, biên dịch shader và cấp phát trước khi kết luận nguyên nhân. Đọc src/lake-effects.js, src/lake-audio.js và vòng lặp trong src/game.js.
2. Đo trên điện thoại yếu thật ở cả hai hướng màn hình. Mục tiêu 30 FPS tương ứng 33,3 ms mỗi khung. SwiftShader chỉ là phép đo bổ sung. Thử tai nghe và loa thật với mưa, chèo, chuông, tắt tiếng và đổi tab.
3. Thử phiên dài đổi hồ ↔ Đỉnh Biển Mây. Theo dõi bộ nhớ JS, nguồn âm và renderer.info. Ba vòng hiện tại ổn định nhưng chưa đủ kết luận về rò rỉ.
4. Sau khi đo, có thể thử phép tạo cảnh như cầu băng hoặc hoa nở. Giữ mọi cảnh mở và cho phép tự do chụp ảnh.

## Kiểm tra bản phát hành

- Mở O → Mirrorlake, bật loa, T chuyển bình minh, V bật mưa, E hướng về bến, W chèo, E lên đảo. Tải lại và kiểm tra vị trí, thời tiết, sau đó trở lại thuyền. Giữ khóa lưu nha-cuoi-suoi:v1. Chỉ thử dữ liệu cũ trong hồ sơ riêng.
- Thử 2 rồi 3 cùng vị trí, chờ cảnh phục hồi. Thử K chụp ảnh có và không có nhân vật, U ẩn giao diện. Kiểm tra bản web và tệp index.html ngoại tuyến. Thử lại thung lũng và các đường mòn.
- Chạy npm test, npm run build và git diff --check. Mốc hiện tại có 73 bài kiểm thử. Khi sửa game, commit index.html cùng mã nguồn.
- [Workflow](../.github/workflows/wanderest.yml) chạy Preview khi push feature/**. PR vào main chạy verify. Push main triển khai production và so sánh HTML công khai với artifact. Xem gh run list --branch main và đối chiếu headSha với git rev-parse origin/main. Nếu sai, kiểm tra bước thất bại trước khi thử lại. Không đưa log chứa thông tin xác thực lên repo.

## Đo lại trên cùng máy

1. Đọc [AGENTS.md](../AGENTS.md) và [README.md](../README.md). Dùng Node.js 22 trở lên. Chạy `npm ci`, `npm test`, `npm run build`, `npm start`. Mở http://127.0.0.1:4173/ bằng hồ sơ trình duyệt thử riêng. Dựng lại sau mỗi lần sửa.
2. Dùng cùng trình duyệt, GPU, kích thước cửa sổ, tỉ lệ điểm ảnh và chế độ hình ảnh. Với hồ sơ sạch, nhấn O chọn Thung lũng Hổ Phách. Để lặp lại cách khởi tạo cũ, trong hồ sơ thử riêng có thể đặt khóa `nha-cuoi-suoi:v1` thành `{"trip":{"place":0}}` trước khi tải game. Giữ nguyên dữ liệu thật của người chơi.
3. Chờ ít nhất 24 khung hình. Đo riêng 4 giây đứng ở vườn, 4 giây giữ W, thả W rồi kéo nhìn lên và đo thêm 4 giây. Ghi tọa độ, hướng nhìn cuối đoạn và lưu ảnh. Chạy ít nhất 3 lần mỗi bản, báo trung vị từng đoạn. Đo chi phí lần đầu vào làng riêng.
4. Trong mỗi vùng trời, giữ W 1,7 giây rồi đứng ngắm 1,8 giây. Thử thêm xoay máy và chuyển qua lại giữa các cảnh để tìm khựng khi tải tài nguyên.
5. Dùng Performance trong DevTools hoặc Playwright để ghi khoảng cách giữa hai lần gọi requestAnimationFrame liên tiếp. Tính FPS bằng 1.000 chia thời gian trung bình mỗi khung tính bằng ms. Sắp xếp các khoảng theo thứ tự tăng dần để lấy phân vị 95. Ghi cả số khung vượt 50 ms, lượt vẽ, tam giác và kích thước bộ đệm. Đọc renderer.info.render sau khi vẽ xong và trước lần reset kế tiếp. Loại thời gian mở menu, chụp màn hình và tab bị ẩn khỏi mẫu đi bộ.
6. Nếu Tự động đổi độ phân giải khác nhau giữa hai bản, đo thêm một lượt ở Tiết kiệm với cùng kích thước bộ đệm. So sánh ảnh cạnh nhau để phát hiện mất chi tiết, bóng nhấp nháy hoặc vật thể biến mất ở rìa.


## Prompt

```text
Tiếp tục Wanderest từ main mới nhất. Đọc AGENTS.md, README.md, docs/performance-handoff.md, docs/mirrorlake-tempest.md và workflow. Kiểm tra nhánh, PR và thay đổi cục bộ rồi tạo nhánh riêng. Ưu tiên điều tra khung chậm khi dùng phép dưới mưa ở Mirrorlake. Chơi thử và đo trước khi sửa, lặp lại cùng điều kiện ít nhất ba lần mỗi bản. Giữ ảnh chất lượng cao, lưu cũ và khả năng chơi offline. Báo cáo FPS, p95, khung chậm, độ phân giải thực, cấu hình và giới hạn. Chạy test, build, cập nhật tài liệu, commit, push và mở PR kèm Preview. Chỉ merge hoặc triển khai production khi có yêu cầu mới.
```
