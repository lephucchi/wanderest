# Nhịp khung hình tại Thung lũng Hổ Phách

So sánh bản gốc `9698680` của PR #4 với nhánh `feature/valley-frame-pacing`. Mục tiêu là giữ góc nhìn và khung cảnh trong khi giảm lượng công việc mỗi khung. Tất cả địa điểm mở sẵn.

## Đo lại

Windows, Node 26.7.0, Chromium headless 159.0.8154.6 qua Playwright, cửa sổ 960×540, DPR 1. Dùng ANGLE D3D11 trên Intel Iris Xe và một lượt khảo sát riêng với ANGLE SwiftShader. SwiftShader kết xuất bằng CPU, không đại diện cho điện thoại hay GPU phổ thông.

Dùng bản HTML cục bộ đóng gói bằng esbuild, gắn bộ đo tạm ở đầu và cuối `frame` cho cả hai bản. Bản phát hành không chứa bộ đo. Khởi tạo localStorage của hồ sơ thử với `trip.place = 0` và `quality = 0` hoặc `1`. Sau 24 khung, đo liên tiếp bốn đoạn, mỗi đoạn 4 giây. Bắt đầu ở (−0,36; 3,85), yaw −0,196 rad. Đứng yên, giữ W, thả W và ngước 389 pixel, trả góc nhìn rồi xoay một vòng bằng `orbit` theo thời gian. Không mở menu hoặc chụp màn hình trong đoạn đo.

Mỗi ô là trung vị của ba lượt riêng cho mỗi bản, theo thứ tự **trước → sau**. FPS bằng 1000 chia trung bình khoảng thời gian giữa hai requestAnimationFrame. p95 lấy mẫu thứ ⌈0,95 × N⌉ trong dãy đã sắp xếp. Đếm khung vượt 50 ms với sai số làm tròn 0,01 ms. Tam giác và lượt vẽ lấy trung bình từ `renderer.info.render` sau khi dựng cảnh. Kích thước cuối đoạn là trung vị chung của hai bản. [Chi tiết từng lượt](valley-samples.json) có tọa độ, kích thước, cực đại và thời gian CPU.

## Intel Iris Xe ở chế độ Tự động

| Đoạn | FPS | p95 (ms) | Khung >50 ms | Lượt vẽ | Tam giác | Bộ đệm cuối |
|---|---:|---:|---:|---:|---:|---:|
| Đứng ở vườn | 60.0 → 60.0 | 16.8 → 16.7 | 0 → 0 | 96.0 → 100.0 | 212968 → 136727 | 714×401 |
| Giữ W | 60.0 → 60.0 | 16.7 → 16.7 | 0 → 0 | 61.6 → 64.1 | 131205 → 83731 | 791×444 |
| Nhìn lên | 60.0 → 59.8 | 16.7 → 16.7 | 0 → 0 | 41.0 → 41.0 | 80027 → 29549 | 867×488 |
| Xoay 360° | 60.0 → 60.0 | 16.7 → 16.7 | 0 → 0 | 51.6 → 53.0 | 140631 → 99257 | 944×531 |

Cả hai bản thường chạm 60 FPS. p95 khi đi bộ giữ ở 16,7 ms. Có một lần xoay bị khựng 116,8 ms ở lượt đầu của bản mới, không lặp lại trong hai lượt sau. Phân vị 95 không phản ánh hết các ngoại lệ. Trung vị thời điểm callback đầu tiên sau khi mở tệp là 949 → 857 ms, bao gồm nạp trang và khởi tạo. Lượt đầu trong mỗi trình duyệt chậm hơn, 1579 → 1822 ms.

## Intel Iris Xe ở chế độ Tiết kiệm

| Đoạn | FPS | p95 (ms) | Khung >50 ms | Lượt vẽ | Tam giác | Bộ đệm cuối |
|---|---:|---:|---:|---:|---:|---:|
| Đứng ở vườn | 60.0 → 60.0 | 16.7 → 16.7 | 0 → 0 | 96.0 → 100.0 | 212968 → 136727 | 853×480 |
| Giữ W | 60.0 → 60.0 | 16.7 → 16.8 | 0 → 0 | 61.6 → 64.1 | 131206 → 83733 | 853×480 |
| Nhìn lên | 60.0 → 60.0 | 16.8 → 16.8 | 0 → 0 | 40.0 → 40.0 | 72549 → 28591 | 853×480 |
| Xoay 360° | 60.0 → 60.0 | 16.7 → 16.7 | 0 → 0 | 50.6 → 52.0 | 108872 → 73222 | 853×480 |

