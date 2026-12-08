---
source: 2d797229a185
---

# Video và âm thanh

## Video

### Từ URL

1. Mở **Chèn** trên thanh công cụ và trong mục **Phương tiện**, nhấp **Video từ URL…** (hoặc **Tải video lên…** nếu dùng tệp).
2. Dán URL video (MP4, WebM hoặc Ogg).
3. Phần tử video xuất hiện trên trang chiếu kèm các nút điều khiển phát.

### Bằng cách tải lên

1. Nhấp vào mũi tên tải lên cạnh nút Video.
2. Chọn một tệp video từ máy tính của bạn.
3. Tệp được tải lên máy chủ và nhúng vào trang chiếu.

### Thuộc tính video

Chọn phần tử video để thiết lập trong bảng bên phải:

- **Điều khiển**: hiện/ẩn các nút điều khiển phát
- **Tự động phát**: bắt đầu phát khi trang chiếu được hiển thị
- **Lặp lại**: phát lại khi kết thúc
- **Tắt tiếng**: bắt đầu với âm thanh bị tắt (bắt buộc để tự động phát trên hầu hết trình duyệt)
- **Vừa khung**: `contain` hoặc `cover`
- **Ảnh bìa**: hình thu nhỏ hiển thị trước khi bắt đầu phát

::: tip
Để tính năng tự động phát hoạt động trên hầu hết trình duyệt, bạn cần bật thêm **Tắt tiếng**. Trình duyệt chặn tự động phát có tiếng để tránh âm thanh không mong muốn.
:::

## Âm thanh

1. Mở **Chèn** trên thanh công cụ và trong mục **Phương tiện**, nhấp **Tải âm thanh lên…**.
2. Nhập URL tệp âm thanh hoặc tải tệp lên.
3. Một trình phát âm thanh xuất hiện trên trang chiếu.

Phần tử âm thanh hỗ trợ các tùy chọn điều khiển, tự động phát, lặp lại và tắt tiếng giống như video.

## Mô hình 3D

Hiển thị một chi tiết hoặc một cụm lắp ráp mà bạn và khán giả có thể xoay quanh.

1. Mở **Chèn** trên thanh công cụ và trong mục **Phương tiện**, chọn **Mô hình 3D…**.
2. Chọn một tệp **STL** hoặc **GLB**. Hầu hết các chương trình CAD đều xuất được một trong hai định dạng này (SolidWorks, Fusion, Onshape, FreeCAD, Blender).
3. Mô hình xuất hiện trên trang chiếu, được căn cho vừa khung.

Kéo để xoay, cuộn để thu phóng và kéo chuột phải để di chuyển. Thao tác này hoạt động khi trình chiếu, và trong trình soạn thảo khi mô hình đang được chọn.

### Thuộc tính mô hình

Chọn mô hình để thiết lập trong bảng bên phải:

- **Góc nhìn**: góc ban đầu (đẳng cự, trước, trên hoặc phải)
- **Trục hướng lên**: hướng nào là phía trên. **Tự động** dùng Z cho tệp STL, lựa chọn thông dụng trong CAD, và Y cho tệp GLB, theo định nghĩa của glTF. Hãy đổi trục nếu mô hình bị nằm nghiêng.
- **Màu (STL)**: màu cho tệp STL không có màu riêng. Tệp GLB giữ nguyên vật liệu của chúng.
- **Nền**: mặc định trong suốt để nhìn thấy trang chiếu phía sau
- **Tự xoay**: xoay chậm, tạm dừng khi có người kéo
- **Hiện cạnh**: viền các cạnh sắc, giống như trong các chương trình CAD
- **Thay tệp STL / GLB**: thay bằng bản xuất mới mà vẫn giữ các thiết lập

::: tip
Hãy xuất tệp GLB không dùng nén Draco hoặc meshopt; trình xem hiện chưa đọc được các định dạng nén này. Với tệp STEP hoặc IGES, hãy xuất sang STL hoặc GLB từ chương trình CAD của bạn trước.
:::
