---
source: f638497da314
---

# Biểu đồ Gantt

Vẽ một lịch trình chỉ từ vài dòng văn bản: các công việc là những thanh trên trục thời gian, được nhóm theo phần, kèm các mốc quan trọng, mũi tên từ mỗi công việc đến những công việc phải chờ nó, tiến độ và một đường đánh dấu hôm nay. Biểu đồ được viết theo cú pháp gantt của [Mermaid](https://mermaid.js.org/syntax/gantt.html), nên bạn có thể dán nguyên một biểu đồ từ README hoặc ghi chú của mình. Khi trình chiếu, biểu đồ có thể hiện dần từng công việc hoặc từng phần.

## Tạo biểu đồ

1. Mở **Biểu đồ** trên thanh công cụ và nhấp **Biểu đồ Gantt**.
2. Trình soạn thảo mở ra với một năm quan sát mẫu: một đề xuất, hai đợt quan sát, phần phân tích và một bài báo. Hãy sửa văn bản bên trái, hoặc chọn biểu đồ khác trong **Bắt đầu từ…**: một tài trợ ba năm tính theo tháng, lộ trình nghiên cứu sinh, một bản phát hành phần mềm, các giai đoạn của một sứ mệnh không gian, hoặc một học kỳ theo tuần.
3. Nhấp **Chèn**.

Biểu đồ được vẽ lại ngay khi bạn gõ. Nếu một dòng không đọc được, ô bên dưới văn bản sẽ cho biết dòng nào và vì sao.

Để chỉnh sửa sau này, nhấp đúp vào biểu đồ hoặc chọn biểu đồ rồi nhấp **Sửa biểu đồ Gantt…** ở bảng bên phải.

## Viết công việc

Mỗi dòng một công việc: tên công việc, dấu hai chấm, rồi đến thời gian diễn ra:

```
title Survey plan
dateFormat YYYY-MM-DD
section Observing
Commissioning   :done, comm, 2027-01-04, 6w
Survey          :crit, survey, after comm, 20w
section Analysis
Pipeline        :pipe, 2027-02-01, 12w
First results   :milestone, after survey pipe, 0d
today 2027-03-01
```

Sau dấu hai chấm lần lượt là:

- **Thẻ**, nếu có: `done` (vẽ nhạt hơn), `active` (có viền), `crit` (màu đỏ, cho đường găng), `milestone` (hình thoi).
- **Một id**, nếu các công việc khác sẽ tham chiếu đến công việc này.
- **Thời điểm bắt đầu**: một ngày, `after id` (bắt đầu khi công việc đó kết thúc; ghi nhiều id để chờ công việc kết thúc muộn nhất), hoặc bỏ trống để bắt đầu khi công việc ngay phía trên kết thúc.
- **Thời điểm kết thúc**: một ngày, một khoảng thời gian (`3d`, `2w`, `4mo`, `1y`), hoặc `until id` (kết thúc khi công việc đó bắt đầu).
- **Tiến độ**, nếu muốn: `40%` ở cuối sẽ tô đầy phần tương ứng của thanh.

| Bạn viết | Kết quả |
|---|---|
| `Task : 2027-01-04, 3w` | Bắt đầu ngày 4 tháng 1, kéo dài ba tuần |
| `Task : a1, 2027-01-04, 2027-02-01` | Có tên a1, từ ngày 4 tháng 1 đến ngày 1 tháng 2 |
| `Task : after a1, 2w` | Hai tuần, từ khi a1 kết thúc, có mũi tên từ a1 |
| `Task : 2w` | Hai tuần, từ khi công việc phía trên kết thúc |
| `Launch : milestone, after a1, 0d` | Một hình thoi tại điểm a1 kết thúc |

Giống như trong Mermaid, ngày kết thúc là ngày đầu tiên *sau* công việc: `2027-01-04, 2027-01-06` là hai ngày. Viết `inclusiveEndDates` trên một dòng riêng để tính cả ngày cuối.

Tên công việc có thể chứa dấu hai chấm (`Phase A: concept :a, 2024-01-01, 18mo`); dấu hai chấm cuối cùng trên dòng mới là nơi bắt đầu phần thời gian.

### Các dòng khác

- `title Text` đặt tiêu đề phía trên biểu đồ.
- `section Name` bắt đầu một phần. Mỗi phần có một màu và một hàng tiêu đề riêng.
- `dateFormat` cho biết cách viết ngày: `YYYY-MM-DD` (mặc định), `DD/MM/YYYY`, `MM/DD/YYYY`, `YYYY-MM`, v.v. `2027-01-04` luôn được hiểu.
- `today 2027-03-15` vẽ một đường đứt nét có nhãn Hôm nay; `marker 2027-06-01 Proposal due` vẽ một đường với nhãn của bạn. Tối đa 12 đường.
- Dòng `gantt` của Mermaid, `axisFormat`, `excludes` và các dòng tương tự sẽ được bỏ qua, nên biểu đồ dán vào vẫn hoạt động.

### Tháng, quý và năm không cần ngày cụ thể

Đề xuất tài trợ và kế hoạch môn học thường tính theo tháng hoặc tuần chứ không theo ngày. Hãy viết `dateFormat number` và cho mỗi công việc một điểm bắt đầu và một độ dài, tính theo đơn vị đếm từ 0:

```
dateFormat number
units Month
group 12 Year
section Aim 1
Design and build :build, 0, 9
Commissioning    :after build, 4
```

`units Month` đặt nhãn cho trục, còn `group 12 Year` thêm một hàng phía trên để gom các tháng thành Year 1, Year 2, v.v. Trục đánh số đơn vị từ 1, nên một công việc ở `0, 9` sẽ chiếm từ tháng 1 đến tháng 9.

## Giao diện

- **Màu sắc**: dành cho trang chiếu tối hoặc sáng. Biểu đồ mới sẽ khớp với trang chiếu chứa nó.
- **Tên công việc**: trong một cột bên trái, hoặc trên các thanh (bên trong thanh nếu vừa, nếu không thì ngay sau thanh), cách này để lại nhiều chỗ hơn cho trục thời gian.
- **Mũi tên**: từ mỗi công việc đến những công việc bắt đầu `after` nó. Bỏ chọn để ẩn chúng.

Trục tự chọn thang đo dựa trên độ dài của biểu đồ: ngày dưới tháng, tuần dưới tháng, tháng dưới năm, quý dưới năm, hoặc năm.

## Hiện dần từng bước

Trong mục **Các bước** của trình soạn thảo, chọn **Theo công việc** hoặc **Theo phần**. Mỗi lần nhấp, thanh của công việc tiếp theo (hoặc phần tiếp theo) sẽ dài ra từ điểm bắt đầu, theo thứ tự đã viết. Mũi tên xuất hiện cùng với công việc muộn hơn trong hai công việc mà nó nối. Các đường đánh dấu hiện ngay từ đầu. **Làm mờ các bước trước** sẽ làm tối những gì đã hiện.

Nhấp **Xem trước hiệu ứng** để đi qua từng bước giống như khi trình chiếu (→ và ←). **Bước đầu tiên tại bước của trang chiếu**, ở bảng bên phải, đặt các bước này xen giữa các hiệu ứng khác của trang chiếu.

Khung soạn thảo luôn hiển thị mọi công việc. Trong PDF, mỗi bước có một trang riêng.

## Sao chép ra ngoài

- **Sao chép Mermaid**, ở bảng bên phải hoặc trong trình soạn thảo, sao chép biểu đồ dưới dạng khối Mermaid cho GitHub, GitLab hoặc Obsidian. Những gì Mermaid không đọc được sẽ bị bỏ qua: đường đánh dấu, tiến độ, `units` và `group`. Biểu đồ dùng đơn vị thuần (`dateFormat number`) sẽ không vẽ được trong Mermaid.
- **SVG**, trong trình soạn thảo, sao chép hình vẽ dưới dạng văn bản của tệp SVG.
- Xuất **PowerPoint (.pptx)** đặt biểu đồ lên trang chiếu dưới dạng hình ảnh.
