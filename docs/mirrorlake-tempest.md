# Mirrorlake · Đảo Chuông

![Bình minh có mưa](island-rain.jpg)

## Đường đi và phím thử

Từ menu O chọn Mirrorlake, bật loa, dùng T đổi sáng và chiều, V đổi mưa. Bấm E để quay về bến rồi chèo tới bằng W. Khi nút Cập bến sáng, bấm E, đi qua cầu gỗ lên đồi. Trên đảo, E nhìn về bến hoặc lên thuyền nếu đã ở sát bến. Khi đang ở phía bên kia đảo, hãy chèo vòng bờ để tới cầu. Các nút trên màn hình hoạt động với cảm ứng.

Nhấn 1, 2, 3, 4 để dùng phép. Q dùng lại phép đang chọn. Chạm hoặc nhấp vào cảnh để chọn vị trí. Khi khóa chuột, phép nhắm giữa màn hình. Dùng K để chụp ảnh, U để ẩn hướng dẫn. Thử tung phép vào cụm đá gần tinh thể lớn để thấy dải sáng trên trời và nghe chuông. Cảnh vật tự phục hồi trong khoảng 6 giây. Cầu gỗ, thuyền và nhân vật không bị phá.

| Hỏa | Băng gặp Lôi |
|---|---|
| ![Hỏa](island-fire.png) | ![Lôi](island-storm.png) |

## Cấu trúc

- `src/islet.js` và `src/rowing.js` xử lý vùng đi bộ, tiếp cận bến, va chạm và tải lại. Lưu các cờ dawn, rain và trip.ashore với khóa lưu cũ. Nếu thuyền cũ trùng với vị trí đảo mới, đẩy ra vùng nước gần nhất.
- `src/island-art.js` gộp địa hình, cỏ và cầu. Bốn nhóm hình học dùng chung cho cây, trụ đá và tinh thể. Cây đổ hoặc nghiêng theo phép. Đá có thể bị đóng băng, vỡ và hồi phục. Trạng thái phá hủy không lưu qua chuyển cảnh.
- `src/lake-effects.js` tái sử dụng ba cụm hiệu ứng. Mỗi cụm có tối đa 320 hạt, 20 mảnh vỡ. Chế độ nhẹ giảm còn 145 hạt và 12 mảnh. Mưa dùng một lô nét và gợn sóng trong shader nước. Ẩn lớp hạt khi dựng phản chiếu. Chế độ giảm chuyển động bỏ vệt mưa và giảm chuyển động hạt.
- `src/lake-audio.js` dùng Web Audio tạo nền gió, nước, mưa, nhịp chèo, bước chân, chim, phép và chuông. Âm thanh được tổng hợp bằng mã, không dùng bản ghi tự nhiên hay tệp tải qua mạng. Giữ mặc định tắt tiếng. Tạm lắng khi ẩn trang hoặc mở menu. Dừng nguồn khi tắt loa hoặc rời hồ.

## Kiểm tra

Windows, Playwright, Chromium 159 headless, WebGL2, DPR 1, 960×540, chế độ Tự động. Tệp thử ngoại tuyến có bộ đo tạm thời. Một lượt mỗi môi trường, khởi động 36 khung với bình minh và mưa. Bốn đoạn liên tiếp mỗi đoạn 3,5 giây. Thả trôi, giữ W, thả W và xoay 360°, bật âm thanh rồi dùng 1–4 luân phiên cách nhau khoảng 365 ms. FPS tính từ thời gian trung bình giữa các callback hoạt ảnh. p95 lấy mẫu thứ ⌈0,95 × N⌉ sau sắp xếp. Kích thước cuối đoạn là độ phân giải vẽ thực tế. Đã đo trước chỉnh sửa cuối giữ hai đầu mỗi vệt mưa trong cùng một ô.

| Kết xuất | Đoạn | FPS | p95 / cực đại (ms) | Lượt vẽ | Tam giác | Bộ đệm |
|---|---|---:|---|---:|---:|---|
| Iris Xe D3D11 | Trôi | 60 | 16,7 / 16,8 | 15,7 | 16.582 | 806×453 |
| Iris Xe D3D11 | Chèo | 60 | 16,8 / 16,8 | 16,1 | 17.163 | 883×496 |
| Iris Xe D3D11 | Xoay | 60 | 16,7 / 16,8 | 15,4 | 19.150 | 960×540 |
| Iris Xe D3D11 | Phép | 57,44 | 16,7 / 99,9 | 25,7 | 18.442 | 960×540 |
| SwiftShader | Trôi | 48,34 | 50 / 100 | 15,5 | 16.285 | 552×311 |
| SwiftShader | Chèo | 52,89 | 33,4 / 49,9 | 16,0 | 17.022 | 552×311 |
| SwiftShader | Xoay | 53,46 | 33,4 / 50 | 15,5 | 19.426 | 552×311 |
| SwiftShader | Phép | 46,35 | 33,4 / 99,9 | 25,1 | 17.444 | 486×273 |

SwiftShader dùng CPU và có cảnh báo chờ ReadPixels. Không suy ra 30 FPS ổn định trên điện thoại từ phép đo này. Đã thử cảm ứng mô phỏng 390×844. Chưa đo trên điện thoại thật.

Khi đổi ba vòng Mirrorlake ↔ Đỉnh Biển Mây kèm bật loa và dùng phép, mỗi lần tại hồ đều ghi nhận 159 hình học, 34 texture, 54 chương trình. Trở lại đỉnh mây là 144 / 33 / 39. Không ghi nhận lỗi WebGL. Ba vòng chưa đủ để xác nhận mức dùng bộ nhớ trong phiên dài.

Dùng AnalyserNode kiểm tra đầu ra tổng trong một lượt thử. RMS tức thời khi khô khoảng 0,0074, lúc mưa 0,0158 và sau khi tắt loa là 0. Đây là kiểm tra tín hiệu, chưa đánh giá chất lượng bằng tai trên loa và tai nghe thật.
