# Hai lối đi theo tiếng gió

![Đồng Hoa Gió](wind-meadow.jpg)

![Rừng Đom Đóm](wind-forest.jpg)

## Cách thử

Mở index.html, bấm O, chọn Đồng Hoa Gió hoặc Rừng Đom Đóm. Bật âm thanh, đi thẳng khoảng hai giây tới nốt đầu. Đi theo hai dòng sáng đến các tinh thể vàng còn lại. Ba nốt tạo một giai điệu riêng cho mỗi vùng. Thử tải lại sau nốt đầu, đổi vùng rồi kiểm tra ◆ trong menu. Các nốt lưu trong sáu bit của trường echoes. Trò chơi giữ nguyên khóa lưu và tọa độ làng. Nhấn K để chụp ảnh sạch, có thể thêm người và đổi bố cục.

## Hiệu năng ở làng

So với `3647d4a` của PR #5. Windows, Chromium headless 159, Playwright, DPR 1, 960×540, Tự động, hai lượt mỗi bản. Dùng [cùng phương pháp với đợt trước](valley-frame-pacing.md), khởi động 24 khung, mỗi đoạn 4 giây. Các cặp số theo thứ tự lượt một / lượt hai. SwiftShader dùng CPU để vẽ và không đại diện cho GPU điện thoại. Cả hai bản đều kết thúc từng đoạn ở 480×270 trên SwiftShader.

| SwiftShader | FPS trước | FPS sau | p95 trước (ms) | p95 sau (ms) | Khung >50 ms trước → sau |
|---|---|---|---|---|---|
| Đứng tại vườn | 18,35 / 13,20 | 21,82 / 20,74 | 66,7 / 133,4 | 83,3 / 83,3 | 27 / 42 → 26 / 29 |
| Đi bộ | 22,72 / 18,18 | 30,62 / 30,13 | 66,6 / 83,3 | 50 / 50,1 | 12 / 39 → 5 / 8 |
| Nhìn trời | 39,34 / 31,12 | 44,57 / 46,06 | 33,4 / 50,1 | 33,4 / 33,4 | 0 / 9 → 1 / 2 |
| Xoay 360° | 26,28 / 19,09 | 28,76 / 30,13 | 50 / 83,4 | 66,6 / 50,1 | 5 / 24 → 10 / 8 |

Tại vườn, 136.727 → 111.876 tam giác và 100 → 104 lượt vẽ. Khi đi, trung bình hai lượt khoảng 77.545 → 57.144 tam giác và 60,4 → 62,5 lượt vẽ. Nhịp khung chưa đều. Có một khung 283,2 ms ở vườn. Lượt xoay đầu có p95 xấu hơn dù FPS trung bình cao hơn. Cần đo thêm trên Android và máy dùng GPU tích hợp cũ.

Iris Xe với ANGLE D3D11 giữ 60 FPS khi đi bộ, p95 16,7 / 16,7 → 16,7 / 16,8 ms. Bộ đệm cuối 706×397 / 791×444 ở cả hai bản. CPU p95 cho callback khi đi bộ giảm 3,8 / 2,2 → 1,7 / 1,7 ms. Xoay đạt 58,51 / 60 FPS ở cả hai bản và đều có một khung 116,7 ms ở lượt đầu. Chưa xác định được nguyên nhân khung này.

## Thay đổi

- Ở Tiết kiệm hoặc Tự động khi tỷ lệ vẽ dưới 0,68, thay phần trong tán cây bằng khối đặc, giữ lá động phía ngoài. Giảm chi tiết cây xa, mái ngói, cỏ, tính sáng bề mặt tĩnh tại đỉnh. Mở máy ảnh khôi phục chi tiết. Cấu hình nhẹ có tán cây góc cạnh hơn.
- Tái sử dụng kết quả lọc lô tĩnh khi camera chỉ thay đổi ít, mở rộng giới hạn theo sai số mặt phẳng để giữ vật ở rìa. Các nhân vật vẫn dùng góc nhìn chính xác. Giữ đủ mẫu theo bờ sông, giảm phân đoạn ngang khi đi ở cấu hình thấp.
- Dùng lại hình học mẫu cho đá và cây, ghi thẳng vào lưới chung. Tạo trước nhiễu mây khi menu đang mở và trình duyệt rảnh. Thêm viền sáng mây, nắng chuyển trên đồi, gió trên hoa và ánh trăng qua rừng. Tôn trọng chế độ giảm chuyển động ở vùng trời.

## Chuyển cảnh

Ở máy Iris Xe, mở menu O từ làng, chờ 520 ms rồi bấm từng nút, đợi hai callback requestAnimationFrame rồi chờ thêm 450 ms. Thứ tự chạy trong cùng trình duyệt là mới, cũ, cũ, mới. Đo thời gian thực thi sự kiện và thời gian từ lúc bấm đến hai callback, không đo thời gian hiển thị vật lý của màn hình. Khởi tạo texture khi menu rảnh, các vật thể và đồi dùng chung shader. Biên dịch vùng kế tiếp trước khi giải phóng vùng cũ để giữ chương trình dùng chung.

| Tuyến | CPU trước → sau (ms) | Hai callback trước → sau (ms) |
|---|---|---|
| Làng → Đỉnh Biển Mây | 64 / 74 → 37 / 28 | 154 / 113 → 173 / 58 |
| Đỉnh → Mũi Đèn Đỏ | 16 / 8 → 19 / 11 | 74 / 33 → 52 / 35 |
| Mũi → Đèo Cực Quang | 13 / 10 → 14 / 9 | 77 / 53 → 52 / 35 |
| Đèo → làng đã tải | 2 / 1 → 1 / 1 | 37 / 36 → 40 / 38 |

Vẫn có độ trễ ở lần chuyển đầu. Tối ưu không đảm bảo mọi lượt chuyển đều nhanh hơn. Lần đầu dựng làng từ hồ sơ mới là tình huống khác, không nằm trong phép đo trở về làng đã tải.

[Dữ liệu từng lượt ở làng](wind-samples.json). Bộ đo chỉ được gắn trong HTML kiểm thử. Các phép đo làng thực hiện trước những chỉnh sửa cuối cho vùng trời và menu. Màn hình dọc thử bằng cảm ứng mô phỏng 390×844, không phải điện thoại thật.

## Hai đường mòn trên Iris Xe

Chạy một lượt riêng ở 960×540, đợi 1,3 giây rồi giữ W trong 2,8 giây và thả 0,8 giây. 220 khung cuối đạt 58,93 FPS, p95 16,8 ms ở cả hai vùng. Khung cuối Đồng Hoa Gió có 11 lượt vẽ, 34.012 tam giác, 806×453. Rừng Đom Đóm có 10 lượt vẽ, 36.399 tam giác, 844×475. Hai vòng qua đồng, rừng và trở về làng giữ cùng 134 hình học, 33 texture, 26 chương trình khi về làng. Không ghi nhận lỗi WebGL. Hai vòng chưa đủ để loại trừ rò rỉ khi chơi lâu.
