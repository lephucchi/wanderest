# Kiểm tra chiến đấu và khám phá bờ đông

![Cua Chuông và thanh báo đòn](combat-crab.jpg)

![Góc thứ ba khi đối đầu Chúa Rễ](combat-boss.jpg)

## Phạm vi thay đổi

- `src/combat/` xử lý thể lực, đòn đánh, phòng thủ, kiểm tra tầm đánh và HUD. Đòn cận chiến xét khoảng cách từ tâm quái tới đoạn đánh theo hướng nhìn và độ ngẩng, có kiểm tra vật cản. Vùng nguy hiểm của quái xét bán kính và độ cao so với mặt đất tại tâm đòn.
- `src/hunt.js` điều phối trạng thái. Quái nghỉ, tuần tra, điều tra, truy đuổi, báo đòn (`wind`), gây sát thương, hồi chiêu (`recover`), choáng, rút lui hoặc chết. Khi người chơi cách hang ổ hơn 8 m, AI ở xa cập nhật mỗi 0,35 giây. `src/monsters/` chứa thông số và mô hình. `src/beast.js` tái sử dụng mô hình và 10 hạt va chạm bằng InstancedMesh.
- `src/adventure/` chứa địa điểm, sổ nhiệm vụ, đồ ăn, nguyên liệu và dữ liệu tiến độ. Đá trong hang có hai mức chi tiết. Các vật thể tĩnh dùng chung lưới theo vật liệu.
- `src/game.js` nối đầu vào, giai đoạn trúng đòn, vòng lặp, âm thanh, góc nhìn thứ ba và phần thưởng. `src/page.html` thêm HUD và nút cảm ứng. `src/progress.js` thêm trường east có mặc định và kiểm tra phạm vi. Giữ nguyên khóa lưu, chỉ số hunt 0–2 và tuyến nhiệm vụ chính. Không sửa world.js, physics.js, farm.js hoặc cấu hình Vercel.

## Cách kiểm tra

Chạy `npm ci`, `npm test`, `npm run build` và `npm start`. Cũng có thể mở riêng index.html bằng Chromium. Dùng hồ sơ trình duyệt thử nghiệm riêng.

1. Đứng tại vườn, bấm J và chọn Cua Chuông. Kiểm tra tọa độ không thay đổi. Đến gần, thử Q khi vỏ đóng rồi T. Giữ I để kiểm tra góc thứ ba.
2. Thử đỡ sớm và sát thời điểm thanh báo đầy. Đứng yên chỉ bấm Q trước Chúa Rễ rồi thử lại với đỡ và T. Kiểm tra giai đoạn II khi còn tối đa 5 HP.
3. Kiểm tra E ở đèn xanh, bia đá, hang và vòng nấm. Thử đáp án sai, mở đúng rồi tải lại. Xác nhận rương không trao thưởng lặp.
4. Hái bí, vào J nấu súp, thử V khi đầy máu và khi mất máu. Kiểm tra vẫn giao dịch được quả cuối. Ghép đá, xây nhà, nghỉ và sang vụ mới.

## Kết quả

41 kiểm thử Node đạt. Build tạo hai tệp HTML giống nhau. Chromium headless mở được tệp ngoại tuyến. Đã thử giao tranh Nanh Sương, Cua Chuông, góc thứ ba với Chúa Rễ, chọn hợp đồng khi đứng yên, đọc hai manh mối và mở rương. Các cảnh được nạp bằng bản lưu thử tại từng điểm. Các kiểm thử Node bao gồm cả hai giai đoạn boss, quy tắc nấu ăn, bản lưu cũ và chống nhận thưởng lặp.

### Đo cùng cảnh

Chromium headless, WebGL 2 qua SwiftShader, chế độ Tiết kiệm, 960 × 540. Dùng bản lưu thử với x = 14, z = −2,4, yaw = 0, quality = 1. Đứng yên trước Nanh Sương ở góc thứ nhất. Đợi 2,2 giây sau khi tải, đếm khung qua requestAnimationFrame trong ít nhất 6 giây. Mở Esc lấy lượt vẽ và số tam giác tại thời điểm cuối.

| Bản | FPS trung bình | Khung trên 25 ms | Lượt vẽ | Tam giác | Độ phân giải vẽ |
|---|---:|---:|---:|---:|---|
| main 8ea3d57 | 2,45 | 15/15 | 51 | ~229.000 | 960 × 540 |
| Nhánh chiến đấu sau LOD | 3,25 | 20/20 | 58 | ~236.000 | 960 × 540 |

Mẫu ngắn trên CPU, mọi khung đều vượt 25 ms. Lượt vẽ thay đổi theo pha ra đòn. Chưa thể kết luận FPS tăng hay đạt 60 trên GPU tích hợp. Trước khi phát hành cần đo nhiều lần trên máy thật, thử điều khiển cảm ứng, chơi liên tục từ vườn qua cầu đến hết tuyến và kiểm tra âm thanh. Bản này dùng lại chuyển động đánh với nhịp khác nhau, chưa có bộ hoạt ảnh riêng cho từng combo. Hang là một hốc đá trong phạm vi bản đồ hiện tại. Quái bay dùng tầm nhìn và hướng truy đuổi trực tiếp, chưa có tìm đường vòng qua chướng ngại phức tạp.
