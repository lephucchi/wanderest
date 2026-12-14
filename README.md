# Wanderest

Một vụ bí, một chuyến đi và một khoảng lặng bên hồ. Wanderest là game nhập vai 3D chơi đơn trên trình duyệt.

![Hoàng hôn cuối vụ](./hoang-hon.png)

Tải [index.html](./index.html) bằng nút **Download raw file** trên GitHub, rồi mở trực tiếp bằng trình duyệt hỗ trợ WebGL 2. Có thể sao chép riêng tệp này để chơi ngoại tuyến. Mã, mô hình và ảnh vật liệu đã được đóng gói chung. Không cần cài Node để chơi.

![Cảnh trong trò chơi](./tham-lung.png)

## Bắt đầu nhanh

Nhấp vào cảnh để điều khiển chuột, dùng **WASD** để di chuyển và **E** để thực hiện hành động đang gợi ý. Giữ **I** để xem nhân vật trong lúc chơi. Mở **M** để khám phá bản đồ hoặc **H** để xây nhà.

## Chơi một vụ bí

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
- **M** mở bản đồ. Theo chuỗi Ngọc bình minh từ Tháp Gió đến Đền Bình Minh, giải câu đố và mang ngọc cho An. Phần thưởng cả hành trình gồm 2 đá, 6 gỗ, 10 xu và 2 tín nhiệm. Có thể đi bộ hoặc chọn điểm đến để tự đi.
- **H** đến Đồi Mộc. Chọn màu mái trước khi đặt móng. Ba giai đoạn cần lần lượt 2 gỗ và 3 đá, 4 gỗ và 1 đá, 3 gỗ và 2 đá. Kiếm vật liệu qua bản đồ ở mỏ và bên vườn. Nhà hoàn thành cho phép nghỉ để thời gian của vườn trôi qua 20 giây. Mỗi lần nghỉ vẫn tiêu hao nước và độ bền rào.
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
| Hành động theo nhiệm vụ | Bấm E, nhấp trái khi chuột đã khóa hoặc bấm nút ở giữa phía dưới. |
| Luyện tập | Q hoặc chuột phải để ra đòn. |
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
| src/guide.js | Tìm đường qua cầu và tránh vật cản |
| src/views.js | Trang bị ở góc nhìn thứ nhất và mô hình bàn tay |
| src/valley.js | Bầu trời, pháo đài, cầu vòm và chim |
| src/page.html | Giao diện và bố cục cảm ứng |
| src/art.js | Gộp hình học theo vật liệu, đọc dữ liệu mô hình |
| src/world.js | Địa hình, công trình, cây trồng, ánh sáng và sương |
| src/grove.js | Cành cây, tán lá, thông, cỏ và gió |
| src/river.js | Sóng, phản chiếu phẳng có cắt theo mặt nước, bọt và ánh sáng |
| src/surfaces.js | Vật liệu, vân bề mặt và ánh sáng phản chiếu trên giáp |
| src/actors.js | Mô hình gốc, hoạt ảnh khớp, áo choàng và mô hình người |
| src/physics.js | Bước vật lý 1/90 giây, trọng lực, tiếp xúc, phản lực, mô men quay |
| tests/*.test.mjs | Kiểm tra vật lý, điều khiển và tìm đường |

Va chạm dùng hình tròn và hình chữ nhật xoay trên mặt đất, kết hợp độ cao, gia tốc, trọng lực và phản lực. Địa hình và cầu có hàm độ cao. Guồng quay dùng mô men từ dòng chảy và lực cản phụ thuộc tốc độ. Mặt nước là hiệu ứng hình ảnh. Đây là mô phỏng đơn giản cho game, chưa có mô phỏng chất lỏng hay va chạm chi tiết từng tam giác.

## Nguồn và tối ưu

- [Boulder 01](https://polyhaven.com/a/boulder_01) của Rico Cilliers, CC0, thuộc bộ [A Verdant Trail](https://blog.polyhaven.com/verdant-trail/) của Poly Haven. Dùng lại dữ liệu quét có sẵn cho đá ven suối. Các công trình được dựng bằng mã.
- `scan.mjs` xử lý ngoại tuyến mô hình glTF 1K với meshoptimizer, giảm từ 66.122 tam giác còn 720 hoặc 140 tùy vị trí đặt đá. Ảnh màu nén WebP 512 × 512. Hai mức chi tiết được chọn khi dựng cảnh. Để xử lý lại, tải bản glTF 1K ở trang nguồn và đặt glTF, bộ đệm nhị phân cùng ảnh diffuse lần lượt là b.gltf, b.bin và boulder.jpg trong một thư mục, rồi chạy `node scan.mjs <thư-mục>` và `npm run build`. Bản dựng bình thường dùng các tệp đã xử lý trong assets/.
- [Three.js](https://threejs.org/) theo giấy phép MIT được đóng gói kèm giấy phép. Cảnh dùng lưới gộp, bóng cập nhật theo chuyển động, cỏ biến dạng bằng shader và điều chỉnh độ phân giải tự động. Chế độ tiết kiệm tắt lượt vẽ phản chiếu cảnh trên nước. Vẫn có hiệu ứng gợn sóng và màu trời.
- Vật liệu CC0 từ Poly Haven gồm [Medieval Wood](https://polyhaven.com/a/medieval_wood), [Forest Ground 04](https://polyhaven.com/a/forest_ground_04), [Grass Ground](https://polyhaven.com/a/grass_ground), [Jolcham Oak Bark 01](https://polyhaven.com/a/jolcham_oak_bark_01), [White Plaster Rough 02](https://polyhaven.com/a/white_plaster_rough_02) và [Brown Leather](https://polyhaven.com/a/brown_leather). Các tệp WebP đã nằm trong assets. Để nén lại, dùng `node materials.mjs <thư-mục>` với các ảnh 1K đặt tên theo mẫu `medieval_wood-Diffuse.jpg` và `medieval_wood-nor_gl.jpg`. Các ảnh pháp tuyến chỉ cần cho gỗ, đất rừng và da.
- Tạo hình lữ khách lấy cảm hứng từ kỹ thuật [loft và sweep của Sculta](https://github.com/wrong-nebula/sculta/blob/main/docs/reference/language-and-formats.md). Mũ phớt gợn sóng, nhành lúa và khăn được dựng trực tiếp trong Three.js. Cảnh nghỉ dùng nhân vật 3D, địa hình gần và phông núi vẽ bằng Canvas. Shader tạo ánh phản chiếu động trên hồ.
- Người chơi và An dùng SkinnedMesh toàn thân. Mỗi bộ xương có 69 xương, mỗi đỉnh gắn với tối đa 4 xương. Trang phục thân dùng chung bộ xương, tóc và một số phụ kiện gắn vào xương. NPC có chuyển động chờ. Không có hoạt ảnh môi khi nói. Góc thứ nhất dùng mô hình tay riêng.
- Dữ liệu chuyển động từ [CMU Graphics Lab](https://mocap.cs.cmu.edu/), NSF Grant #0196217. Lấy bản BVH [02_01 và 02_03](https://github.com/una-dinosauria/cmu-mocap/tree/master/data/002) lưu thành 1.bvh và 3.bvh rồi chạy `node motion.mjs <thư-mục>` để tạo assets/gait.json. Mỗi chu kỳ dùng 36 mẫu góc chân, tay và độ cao hông. Trò chơi nội suy theo quãng đường, chuyển dần giữa đi và chạy theo vận tốc.
- [Tree Stump 01](https://polyhaven.com/a/tree_stump_01) từ Poly Haven, CC0. Dùng `node scan.mjs <thư-mục> stump` theo quy ước tên tệp như Boulder 01 ở trên. Mẫu gốc cây giảm từ 41.046 còn 2.599 tam giác và dùng chung một ảnh WebP cho năm vị trí.
- Phông núi [Alps Field](https://polyhaven.com/a/alps_field) và vật liệu CC0 bổ sung của Poly Haven gồm [Medieval Wall 02](https://polyhaven.com/a/medieval_wall_02), [Old Stone Wall 02](https://polyhaven.com/a/old_stone_wall_02), [Roof Slates 03](https://polyhaven.com/a/roof_slates_03), [Mossy Cobblestone](https://polyhaven.com/a/mossy_cobblestone), [Poly Wool Herringbone](https://polyhaven.com/a/poly_wool_herringbone) và [Rusty Metal 03](https://polyhaven.com/a/rusty_metal_03). Để nén lại chạy `node fantasy-assets.mjs <thư-mục>` với ảnh toàn cảnh alps_field.jpg và các bản đồ theo mẫu medieval_wall_02-Diffuse.jpg, medieval_wall_02-nor_gl.jpg. Riêng kim loại chỉ dùng rusty_metal_03-Rough.jpg.
- [MakeHuman](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data) CC0. Tệp people.mjs tạo rig.bin và rig.json cho hai mesh toàn thân từ 3dobjs/base.obj và hai tệp targets/macrodetails/caucasian-male-young.target, caucasian-female-young.target. Đặt trong cùng thư mục với tên base.obj, male.target, female.target, thêm rigs/default.mhskel và rigs/default_weights.mhw vào cùng thư mục rồi chạy `node people.mjs <thư-mục>`. Da và trang phục tạo bằng mã. Không cần làm bước này khi triển khai.
- Để tạo lại assets/actions.json, thêm các tệp BVH [CMU 02](https://github.com/una-dinosauria/cmu-mocap/tree/master/data/002) gồm 02_04, 02_05 và 02_06, cùng [79_04](https://github.com/una-dinosauria/cmu-mocap/tree/master/data/079) vào thư mục dùng cho motion.mjs, giữ tên gốc. Mỗi hành động dùng 32 mẫu. Góc nhìn thứ ba phối hợp các góc khớp từ chuyển động đào, cúi nhặt, nhảy và ra đòn với động tác tính bằng mã. Một số thao tác dùng chung clip. Góc thứ nhất sử dụng một phần chuyển động tay. Vật lý quyết định độ cao và thời gian nhảy.
- Đã đo dist/index.html ở cửa sổ 1366 × 768 bằng Chromium headless, Intel Iris Xe, Direct3D 11. Hai lượt di chuyển bốn hướng, chạy và nhảy khoảng 5 giây mỗi lượt đạt trung bình 60 FPS. Chế độ tự động dùng độ phân giải nội bộ cuối lượt 1243 × 698 ở góc thứ nhất và 1290 × 725 ở góc thứ ba. Chưa đo thiết bị di động thực tế.
