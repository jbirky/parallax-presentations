---
source: 48c4becfb25f
---

# Phân tử

Đưa một phân tử hoặc protein 3D vào trang chiếu, lấy từ PubChem, Protein Data Bank hoặc từ tệp cấu trúc của riêng bạn. Bạn có thể xoay và thu phóng phân tử trên canvas. Khi trình chiếu, cả bạn lẫn khán giả đều có thể xoay nó. Phân tử được vẽ bằng [3Dmol.js](https://3dmol.org).

## Thêm phân tử

1. Mở **Sơ đồ** trên thanh công cụ và nhấp **Phân tử**.
2. Chọn nguồn của cấu trúc:
   - **PubChem**: nhập tên hoặc CID của hợp chất (`caffeine`, `aspirin`, `2519`). Bạn sẽ nhận được hình dạng 3D do PubChem tính cho hợp chất đó.
   - **Protein Data Bank**: nhập mã PDB (`1UBQ`, `4HHB`). Các mục quá lớn so với định dạng PDB sẽ được tải về ở dạng mmCIF.
   - **Tệp**: tải lên tệp PDB, mmCIF, SDF, MOL, MOL2, XYZ, PQR hoặc GRO, tối đa 50 MB.
3. Nhấp **Thêm**.

Cấu trúc được lưu cùng bài thuyết trình, giống như ảnh đã tải lên. Vì vậy, khi trình chiếu bạn không cần đến PubChem, PDB hay Internet.

Để dùng một cấu trúc khác sau này, hãy chọn phân tử và nhấp **Đổi phân tử…** trong bảng bên phải. Các thiết lập kiểu của bạn vẫn được giữ nguyên.

## Xoay phân tử

Khi phân tử đang được chọn trên canvas, và mỗi khi được trình chiếu:

- Kéo để xoay.
- Cuộn để thu phóng.
- Nhấn Ctrl và kéo (hoặc kéo bằng nút chuột giữa) để di chuyển.

Để di chuyển chính phần tử trên canvas, trước tiên hãy nhấp ra ngoài phần tử, rồi kéo nó.

## Góc nhìn ban đầu

Ban đầu, phân tử được căn cho vừa khung. Để phân tử bắt đầu từ một góc khác, hãy xoay nó trên canvas rồi nhấp **Giữ góc nhìn này** trong bảng bên phải. **Đặt lại góc nhìn** sẽ đưa phân tử về trạng thái vừa khung.

## Kiểu

| Thiết lập | Tác dụng |
|---|---|
| **Kiểu** | **Tự động** vẽ protein và axit nucleic ở dạng dải, còn mọi thứ khác ở dạng bi và que. Bạn cũng có thể chọn Dải, Bi và que, Que, Lấp đầy không gian hoặc Khung dây. Ở dạng dải, phối tử và ion được vẽ dạng bi và que với nguyên tử carbon màu xanh lá, còn nước được ẩn đi. |
| **Màu** | **Tự động** tô dạng dải theo dải màu cầu vồng từ đầu N đến đầu C, và tô nguyên tử theo nguyên tố. Bạn cũng có thể tô màu theo nguyên tố, theo chuỗi, theo dải màu cầu vồng hoặc theo cấu trúc bậc hai. |
| **Nền** | Mặc định là trong suốt để trang chiếu hiện ra phía sau. Bỏ chọn **Trong suốt** để đặt màu nền riêng. |
| **Hiện hydro** | Vẽ các nguyên tử hydro nếu tệp có chứa chúng. |
| **Hiện bề mặt** | Thêm bề mặt phân tử bán trong suốt. Với protein lớn, việc tính bề mặt mất vài giây. |
| **Tự xoay** | Xoay chậm phân tử khi nó được hiển thị. Khi bạn chạm vào để xoay, phân tử sẽ ngừng tự xoay. |

## Trích dẫn PubChem

Với hợp chất lấy từ PubChem, hãy nhấp **Trích dẫn PubChem** trong mục **Trích dẫn** của bảng bên phải. Parallax sẽ lấy bản ghi của hợp chất từ PubChem và:

- thêm trích dẫn của PubChem cho hợp chất đó vào thư viện của bạn, đúng như nút **Cite** của PubChem cung cấp: *National Center for Biotechnology Information (2026). PubChem Compound Summary for CID 2519, Caffeine.*, kèm liên kết tới bản ghi, và
- ghi nguồn bên dưới phân tử là **PubChem CID 2519**, liên kết tới cấu dạng 3D của hợp chất, đúng theo cách PubChem yêu cầu ghi nguồn khi dùng lại cấu trúc 3D.

Chú thích trích dẫn mục trong thư viện, nên bản ghi sẽ được liệt kê trên [trang tài liệu tham khảo](/tutorials/citations#references-slide). Khi trích dẫn lại cùng một hợp chất, mục đã có sẽ được dùng lại. Bạn có thể thay đổi nội dung, màu sắc và vị trí của chú thích giống như với ảnh ([Trích dẫn cho ảnh](/tutorials/citations#image-and-molecule-citations)).

## In và xuất

- **PDF**: vẽ phân tử ở góc nhìn ban đầu, ở trạng thái tĩnh.
- **HTML ngoại tuyến**: chứa sẵn cấu trúc, nhưng tải 3Dmol.js từ Internet, giống như cách mô hình 3D tải trình xem của chúng.
- **PowerPoint (.pptx)**: bỏ qua phân tử, giống như các nội dung nhúng khác.

Nhấp vào phân tử sẽ xoay nó, nên phân tử không thể có hành động khi nhấp riêng. Tuy vậy, thao tác nhấp hoặc di chuột lên một phần tử khác vẫn có thể hiện hoặc ẩn phân tử.

## Phương trình hóa học

Để viết phản ứng trong hộp văn bản hoặc khối LaTeX, hãy dùng `\ce{…}`. Xem [Phương trình hóa học](/tutorials/using-latex#chemical-equations).