Giữ nguyên bộ đệm cả lượt. Điểm cuối khi giữ W gần (2,03; −6,38) ở hai bản. Thời gian CPU p95 từ đầu callback đến khi trả về sau các lệnh vẽ là 3,9 → 1,9 ms khi đi bộ, 2,7 → 1,6 ms khi xoay. Đoạn lọc hình học khi xoay tăng từ 0,2 lên 0,3 ms. Đó là chi phí của việc xét thêm ô. Các phép đo này gồm cả thời gian chờ trình điều khiển.

Dùng truy vấn GPU `EXT_disjoint_timer_query_webgl2` ở vườn, loại mẫu disjoint. Trung bình các mẫu khả dụng ở hai đoạn tham chiếu bản cũ là 4,51 và 3,55 ms, một đoạn bản mới là 1,91 ms. Đây là phép đo riêng ngắn khoảng 1,3–1,5 giây, không dùng để suy ra FPS trên máy khác.

## SwiftShader ở chế độ Tự động

| Đoạn | FPS | p95 (ms) | Khung >50 ms | Lượt vẽ | Tam giác | Bộ đệm cuối |
|---|---:|---:|---:|---:|---:|---:|
| Đứng ở vườn | 10.6 → 13.8 | 166.5 → 149.9 | 40 → 46 | 96.0 → 100.0 | 212968 → 136727 | 480×270 |
| Giữ W | 13.7 → 18.3 | 100.1 → 83.3 | 46 → 36 | 58.0 → 60.0 | 121811 → 76909 | 480×270 |
| Nhìn lên | 22.4 → 31.1 | 83.3 → 50.0 | 20 → 6 | 40.0 → 40.0 | 72552 → 28592 | 480×270 |
| Xoay 360° | 15.1 → 19.2 | 83.4 → 83.3 | 49 → 24 | 50.1 → 51.6 | 107778 → 72448 | 480×270 |

Đi bộ tăng từ 13,71 lên 18,27 FPS. p95 ba lượt là 83,4/150/100,1 → 83,3/83,3/83,4 ms. Chênh lệch vị trí cuối đoạn W tối đa giữa các lượt khoảng 0,21 m. Khung chậm ở đoạn xoay giảm nhưng p95 gần như ngang nhau. Đứng tại vườn vẫn có nhiều khung chậm, số khung vượt 50 ms tăng từ 40 lên 46 do tổng số khung cũng tăng. Chỉ đoạn nhìn trời đạt 30 FPS. Khi CPU kiêm cả kết xuất, thời gian chờ có thể rơi vào các đoạn JavaScript khác nhau nên không gán toàn bộ độ trễ cho một hàm.

## Quyết định kỹ thuật

- Tắt tạm An trong bản đo ở vườn giảm 45016 tam giác và 17 lượt vẽ. Bản chơi giữ An, dùng chỉ mục 3600 tam giác cho phần cơ thể ở xa, giữ nguyên khung xương, trọng số và trang phục. Hoa cửa sổ dùng cụm màu khi ở xa với hai ngưỡng chuyển để tránh nhấp nháy. Chi phí tăng tối đa bốn lượt vẽ cho bốn nhà ở góc vườn.
- Giảm số mặt ở vòm cửa xa của lâu đài. Chia lô tĩnh thành ô ngang 3 m và cao 4 m, giữ biên thực của tam giác và khoảng dao động. Lọc thêm mặt sông, sỏi, đá và bờ đông. Khi camera đứng yên, dùng lại kết quả. Khi xoay, chỉ cập nhật phần chỉ mục thay đổi và gộp cả vùng chưa gửi của vật thể bị khuất. Bóng và phản chiếu vẫn thấy hình học ngoài camera.
- Trong thử nghiệm tắt dần từng lớp ở cuối đường trên SwiftShader, bỏ bộ lọc CSS tăng 16,4 lên 17,9 FPS, tắt vật liệu lá sau các bước thử khác tăng 20,6 lên 30,7 FPS. Đây là thử nghiệm nối tiếp để tìm điểm nghẽn. Bản chơi giữ lá và gió, tính sáng theo đỉnh ở mức thấp, giảm xử lý pháp tuyến trên mặt đất và bỏ bộ lọc CSS khi đi ở mức thấp. Mở máy ảnh khôi phục chi tiết và vật liệu. Chi tiết cao giữ bóng mềm, bỏ qua lượt phản chiếu khi sông ở ngoài khung và cập nhật phản chiếu khi xoay máy ảnh dù đồng hồ dừng.
- Làm êm độ cao camera trên dốc nhỏ, giữ phản hồi trực tiếp theo chuột, giảm độ nhạy khi zoom. U giấu giao diện khi dạo chơi. K dừng quán tính trên mặt đất. Góc ngắm ảnh tách khỏi hướng đi được lưu. Xuất JPEG bằng `toBlob`, thu hồi URL sau khi tải. Đọc lại khung hình từ GPU vẫn có thể gây khựng.

