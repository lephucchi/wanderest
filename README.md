# Wanderest · Những miền trời

Wanderest là game đi cảnh 3D trên trình duyệt. Tìm một khoảng trời mình thích, đi bộ tới nơi, ngắm mây trôi và chụp ảnh. Mọi cảnh đều mở sẵn. Trồng trọt, xây nhà và chiến đấu là những lựa chọn phụ ở thung lũng.

![Khinh khí cầu trên Đỉnh Biển Mây](docs/clouds.jpg)

Tải `index.html` bằng nút **Download raw file** trên GitHub rồi mở bằng trình duyệt hỗ trợ WebGL 2. Có thể chơi ngoại tuyến với riêng tệp này.

[Bàn giao tối ưu hiệu năng và prompt cho Codex](docs/performance-handoff.md)

[Số đo và ảnh so sánh tại Thung lũng Hổ Phách](docs/valley-frame-pacing.md)

[Chơi Wanderest trên web](https://wanderest.vercel.app/) · [Ghi chú bản Đảo Chuông](docs/mirrorlake-tempest.md)

## Mirrorlake · Chèo giữa trời chiều

![Ngắm chiều trên Mirrorlake](docs/mirrorlake-boat.jpg)

Nhấn **O → Mirrorlake**. Bạn bắt đầu trên thuyền, hướng về mặt trời. Hồ có bán kính chèo 31 m. Dãy núi và những căn nhà ven bờ là cảnh nền. Đây là một vùng riêng, phím **L** vẫn mở bưu thiếp nghỉ bên hồ như trước.

| Thao tác | Điều khiển |
|---|---|
| Chèo tới, lùi và đổi hướng | W/S và A/D, phím mũi tên hoặc cần cảm ứng |
| Thả trôi | Buông phím và cần. Thuyền chậm dần theo quán tính rồi trôi theo dòng nước |
| Giữ vị trí hoặc nhổ neo | Space hoặc nút Thả neo |
| Ngắm chiều | G hoặc nút Ngắm chiều. Chạm vào cảnh hoặc bấm G lần nữa để trở lại |
| Đổi giữa góc ngồi và toàn cảnh | I hoặc nút Toàn cảnh |
| Chụp cảnh hồ | K để tạm dừng thuyền và ẩn thuyền. Chọn Thêm người để chụp cả nhân vật và thuyền. Space trong máy ảnh lưu JPEG |

Xoay góc nhìn bằng chuột hoặc kéo trên màn hình. Bấm R để nhìn lại hướng hoàng hôn. Tải lại trang khi còn trên hồ sẽ giữ vị trí, hướng thuyền, góc nhìn và trạng thái neo. Khi bạn chọn cảnh khác, trò chơi lưu địa điểm mới nhất. Xem [số đo và giới hạn](docs/mirrorlake.md).

### Đảo Chuông và phép thuật

Trên hồ, nhấn **E** để quay mũi thuyền về phía cầu gỗ. Chèo thẳng bằng **W**. Khi nút **Cập bến** sáng, nhấn **E** lần nữa để bước xuống. Đi bộ lên đỉnh đồi tìm vòng đá. Khi muốn quay lại, nhấn **E** để nhìn về cầu, đi tới đầu cầu và nhấn **E** khi nút **Lên thuyền** sáng. Có thể dùng nút trên màn hình và cần cảm ứng thay bàn phím.

- **T** đổi hoàng hôn và bình minh phủ sương. **V** bật hoặc tắt mưa. Nhấn biểu tượng loa để nghe gió, nước, tiếng chim, mưa và tiếng mái chèo.
- Nhấn **1–4** để tung Hỏa, Băng, Lôi hoặc Phong vào giữa khung hình. Nhấn **Q** để dùng lại. Khi con trỏ tự do, nhấp hoặc chạm vào cảnh để chọn điểm tác động. Giữ và kéo để nhìn. Phím **F** khóa hoặc thả chuột.
- Thử **Băng → Lôi** trên cùng mặt nước, hoặc tung phép giữa vòng đá khi bật âm thanh. Cây, đá và tinh thể trở lại sau khoảng sáu giây. Cầu và thuyền không bị phá.
- Tải lại trang khi trên đảo để tiếp tục tại chỗ. Thời điểm và mưa được lưu. Hiệu ứng phép là tạm thời.

[Ảnh và kiểm thử Đảo Chuông](docs/mirrorlake-tempest.md)

![Bình minh trên hồ](docs/island-dawn.jpg)

## Hai lối đi theo tiếng gió

Mở **O**, chọn **Đồng Hoa Gió** hoặc **Rừng Đom Đóm**. Đi dọc đường mòn tới tinh thể vàng. Sau nốt đầu tiên, các đốm sáng sẽ chỉ hai nhánh còn lại. Bật loa trong game để nghe giai điệu khi tìm đủ ba nốt. Dấu ◆ trong danh sách cảnh ghi lại những nốt đã tìm thấy. Bạn có thể đi theo bất kỳ thứ tự nào hoặc bỏ qua cả ba.

Nhấn **K** để cất các tinh thể và đường chỉ dẫn khỏi khung hình. Cối xay gió, vòm đá, bầu trời và âm thanh đều tạo bằng mã trong game, không tải thêm tài nguyên từ mạng.

[Ảnh và số đo của hai đường mòn](docs/wind-trails.md)

## Tìm góc nhìn

- **O** hoặc nút tên địa điểm mở danh sách cảnh. **M** cũng mở danh sách ở năm vùng trời và Mirrorlake. Trong làng, M mở bản đồ địa phương.
- Dùng **WASD** hoặc cần cảm ứng để đi bộ. Kéo để nhìn quanh, nhấn **R** để đưa góc nhìn về mặc định.
- Nhấn **U** khi dạo chơi để ẩn toàn bộ giao diện và đi tiếp. Nhấn **U** lần nữa để hiện lại. Trên màn hình cảm ứng, mở máy ảnh rồi chạm vào cảnh để ẩn các nút.
- **K** hoặc **Chụp ảnh** dừng bước tại chỗ. Kéo để xoay, dùng thanh thu phóng hoặc con lăn, chọn **Thêm người** nếu thích. Chạm vào cảnh hoặc nhấn **U** để ẩn và hiện nút điều khiển.
- Bật **Lưới ⅓** để căn đường chân trời. Khi có nhân vật, chạm **Người ở giữa** để đổi vị trí sang trái, phải rồi về giữa. Lưới chỉ hiện khi căn ảnh.
- **Space** hoặc **Lưu ảnh** tải JPEG không có giao diện. Tên tệp ghi địa điểm. **K** hoặc **Esc** để đi tiếp.
- Khi zoom gần, cùng một khoảng kéo sẽ xoay máy ít hơn. Thoát máy ảnh khôi phục hướng nhìn và tiêu cự lúc đang đi. Máy ảnh trong làng dùng lưới chi tiết kể cả khi bạn chọn Tiết kiệm. JPEG giữ tỉ lệ khung hình với tối đa 2,56 triệu điểm ảnh và hệ số phóng tối đa 2×.
- **L** mở cảnh nghỉ bên hồ có sẵn ở hai thời điểm, với góc máy riêng và nút **Lưu bưu thiếp**.

![Mũi Đèn Đỏ lúc chiều xuống](docs/coast.jpg)

![Đèo Cực Quang](docs/aurora.jpg)

Ba vùng trời đầu có bán kính đi bộ 11,8 m. Hai đường mòn mới mở rộng bán kính lên 22 m. Dãy núi xa, hải đăng và khinh khí cầu là cảnh nền. Chọn **Thung lũng Hổ Phách** để ghé làng. Trò chơi lưu vị trí làng riêng, cùng địa điểm và hướng nhìn gần nhất ở vùng trời. Bản lưu Phiêu lưu cũ tiếp tục ở làng.

## Các hoạt động tùy chọn trong thung lũng

**Dạo chơi** là chế độ mặc định. Đi men theo suối, ghé guồng nước hoặc nhấn **E** ở vườn để xới đất rồi nhấn **E** lần nữa để chọn giống. Bí tự lớn khi bạn đi dạo. Lượng nước, độ bền rào và số quả đã mất được giữ nguyên. Quái sẽ không đuổi theo bạn.

![Vườn Hổ Phách khi dạo chơi](docs/stroll.jpg)

Nhấn **L** hoặc chọn **Ngắm hồ** để xem hoàng hôn hay trời sao. Chọn **Lưu bưu thiếp** để tải ảnh JPEG của cảnh hiện tại, không kèm giao diện. Về vườn sẽ tiếp tục đúng vụ đang chơi. Thời gian trong vườn tạm dừng trong lúc ngắm hồ.

Nhấn **N** hoặc chọn nút tên chế độ để chuyển giữa Dạo chơi và Phiêu lưu. Chọn săn bằng **G** hoặc tập đỡ bằng **P** tại sân tập sẽ chuyển sang Phiêu lưu. Khi đổi chế độ, trận đang đánh được đặt lại. Chế độ được lưu trên trình duyệt.

![Dừng chân lúc hoàng hôn](docs/lake.jpg)

Nhấp vào cảnh để điều khiển chuột, dùng **WASD** để di chuyển và **E** để thực hiện hành động đang gợi ý. Giữ **I** để xem nhân vật trong lúc chơi. Mở **M** để khám phá bản đồ hoặc **H** để xây nhà.

## Qua cầu săn quái

Nhấn **G** ngay từ đầu hoặc chọn cuộc săn trên bản đồ **M**. Đi theo dấu vàng qua cầu. Bạn không cần hoàn thành vụ bí trước. Dùng **Q** hoặc chuột trái khi đã khóa chuột để tấn công trong tầm gần. Khi thấy thanh báo đỏ, chạy khỏi vòng, nhảy đúng lúc hoặc nhìn về phía quái và giữ chuột phải để đỡ.

1. **Nanh Sương** có 7 HP, đuổi theo người chơi và đánh vào vị trí đã báo trước. Phản công lúc nó cúi xuống gây sát thương gấp đôi. Thưởng 6 xu và 2 đá.
2. **Chúa Rễ** ở phía nam bờ đông. Né hoặc đỡ thành công để mở giáp trong 1,32 giây. Đến nửa máu, Chúa Rễ khép giáp, đánh rộng hơn và rút ngắn thời gian báo đòn từ 1,06 xuống 0,74 giây. Thưởng 14 xu và 4 đá.

Kiệt sức sẽ đưa bạn về vườn, giữ nguyên vật phẩm. Cuộc săn đã hoàn tất sẽ mở lại vào vụ tiếp theo. Game lưu các trận đã thắng, khi tải lại giữa trận thì cả hai bên hồi đầy máu.

![Chúa Rễ ở bờ đông](./chua-re.png)

### Chiến đấu và dấu tích bờ đông

**J** mở sổ nhiệm vụ bờ đông. Từ bản đồ **M** cũng có thể mở mục này. Chọn một trong bốn cuộc săn tự do hoặc trở về tuyến chính khi đã rời giao tranh. Mỗi lần chỉ có một đối thủ. Chọn cuộc săn chỉ đánh dấu đích. Tự đi bằng WASD.

| Thao tác | Hiệu quả |
|---|---|
| Tab hoặc nút Khóa | Khóa mục tiêu nhìn thấy trong 7 m. Dùng A/D để đi ngang, S lùi, giữ I để quan sát từ sau vai. Bấm Tab lần nữa để thả. |
| P cạnh hình nộm | Tập đỡ trong 1,6 giây. Nhìn về hình nộm, nhấn chuột phải trong 0,18 giây cuối rồi Q phản công. Không mất máu khi tập. |
| Q hoặc chuột trái | Đánh nhẹ, tốn 13 thể lực. Đòn trúng khi tay vung tới, hãy giữ mục tiêu trong tầm nhìn. |
| T | Đánh mạnh, tốn 29 thể lực, hồi sau 1,45 giây. Nối Q → Q → T để tăng sát thương cơ bản từ 2 lên 4. |
| X | Né theo hướng di chuyển, đứng yên sẽ né lùi. Tốn 24 thể lực, hồi sau 1,1 giây. |
| Chuột phải | Nhìn về phía quái để đỡ. Đỡ thường tốn 19 thể lực. Bắt đầu đỡ trong 0,18 giây cuối để làm choáng rồi bấm Q phản công. |
| V | Ăn một súp để hồi tối đa 42 HP. J cho phép nấu súp sau khi thu hoạch và luôn chừa một quả để giao dịch. |

Thanh đỏ trên đầu quái là máu, thanh vàng là thăng bằng. Khi quái thường chưa sơ hở, đánh nhẹ làm giảm 1 điểm thăng bằng, đánh mạnh giảm 3. Làm mất cả 4 điểm để ngắt đòn và khiến quái choáng trong 0,86 giây. Chúa Rễ có cơ chế giáp riêng.

Nếu né lùi từ bờ đông lên cầu, hãy quay lại trong 3 giây để tiếp tục trận đấu với lượng máu còn lại của quái. Đi quá giữa cầu về phía vườn sẽ kết thúc cuộc giao tranh. Khóa tự thả khi mục tiêu chết, rút lui, đổi đối thủ, bị khuất lâu hoặc cách hơn 9 m.

**Bướm Tro** lùi khi bị ép sát. **Cua Chuông** có vỏ cứng, dùng T hoặc đỡ để mở vỏ. **Gai Xoáy** áp sát theo đường vòng. **Đèn Lạc** bám theo bước chân cho đến 0,42 giây cuối. Mỗi cuộc săn tự chọn thưởng 6 xu, 2 đá và 1 mảnh linh một lần mỗi vụ. Trong J có thể ghép một mảnh linh thành 3 đá để xây nhà. Hạ quái hoặc đỡ hoàn hảo tăng kinh nghiệm đấu sĩ, mỗi 2 điểm tăng 1 thể lực hồi mỗi giây khi không đỡ, tối đa 6.

Muốn đi tìm kho báu, hãy qua cầu rồi tìm ngọn đèn xanh cạnh rừng thông phía bắc. Dùng **E** để xem dấu chân và đọc bia ở phế tích. Quan sát các viên ngọc trước khi vào hang. Còn một bí mật gần đền phía nam. Rương chỉ trao thưởng một lần trong bản lưu.

Các mô hình mới dựng bằng mã, dùng lại đá Poly Haven đã ghi nguồn bên dưới. Âm thanh tổng hợp bằng Web Audio. Tùy chọn giảm chuyển động của hệ điều hành sẽ tắt rung và nghiêng camera khi né.

[Xem ảnh, kiểm thử và số liệu hiệu năng](docs/combat-adventure.md)

## Chơi một vụ bí trong chế độ Phiêu lưu

1. **E** xới đất rồi chọn giống. Bí mật chín trong 43 giây được tưới đủ, bán 2 xu mỗi quả. Bí hổ phách cần 72 giây và bán được 4 xu mỗi quả.
2. Tưới để cây lớn. Một lần tưới duy trì khoảng 60 giây. Cây ngừng lớn khi hết nước. Sau khi sửa guồng, nước được bổ sung tự động.
3. Dựng rào bằng 3 gỗ. Khi cây đang lớn mà rào hỏng hoặc chưa có rào, mỗi 13 giây mất một quả, tối đa 3 quả. Mở **B** để kiếm thêm gỗ, sửa rào (+55% cho 1 gỗ) hoặc gia cố với 5 xu. Rào giữ lại qua các vụ.
4. Theo chỉ dẫn qua cầu lấy bánh răng, giải câu đố ở guồng nước để mở tưới tự động và nhận 5 xu. Bạn cũng có thể chọn thứ tự khám phá trong sổ tay. Tập ra đòn 3 lần ở hình nộm nhận 2 gỗ.
5. Khi bí chín, **E** để hái rồi gặp An. Bán để lấy xu hoặc tặng để nhận gỗ và tăng tín nhiệm. Nhà, vật liệu và tín nhiệm được giữ qua các vụ.

6. Chọn **18:00** để ngắm hoàng hôn hoặc **22:00** để ngắm trời sao trên đồi. Cảnh góc thứ ba kéo dài đến khi bạn chọn bắt đầu vụ tiếp theo. Nhấp vào khoảng trời để ẩn hoặc hiện chữ. Nếu đóng trang giữa chừng, lần sau bạn vẫn ở bên hồ.

Mở **B → Dừng chân → Ngắm hồ** để thử cảnh nghỉ bất kỳ lúc nào. Thời gian trong vườn tạm dừng. Hai mốc giờ chỉ thay đổi cảnh bên hồ.

![Trời sao bên hồ](./troi-sao.png)

## Đường mòn thung lũng

- **C** mở màn hình tùy chỉnh. Chọn dáng người, độ dài tóc, màu tóc, da và áo. Xoay, xem cận mặt rồi lưu hoặc hủy.
- **M** mở bản đồ. Theo chuỗi Ngọc bình minh từ Tháp Gió đến Đền Bình Minh, giải câu đố và mang ngọc cho An. Phần thưởng cả hành trình gồm 2 đá, 6 gỗ, 10 xu và 2 tín nhiệm. Chọn địa điểm để đánh dấu rồi đi bằng WASD. E chỉ hoạt động trong phạm vi tương tác.
- **H** đến Đồi Mộc. Chọn màu mái trước khi đặt móng. Ba giai đoạn cần lần lượt 2 gỗ và 3 đá, 4 gỗ và 1 đá, 3 gỗ và 2 đá. Kiếm vật liệu qua bản đồ ở mỏ và bên vườn. Nhà hoàn thành cho phép nghỉ để thời gian của vườn trôi qua 20 giây. Trong Phiêu lưu, mỗi lần nghỉ vẫn tiêu hao nước và độ bền rào.
- Bản lưu tự động dùng localStorage với khóa `nha-cuoi-suoi:v1` khi chơi, lúc rời trang và sau những thay đổi chính. Mở lại trên cùng trình duyệt, hồ sơ và địa chỉ. Đường dẫn file và địa chỉ Vercel có kho lưu riêng. Không có đồng bộ tài khoản, thời gian ngoại tuyến hay lưu đường đi dở. Khi xóa dữ liệu trang web hoặc kết thúc phiên riêng tư, bản lưu có thể mất. Muốn bắt đầu lại, vào tùy chỉnh rồi chọn chơi lại và xác nhận xóa.

![Ngoại hình](./ngoai-hinh.png)

![Nhà tại Đồi Mộc](./doi-moc.png)

## Điều khiển

| Thao tác | Bàn phím và chuột |
|---|---|
| Đi theo hướng nhìn | WASD hoặc các phím mũi tên. Có thể đi chéo. |
| Chạy và nhảy | Giữ Shift để chạy, Space để nhảy.  |
| Nhìn xung quanh | Nhấp vào cảnh một lần để nhìn bằng chuột như FPS. F hoặc Esc thả chuột. Nếu trình duyệt chặn khóa con trỏ, kéo chuột trái hoặc dùng F để thử lại. |
| Thu phóng | Lăn chuột để đổi góc nhìn, R để đặt lại. |
| Tương tác gần | E hoặc nút giữa phía dưới khi cách điểm tương tác tối đa 1,65 m. |
| Săn quái | G đánh dấu đường, Q hoặc chuột trái ra đòn, giữ chuột phải để đỡ. |
| Sổ tay | B mở các việc có thể làm và chi phí bảo trì. |
| Inspect | Giữ I hoặc giữ nút Inspect để tạm chuyển sang góc nhìn thứ ba trong cảnh. Đứng yên để xoay quanh nhân vật, cuộn để chỉnh khoảng cách. Vẫn đi, chạy, nhảy, ra đòn và tương tác được. Thả để về góc thứ nhất. |
| Tạm dừng và chỉnh đồ họa | Esc khi con trỏ tự do hoặc nút tùy chỉnh ở góc phải. |

Trên màn hình cảm ứng dùng cần ảo, kéo để nhìn và chạm các nút trên màn hình. Âm thanh mặc định tắt.

![Góc nhìn thứ ba khi giữ I](./goc-thu-ba.png)


Đây là bản thử nghiệm. Làng xa và lâu đài là phông cảnh 3D. Chưa có nội thất, các cặp nghề khác hay thế giới mở.

![Bản đồ nhiệm vụ](./ban-do.png)

## Phát triển

Chạy `npm ci` để cài công cụ theo tệp khóa, `npm test` để kiểm tra vật lý và `npm run build` để tạo lại index.html. Có thể chạy `npm start` để xem tại http://127.0.0.1:4173. Bản dựng tạo index.html và dist/index.html. Để triển khai lên Vercel, chọn thư mục gốc dự án với vercel.json, lệnh `npm run build` và thư mục đầu ra `dist`. Không cần máy chủ ứng dụng, hàm serverless hay cơ sở dữ liệu. Xem [Vercel static configuration](https://vercel.com/docs/project-configuration/vercel-json).

| Tệp | Vai trò |
|---|---|
| src/region.js | Các địa điểm mở rộng và lớp hình học theo tiến độ xây dựng |
| src/progress.js | Khôi phục tiến trình, nhiệm vụ và chi phí xây dựng |
| src/farm.js | Quy luật sinh trưởng, hàng rào, trao đổi và nhiệm vụ |
| src/game.js | Vòng lặp, nhiệm vụ, camera, điều khiển, giao dịch |
| src/guide.js | Kiểm tra khả năng đi đến địa điểm trong bộ kiểm thử |
| src/hunt.js, src/beast.js | Hành vi, phần thưởng, hình dạng quái và cảnh báo đòn |
| src/views.js | Trang bị ở góc nhìn thứ nhất và mô hình bàn tay |
| src/valley.js | Bầu trời, pháo đài, cầu vòm và chim |
| src/page.html | Giao diện và bố cục cảm ứng |
| src/art.js | Gộp hình học theo vật liệu, đọc dữ liệu mô hình |
| src/world.js | Địa hình, công trình, cây trồng, ánh sáng và sương |
| src/grove.js | Cành cây, tán lá, thông, cỏ và gió |
| src/river.js | Sóng, phản chiếu phẳng có cắt theo mặt nước, bọt và ánh sáng |
| src/surfaces.js | Vật liệu, vân bề mặt và ánh sáng phản chiếu trên giáp |
| src/actors.js | Mô hình gốc, hoạt ảnh khớp, áo choàng và mô hình người |
| src/physics.js | Bước vật lý tối đa 1/90 giây, trọng lực, tiếp xúc, phản lực, mô men quay |
| tests/*.test.mjs | Kiểm tra vật lý, điều khiển và tìm đường |

Va chạm dùng hình tròn và hình chữ nhật xoay trên mặt đất, kết hợp độ cao, gia tốc, trọng lực và phản lực. Địa hình và cầu có hàm độ cao. Guồng quay dùng mô men từ dòng chảy và lực cản phụ thuộc tốc độ. Mặt nước là hiệu ứng hình ảnh. Đây là mô phỏng đơn giản cho game, chưa có mô phỏng chất lỏng hay va chạm chi tiết từng tam giác.

## Nguồn và tối ưu

Trong làng, khi dùng mức chi tiết thấp, game tính ánh sáng ở đỉnh của các cụm lá, dùng màu bề mặt cho đất và bỏ bộ lọc tương phản toàn màn hình. Cây vẫn chuyển động và đổ bóng. Ở xa, An và hoa cửa sổ dùng lưới đơn giản hơn. Để dựng lại chỉ mục cho An và người chèo thuyền sau khi thay đổi `assets/rig.bin`, chạy `node npc-lod.mjs` trước khi build. Hai tệp `assets/an-lod.bin` và `assets/traveller-lod.bin` dùng chung đỉnh, xương và trọng số với nhân vật gốc.

- [Boulder 01](https://polyhaven.com/a/boulder_01) của Rico Cilliers, CC0, thuộc bộ [A Verdant Trail](https://blog.polyhaven.com/verdant-trail/) của Poly Haven. Dùng lại dữ liệu quét có sẵn cho đá ven suối. Các công trình được dựng bằng mã.
- `scan.mjs` xử lý ngoại tuyến mô hình glTF 1K với meshoptimizer, giảm từ 66.122 tam giác còn 720 hoặc 140 tùy vị trí đặt đá. Ảnh màu nén WebP 512 × 512. Hai mức chi tiết được chọn khi dựng cảnh. Để xử lý lại, tải bản glTF 1K ở trang nguồn và đặt glTF, bộ đệm nhị phân cùng ảnh diffuse lần lượt là b.gltf, b.bin và boulder.jpg trong một thư mục, rồi chạy `node scan.mjs <thư-mục>` và `npm run build`. Bản dựng bình thường dùng các tệp đã xử lý trong assets/.
- [Three.js](https://threejs.org/) theo giấy phép MIT được đóng gói kèm giấy phép. Trong thung lũng, chế độ Tự động và Tiết kiệm dùng bóng tĩnh với biên sắc hơn và chỉ gửi các cụm địa hình, cây cỏ và công trình có thể lọt vào góc nhìn khi vẽ cảnh chính. Chi tiết cao giữ bóng mềm và phản chiếu mặt nước. Cảnh dùng lưới gộp, cỏ biến dạng bằng shader và điều chỉnh độ phân giải tự động. Chế độ tự động giới hạn 1.152.000 điểm ảnh, tiết kiệm giới hạn 409.600. Khi máy chậm, game giảm mật độ lá, cỏ, hoa và lưới mặt đất. Chỉ chế độ chi tiết cao bật bóng động và phản chiếu toàn cảnh trên nước. Vẫn có hiệu ứng gợn sóng và màu trời.
- Vật liệu CC0 từ Poly Haven gồm [Medieval Wood](https://polyhaven.com/a/medieval_wood), [Forest Ground 04](https://polyhaven.com/a/forest_ground_04), [Grass Ground](https://polyhaven.com/a/grass_ground), [Jolcham Oak Bark 01](https://polyhaven.com/a/jolcham_oak_bark_01), [White Plaster Rough 02](https://polyhaven.com/a/white_plaster_rough_02) và [Brown Leather](https://polyhaven.com/a/brown_leather). Các tệp WebP đã nằm trong assets. Để nén lại, dùng `node materials.mjs <thư-mục>` với các ảnh 1K đặt tên theo mẫu `medieval_wood-Diffuse.jpg` và `medieval_wood-nor_gl.jpg`. Các ảnh pháp tuyến chỉ cần cho gỗ, đất rừng và da.
- Tạo hình lữ khách lấy cảm hứng từ kỹ thuật [loft và sweep của Sculta](https://github.com/wrong-nebula/sculta/blob/main/docs/reference/language-and-formats.md). Mũ phớt gợn sóng, nhành lúa và khăn được dựng trực tiếp trong Three.js. Cảnh nghỉ dùng nhân vật 3D, địa hình gần và phông núi vẽ bằng Canvas. Shader tạo ánh phản chiếu động trên hồ.
- Người chơi và An dùng SkinnedMesh toàn thân. Mỗi bộ xương có 69 xương, mỗi đỉnh gắn với tối đa 4 xương. Trang phục thân dùng chung bộ xương, tóc và một số phụ kiện gắn vào xương. NPC có chuyển động chờ. Không có hoạt ảnh môi khi nói. Góc thứ nhất dùng mô hình tay riêng.
- Dữ liệu chuyển động từ [CMU Graphics Lab](https://mocap.cs.cmu.edu/), NSF Grant #0196217. Lấy bản BVH [02_01 và 02_03](https://github.com/una-dinosauria/cmu-mocap/tree/master/data/002) lưu thành 1.bvh và 3.bvh rồi chạy `node motion.mjs <thư-mục>` để tạo assets/gait.json. Mỗi chu kỳ dùng 36 mẫu góc chân, tay và độ cao hông. Trò chơi nội suy theo quãng đường, chuyển dần giữa đi và chạy theo vận tốc.
- [Tree Stump 01](https://polyhaven.com/a/tree_stump_01) từ Poly Haven, CC0. Dùng `node scan.mjs <thư-mục> stump` theo quy ước tên tệp như Boulder 01 ở trên. Mẫu gốc cây giảm từ 41.046 còn 2.599 tam giác và dùng chung một ảnh WebP cho năm vị trí.
- Phông núi [Alps Field](https://polyhaven.com/a/alps_field) và vật liệu CC0 bổ sung của Poly Haven gồm [Medieval Wall 02](https://polyhaven.com/a/medieval_wall_02), [Old Stone Wall 02](https://polyhaven.com/a/old_stone_wall_02), [Roof Slates 03](https://polyhaven.com/a/roof_slates_03), [Mossy Cobblestone](https://polyhaven.com/a/mossy_cobblestone), [Poly Wool Herringbone](https://polyhaven.com/a/poly_wool_herringbone) và [Rusty Metal 03](https://polyhaven.com/a/rusty_metal_03). Để nén lại chạy `node fantasy-assets.mjs <thư-mục>` với ảnh toàn cảnh alps_field.jpg và các bản đồ theo mẫu medieval_wall_02-Diffuse.jpg, medieval_wall_02-nor_gl.jpg. Riêng kim loại chỉ dùng rusty_metal_03-Rough.jpg.
- [MakeHuman](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data) CC0. Tệp people.mjs tạo rig.bin và rig.json cho hai mesh toàn thân từ 3dobjs/base.obj và hai tệp targets/macrodetails/caucasian-male-young.target, caucasian-female-young.target. Đặt trong cùng thư mục với tên base.obj, male.target, female.target, thêm rigs/default.mhskel và rigs/default_weights.mhw vào cùng thư mục rồi chạy `node people.mjs <thư-mục>`. Da và trang phục tạo bằng mã. Không cần làm bước này khi triển khai.
- Để tạo lại assets/actions.json, thêm các tệp BVH [CMU 02](https://github.com/una-dinosauria/cmu-mocap/tree/master/data/002) gồm 02_04, 02_05 và 02_06, cùng [79_04](https://github.com/una-dinosauria/cmu-mocap/tree/master/data/079) vào thư mục dùng cho motion.mjs, giữ tên gốc. Mỗi hành động dùng 32 mẫu. Góc nhìn thứ ba phối hợp các góc khớp từ chuyển động đào, cúi nhặt, nhảy và ra đòn với động tác tính bằng mã. Một số thao tác dùng chung clip. Góc thứ nhất sử dụng một phần chuyển động tay. Vật lý quyết định độ cao và thời gian nhảy.
- Phép đo cũ trước khi có Dạo chơi trên Chromium headless, Direct3D 11, cửa sổ 3840 × 2160, giữ W trong 6 giây. Bản trước trung bình 18 FPS, 105 khung vượt 25 ms. Hai lần thử sau khi tối ưu đạt 55–57 FPS, 17–31 khung vượt 25 ms. Độ phân giải vẽ nội bộ đã giảm. Kết quả phụ thuộc thiết bị và cảnh, chưa đo điện thoại thực tế.
