# Mirrorlake · Bàn giao kỹ thuật

![Ảnh chụp từ máy ảnh trên hồ](mirrorlake-dusk.jpg)

## Thử trên trình duyệt

Mở index.html, nhấn O và chọn Mirrorlake. Giữ W, xoay bằng A/D, thử đi lùi với S rồi buông chèo. Thả neo bằng Space, tải lại trang rồi thử nhổ neo. Bấm I để chuyển góc nhìn hoặc G để ngắm chiều. Trong chế độ ngắm chiều, chạm màn hình hay nhấn G để trở lại. K mở máy ảnh. Thử ảnh phong cảnh, thêm người, đổi bố cục và lưu bằng Space. L vẫn mở điểm nghỉ cũ.

- `rowing.js` chia nhỏ bước vật lý, áp dụng lực chèo theo pha, lực cản và dòng chảy. Tại biên hồ chỉ loại bỏ vận tốc hướng ra ngoài. Chế độ giảm chuyển động tắt dòng chảy thụ động và dừng dao động máy ảnh.
- `mirrorlake.js` dựng thuyền, mái chèo, nhà sàn, rừng, núi, chim và mây bằng mã. Camera phản chiếu dưới mặt hồ vẽ vào bộ đệm riêng. Mặt nước lấy mẫu ảnh chiếu theo tọa độ thế giới, thêm nhiễu gợn sóng, vệt mái chèo và ánh mặt trời. Các lớp núi và nhà ở xa là phông cảnh, chưa thể cập bến. Mô hình lực và sóng phục vụ đi dạo, không mô phỏng thủy động lực học đầy đủ.
- Ở mức nhẹ, bộ đệm phản chiếu rộng 320 px, bình thường 640 px. Máy ảnh tăng tới 1280 px. Có thể dùng lại phản chiếu trong 320 hoặc 120 ms khi góc nhìn thay đổi ít. Mép ảnh dự phòng giúp hạn chế vệt kéo khi xoay. Phản chiếu người chỉ bật khi chụp toàn cảnh có người. Bộ đệm được giải phóng khi rời hồ.
- Góc xa khi chèo dùng chỉ mục thân 3.600 tam giác từ rig có sẵn cho cả hai dáng người. Tạo lại bằng `node npc-lod.mjs`. Ảnh dùng lưới gốc. Trên thiết bị hỗ trợ biên dịch shader song song, chuẩn bị vật liệu nhân vật lúc trình duyệt rảnh. Máy yếu vẫn có thể khựng ở lượt đầu bật I.
- Trạng thái neo và hướng mũi thuyền đi cùng tọa độ trong `trip`. Vận tốc được đặt lại sau tải trang. Chọn vùng khác sẽ thay thế địa điểm gần nhất. Không thay đổi vị trí làng hoặc sáu nốt nhạc.

## Đo trên hồ

Windows, Chromium 159 headless qua Playwright, WebGL2, DPR 1, 960×540, chế độ Tự động, mở HTML bằng file://. Một lượt cho mỗi thiết bị kết xuất. Hồ sơ thử bắt đầu ở (0,12), góc dọc 0,11 rad. Sau 36 khung, mỗi đoạn 3,5 giây gồm thả trôi, giữ W, buông W và xoay 360 độ theo thời gian, sau đó bật I. FPS từ khoảng cách giữa các requestAnimationFrame. p95 là mẫu thứ ⌈0,95 × N⌉ sau sắp xếp. Lượt vẽ và tam giác trung bình gồm các lượt phản chiếu. Kích thước là bộ đệm cuối đoạn.

| Kết xuất | Đoạn | FPS | p95 / tối đa (ms) | Lượt vẽ | Tam giác | Bộ đệm |
|---|---|---:|---|---:|---:|---|
| Iris Xe D3D11 | Trôi | 60 | 16,7 / 16,8 | 8,2 | 9.979 | 806×453 |
| Iris Xe D3D11 | Chèo | 60 | 16,8 / 16,8 | 8,4 | 10.300 | 883×496 |
| Iris Xe D3D11 | Xoay | 60 | 16,8 / 16,8 | 7,1 | 13.042 | 960×540 |
| Iris Xe D3D11 | Toàn cảnh | 58,30 | 16,8 / 83,3 | 24,9 | 33.752 | 960×540 |
| SwiftShader | Trôi | 47,21 | 33,4 / 50 | 8,2 | 9.825 | 552×311 |
| SwiftShader | Chèo | 59,43 | 16,7 / 33,3 | 8,3 | 10.093 | 591×332 |
| SwiftShader | Xoay | 56,02 | 33,3 / 33,4 | 7,1 | 13.153 | 629×354 |
| SwiftShader | Toàn cảnh | 44,36 | 33,4 / 233,4 | 24,5 | 33.121 | 629×354 |

Đo theo hai đường chạy tương ứng với hỗ trợ biên dịch song song của trình duyệt. SwiftShader kết xuất bằng CPU, không đại diện cho điện thoại thật. Có cảnh báo chờ ReadPixels. Chỉ mô phỏng cảm ứng 390×844. Sau hai vòng lần lượt qua hồ, bờ biển, đồng hoa, rừng, đỉnh mây, đèo và làng, mỗi lần về làng ghi nhận 134 hình học, 33 texture, 31 chương trình. Khi vào lại hồ là 142 / 34 / 39. Không ghi nhận lỗi WebGL. Chưa đo chơi dài hạn.

## Các cảnh cũ

Mũi Đèn Đỏ lấy mẫu cùng trường mây và hướng trôi với bầu trời, thay đổi theo sóng và hướng nhìn. Cách này không phản chiếu hình học ngọn hải đăng. Ở làng, lưới bí đặt cạnh nhà, vụn đất và hoa cửa sổ được giảm chi tiết khi đi ở cấu hình nhẹ. Cỏ giữ gió và màu chân lá, bỏ chiếu sáng từng điểm ảnh ở mức thấp nhất. Máy ảnh khôi phục chi tiết.

So với `d9dd84b` của PR #6, hai lượt SwiftShader theo [lộ trình làng](valley-frame-pacing.md) gồm đứng, đi, ngước, xoay, mỗi đoạn 4 giây. Lượt đầu thử bản cũ rồi bản mới, lượt sau đảo thứ tự. Cả hai bản đạt bộ đệm 480×270 cuối mỗi đoạn.

| Tình huống | FPS trước (hai lượt) | FPS sau (hai lượt) | p95 trước → sau (ms) |
|---|---|---|---|
| Vườn | 22,07 / 20,58 | 22,66 / 22,16 | 83,4 / 83,4 → 83,4 / 83,3 |
| Đi | 30,50 / 28,63 | 30,62 / 29,63 | 50,1 / 50,1 → 50 / 50 |
| Ngước | 45,87 / 44,82 | 44,07 / 45,31 | 33,4 / 33,4 → 33,4 / 33,4 |
| Xoay | 32,86 / 29,13 | 28,13 / 28,27 | 50 / 50,1 → 50,1 / 50,1 |

Vườn giảm từ 111.876 xuống 101.582 tam giác mỗi khung, cùng 104 lượt vẽ. Tốc độ trung bình khi xoay giảm dù p95 gần như giữ nguyên. Chưa đạt 30 FPS ổn định trong làng. Nên đo riêng cập nhật chỉ mục và thời gian chờ GPU khi xoay trên máy cấu hình thấp thật trước khi mở rộng làng.