## Chuyển cảnh và bộ nhớ

Mỗi vùng trời được thử ở Tiết kiệm 853×480, đi 1,7 giây rồi đứng 1,8 giây. Cả hai bản đạt xấp xỉ 60 FPS ở cả ba vùng. Đỉnh Biển Mây vẽ 12 lượt, 27440 tam giác. Mũi Đèn Đỏ vẽ 8 lượt, 14237 tam giác. Đèo Cực Quang vẽ 8 lượt, 11878 tam giác.

Tạo trực tiếp một lưới cho 124 cụm mây thay vì tạo và gộp từng lưới. Mỗi hình học dùng chung được giải phóng một lần khi rời cảnh. Trong ba vòng chuyển lần lượt qua ba vùng trời và trở về làng, thời gian tạo Đỉnh Biển Mây trên CPU là 77/31/47 → 62/27/23 ms. Chờ đến hai callback tiếp theo vẫn có lượt tới 169 ms ở bản mới. Chuyển cảnh chưa liền mạch trên mọi lượt.

Sau mỗi lần quay lại làng, `renderer.info` ổn định ở 114 hình học, 33 texture và 24 chương trình shader, so với 110/33/24 trước đó. Bản mới giữ thêm các cụm hoa. Heap JS Chromium báo xấp xỉ 72,2 → 56,8 MB trong một mẫu riêng ở vườn. Heap phụ thuộc thời điểm thu gom rác và không đo VRAM. Chưa thấy tăng liên tục trong ba vòng, cần chạy lâu hơn để loại trừ rò rỉ.

## Kiểm tra hình ảnh

| Trước | Sau |
|---|---|
| ![Vườn trước](valley-before.jpg) | ![Vườn sau](valley-after.jpg) |

Ảnh xuất từ máy ảnh tại vườn, cùng bố cục, thời điểm chuyển động của lá và đàn chim có thể khác nhau. [Ảnh ngang có nhân vật](valley-traveller.jpg) và [ảnh dọc](valley-portrait.jpg) giữ lưới căn ảnh ngoài JPEG. Thử ngoại tuyến trên desktop, cửa sổ 390×844, cảm ứng mô phỏng, đổi ba mức hình ảnh, quay về từ hồ và tải lại ở Đèo Cực Quang. Không ghi nhận lỗi WebGL trong các lượt kiểm tra. SwiftShader có cảnh báo chờ ReadPixels. Chưa thử thiết bị di động thật.

## Hướng cảnh quan tiếp theo

- Thung lũng Hổ Phách có thể lấy guồng nước làm mốc qua các khúc quanh. Giữ ánh nắng xiên, thêm bóng mây chậm trên ruộng và khoảng trống nhìn tới cầu đá.
- Đỉnh Biển Mây nên có những khe mây hé mở để lộ đường núi xa. Mũi Đèn Đỏ hợp với mặt nước bạc và cỏ nghiêng theo gió. Đèo Cực Quang cần một dải tối yên tĩnh để bóng người nổi trên nền trời.
- Thử một lối dạo trong rừng sương với vài khoảng sáng dẫn ra bãi hoa, mở ngay từ đầu. Đo lại chi phí lớp trong suốt và giữ góc ảnh dọc thoáng trước khi mở rộng.
