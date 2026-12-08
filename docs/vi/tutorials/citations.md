---
source: 1c7a4f39fbe1
---

# Trích dẫn và tài liệu tham khảo

Parallax có sẵn trình quản lý trích dẫn, cho phép bạn nhập tài liệu tham khảo từ tệp BibTeX hoặc thư viện Zotero, chèn dấu trích dẫn vào văn bản, tự động điền trích dẫn cho hình ảnh và phân tử, và tạo một trang chiếu tài liệu tham khảo ở cuối bài trình bày.

## Mở trình quản lý tài liệu tham khảo

Chọn **Công cụ › Trích dẫn và tài liệu tham khảo…** để mở danh mục tài liệu tham khảo. Bạn cũng có thể mở từ nút **Cài đặt** ở góc trên bên phải (phần cài đặt bài trình bày), bằng mục **Quản lý tài liệu tham khảo**.

Hộp thoại có ba thẻ:

- **Thư viện**: tìm kiếm, xem, sắp xếp lại và trích dẫn các tài liệu bạn đã nhập
- **Nhập BibTeX**: dán hoặc tải lên tệp `.bib`
- **Zotero**: kết nối với thư viện Zotero và nhập các mục

## Nhập tài liệu tham khảo

### Từ tệp BibTeX

1. Mở hộp thoại tài liệu tham khảo và chuyển sang thẻ **Nhập BibTeX**.
2. Nhấp **Tải lên tệp .bib** để chọn tệp, hoặc dán trực tiếp các mục BibTeX vào ô văn bản.
3. Nhấp **Nhập mục**. Các bài báo đã có trong thư viện sẽ được bỏ qua, và thẻ Thư viện liệt kê những mục bị bỏ qua (xem [Mục trùng lặp](#duplicates)).

Các loại mục BibTeX tiêu chuẩn đều được hỗ trợ: `@article`, `@inproceedings`, `@book`, `@incollection`, `@phdthesis`, `@techreport`, `@misc` và nhiều loại khác.

### Từ Zotero

1. Mở hộp thoại tài liệu tham khảo và chuyển sang thẻ **Zotero**.
2. Nhập **User ID dạng số** và **Khóa API**. Bạn có thể tìm cả hai tại [zotero.org/settings/keys](https://www.zotero.org/settings/keys). User ID là con số hiển thị ở đầu trang đó (không phải tên người dùng của bạn).
3. Nhấp **Kết nối với Zotero**. Các bộ sưu tập và mục của bạn sẽ được tải.
4. Duyệt hoặc tìm kiếm trong thư viện theo tiêu đề, tác giả hoặc năm. Dùng danh sách thả xuống bộ sưu tập để lọc theo thư mục.
5. Nhấp **Nhập** bên cạnh từng mục, hoặc **Nhập tất cả mục đang hiển thị** để thêm mọi mục trên trang hiện tại.

::: tip
Các mục Zotero đã có trong danh mục tài liệu tham khảo sẽ hiển thị nhãn "Đã thêm" để bạn không vô tình nhập trùng. Một mục hiển thị "Có trong thư viện" khi cùng bài báo đó đã được thêm theo cách khác, chẳng hạn từ tệp .bib với một khóa khác; di chuột lên mục để xem nó trùng với mục nào.
:::

### Mục trùng lặp

Một bài báo được nhập hai lần, chẳng hạn một lần từ tệp .bib và một lần từ Zotero, sẽ xuất hiện hai lần trên trang chiếu tài liệu tham khảo, vì hai bản có khóa trích dẫn khác nhau. Vì vậy, Parallax so sánh bài báo chứ không chỉ so sánh khóa: hai mục được coi là cùng một bài báo nếu có cùng DOI, hoặc khi một trong hai không có DOI, thì có cùng tiêu đề và năm. Chữ hoa chữ thường, dấu ngoặc nhọn, dấu câu và dấu thanh trong tiêu đề không ảnh hưởng. Hai mục có DOI khác nhau luôn được giữ riêng, nên bản tiền in (preprint) và bản đã xuất bản đều có thể được liệt kê.

Khi nhập, mọi mục đã có trong thư viện theo cách này sẽ bị bỏ qua. Các bản trùng đã có sẵn trong thư viện được đánh dấu trong thẻ Thư viện bằng **bản trùng của** kèm khóa của bản đầu tiên. Hãy xóa bản mà các trang chiếu của bạn không trích dẫn, tức bản hiển thị dấu gạch ngang thay vì con số; nếu cả hai đều được trích dẫn, hãy xóa bản được đánh dấu và trích dẫn bản còn lại thay thế.

## Kiểu trích dẫn

Chọn một trong hai kiểu trong thẻ **Cài đặt** của hộp thoại tài liệu tham khảo:

| Kiểu | Ví dụ | Mô tả |
|---|---|---|
| Đánh số | [1], [2], [3] | Số lấy từ chỉ mục trích dẫn (xem [Cài đặt](#settings)) |
| Tác giả–Năm | (Smith, 2020) | Họ của tác giả đầu tiên và năm |

## Chèn trích dẫn vào văn bản

1. Nhấp vào một **phần tử văn bản** trên trang chiếu để con trỏ hoạt động.
2. Mở danh mục tài liệu tham khảo (**Công cụ › Trích dẫn và tài liệu tham khảo…**).
3. Trong thẻ **Thư viện**, nhấp nút **Trích dẫn** bên cạnh tài liệu bạn muốn chèn.
4. Một dấu trích dẫn đã định dạng (ví dụ `[1]` hoặc `(Smith et al., 2020)`) được chèn vào vị trí con trỏ. Dấu này là một khối duy nhất, giống như phương trình: nó được di chuyển và xóa nguyên khối, và ghi nhớ mục mà nó trích dẫn.

::: warning
Bạn phải đang chỉnh sửa một phần tử văn bản trước khi mở hộp thoại. Nếu không có con trỏ văn bản nào hoạt động, nút Trích dẫn sẽ không có chỗ để chèn dấu trích dẫn.
:::

## Trích dẫn cho hình ảnh và phân tử

Khi bạn chọn một hình ảnh hoặc phân tử, bảng bên phải hiển thị mục **Trích dẫn** với các trường Văn bản và Liên kết. Các trường này liên kết với danh mục tài liệu tham khảo của bạn:

1. Chọn một hình ảnh hoặc phân tử trên khung vẽ.
2. Trong bảng bên phải, tìm mục **Trích dẫn**.
3. Bắt đầu nhập tên tác giả, tiêu đề, năm hoặc khóa BibTeX vào trường **Văn bản**.
4. Một danh sách thả xuống hiện ra với các mục tài liệu tham khảo phù hợp. Nhấp vào một mục để chọn.
5. Trường văn bản tự động điền tác giả và năm (ví dụ "Smith et al. (2020)"), và trường liên kết tự động điền URL DOI của bài báo.
6. Nếu không có mục tài liệu tham khảo nào phù hợp, bạn có thể tự do nhập bất kỳ văn bản nào.

Chú thích được tạo từ một mục vẫn trích dẫn mục đó ngay cả sau khi bạn sửa văn bản. Bên dưới các trường, **Đang trích dẫn …** cho biết tên mục đó; nhấp **×** tại đó để ngừng trích dẫn. Xóa trống trường Văn bản cũng bỏ liên kết với mục đó.

Phân tử lấy từ PubChem có thể tự lấy trích dẫn: xem [Trích dẫn PubChem](/tutorials/molecules#citing-pubchem).

Chế độ hiển thị trích dẫn có thể đặt là **Thanh chú thích** (bên dưới hình ảnh) hoặc **Tham chiếu bên** (chữ dọc ở mép phải trang chiếu).

## Trang chiếu tài liệu tham khảo

Khi các trang chiếu của bạn trích dẫn ít nhất một mục, một trang chiếu **Tài liệu tham khảo** sẽ được tự động tạo ở cuối bài trình bày. Bạn không cần tự tạo hay cập nhật trang này.

Trang chiếu tài liệu tham khảo bao gồm:

- Các mục tài liệu được đánh số, gồm tác giả, năm, tiêu đề, tạp chí/hội nghị, tập và số trang
- Liên kết DOI có thể nhấp khi có sẵn, nếu không thì là liên kết đến URL của mục, được đặt tên theo trang web (với bản ghi PubChem là `pubchem.ncbi.nlm.nih.gov`)
- Tự động bố cục hai cột khi có hơn 8 tài liệu

Chỉ những mục bạn thực sự trích dẫn mới được đưa vào chỉ mục. Một mục nằm trong thư viện
mà không được trích dẫn sẽ không có số và không xuất hiện trên trang chiếu. Thẻ Thư viện hiển thị dấu gạch ngang
thay vì con số cho mục đó, và phần đầu cho biết có bao nhiêu mục của bạn đang
được trích dẫn.

Trang này xuất hiện là trang chiếu cuối cùng ở mọi nơi bài trình bày hiển thị: trong chế độ trình chiếu, liên kết chia sẻ
và trình xem trực tiếp, khi xuất HTML và xuất PDF. Trong trình soạn thảo, nó nằm cuối cùng trong
bảng trang chiếu, có nhãn **REF**; chọn nó để xem bản xem trước, có nhãn
**Tự động tạo**. Bạn không thể chỉnh sửa trang này: muốn thay đổi nội dung, hãy sửa
danh mục tài liệu tham khảo chứ không sửa trang chiếu. Định dạng xuất duy nhất không có trang này là PowerPoint,
vì PowerPoint không thể mang theo danh sách tài liệu tham khảo đã định dạng và có liên kết.

## Cài đặt

Thẻ **Cài đặt** của hộp thoại tài liệu tham khảo chứa hai lựa chọn quyết định
cách đánh số trích dẫn.

**Kiểu trích dẫn**: số dạng `[1]`, hoặc `(Tác giả, Năm)`.

**Thứ tự chỉ mục**: cách gán số:

| Thứ tự | Cách đánh số |
|-------|-----------|
| Thứ tự trình bày | Theo lần đầu trích dẫn xuất hiện: lần lượt từng trang chiếu, và từ trên xuống dưới, từ trái sang phải trong mỗi trang chiếu |
| Thứ tự bảng chữ cái | Theo họ của tác giả đầu tiên, sau đó theo năm, rồi theo tiêu đề |

Bên dưới hai cài đặt này, thẻ liệt kê chính chỉ mục: mọi mục được trích dẫn cùng
con số hiện tại của nó, để bạn thấy ngay tác động của mỗi thay đổi.

Thứ tự các mục trong thẻ **Thư viện** không còn ảnh hưởng đến cách đánh số;
đó chỉ là cách bạn sắp xếp thư viện.

### Cách các dấu trích dẫn luôn được cập nhật

Dấu trích dẫn được chèn bằng **Trích dẫn** ghi nhớ *mục nào* nó trỏ tới, chứ không
chỉ con số nó hiển thị lúc đó. Khi bạn thay đổi kiểu hoặc thứ tự, mọi
dấu trích dẫn đều cập nhật theo, trên khung vẽ và trong mọi bản xuất.

Các dấu trích dẫn được tạo trước đây, cũng như mọi `[1]` bạn tự gõ tay, chỉ mang một
con số. Thẻ Cài đặt sẽ phát hiện chúng và đề xuất **Liên kết và đánh số lại dấu trích dẫn**,
thao tác này gắn từng dấu với mục mà con số của nó trỏ tới trong thư viện và
đưa mục đó vào chỉ mục.

## Quản lý danh mục tài liệu tham khảo

Trong thẻ **Thư viện** của hộp thoại tài liệu tham khảo:

- **Tìm kiếm** bằng ô phía trên danh sách: ô này tìm theo tiêu đề, tác giả, năm, tạp chí và khóa trích dẫn, và mọi từ bạn nhập đều phải xuất hiện đâu đó trong mục, theo thứ tự bất kỳ (`brown 2016` sẽ tìm thấy Brown et al. 2016). Dấu thanh không ảnh hưởng, nên `schrodinger` tìm thấy Schrödinger. Nhấn Esc để xóa ô tìm kiếm. Các nút mũi tên bị tắt khi đang tìm kiếm, vì các mục liền kề có thể đang bị ẩn.
- **Sắp xếp lại** các mục bằng các nút mũi tên lên/xuống. Thao tác này sắp xếp chính thư viện; cách đánh số tuân theo thứ tự chỉ mục đặt trong **Cài đặt**.
- **Xóa** một mục bằng cách nhấp nút X. Nếu các trang chiếu của bạn trích dẫn mục đó, nó sẽ bị loại khỏi chỉ mục và trang chiếu tài liệu tham khảo, còn các dấu trích dẫn của nó giữ nhãn hiển thị cuối cùng, vì vậy hãy trích dẫn một mục khác thay thế. Con số bên cạnh mỗi mục cho biết mục đó có được trích dẫn hay không: dấu gạch ngang nghĩa là không.
- **Trích dẫn** một mục bằng cách nhấp nút Trích dẫn (khi đang chỉnh sửa một phần tử văn bản).

Các thay đổi được tự động lưu cùng bài trình bày của bạn.
