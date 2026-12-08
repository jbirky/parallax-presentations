---
source: c24d63738436
---

# Giản đồ thời gian

Vẽ dạng sóng xung nhịp, tín hiệu và bus chỉ từ vài dòng WaveJSON, định dạng của [WaveDrom](https://wavedrom.com), vốn được dùng trong datasheet phần cứng và giáo trình. Khi bạn trình chiếu, dạng sóng có thể hiện ra từng chu kỳ một, kèm con trỏ ở sườn và chú thích cho mỗi bước. WaveDrom cũng vẽ được các trường bit của thanh ghi.

## Tạo giản đồ

1. Mở **Sơ đồ** trên thanh công cụ và nhấp **Giản đồ thời gian**.
2. Trình soạn thảo mở ra với một xung nhịp, một bus dữ liệu và một cặp bắt tay request và acknowledge. Sửa WaveJSON ở bên trái, hoặc chọn giản đồ khác từ **Bắt đầu từ…**: một byte SPI, I²C, một khung UART, bắt tay valid và ready kiểu AXI, một pipeline, hoặc các trường của một lệnh RISC-V.
3. Nhấp **Chèn**.

Giản đồ bên phải được vẽ lại ngay khi bạn gõ. Nếu không đọc được WaveJSON, dòng bên dưới sẽ cho biết lý do và lỗi nằm ở dòng nào.

Để thay đổi sau này, nhấp đúp vào giản đồ hoặc chọn nó rồi nhấp **Sửa giản đồ thời gian…** ở bảng bên phải.

## Viết WaveJSON

Một giản đồ là một danh sách tín hiệu, mỗi tín hiệu có tên và một dạng sóng, mỗi ký tự ứng với một chu kỳ:

```js
{ signal: [
  { name: 'clk',  wave: 'p.....' },
  { name: 'data', wave: 'x.34.x', data: ['head', 'body'] },
  { name: 'req',  wave: '0.1..0' },
] }
```

| Ký tự | Vẽ ra |
|---|---|
| `p` `n` | Xung nhịp có sườn lên hoặc sườn xuống ở đầu mỗi chu kỳ; `P` `N` thêm mũi tên ở sườn |
| `0` `1` | Mức thấp hoặc cao |
| `l` `h` | Mức thấp hoặc cao với sườn dốc, như của xung nhịp |
| `x` | Không xác định |
| `z` | Trở kháng cao |
| `=` và `2` đến `9` | Một giá trị trên bus, được gán nhãn lần lượt theo danh sách `data` của tín hiệu; chữ số quy định màu của nó |
| `.` | Giống chu kỳ trước |
| `\|` | Một khoảng ngắt, cho đoạn thời gian được lược bỏ |
| `u` `d` | Kéo lên hoặc kéo xuống |

Bạn còn có thể viết:

- `{}` để trống một hàng; `['Name', signal, signal]` gom các tín hiệu vào một nhóm có nhãn.
- `period: 2` kéo giãn các chu kỳ của một tín hiệu; `phase: 0.5` dịch nó đi.
- `node: '..a...'` đặt tên cho các sự kiện, và `edge: ['a~>b label']` vẽ mũi tên giữa chúng: `->` thẳng, `~>` cong, `-|>` vuông góc, `<->` hai chiều.
- `head: { text: 'Title', tick: 0 }` thêm tiêu đề và đánh số các chu kỳ; `foot` đặt chữ bên dưới giản đồ.
- `config: { hscale: 2 }` nới rộng mọi chu kỳ.

Khóa không cần dấu ngoặc kép, chuỗi có thể dùng dấu nháy đơn và danh sách có thể kết thúc bằng dấu phẩy, giống như trong trình soạn thảo của chính WaveDrom. [Hướng dẫn](https://wavedrom.com/tutorial.html) của WaveDrom có đầy đủ mọi tính năng.

### Thanh ghi

Một danh sách các trường dưới `reg` sẽ vẽ một thanh ghi, các bit có trọng số thấp nhất nằm bên phải:

```js
{ reg: [
  { bits: 7,  name: 'opcode', attr: 'OP-IMM' },
  { bits: 5,  name: 'rd' },
  { bits: 3,  name: 'funct3' },
  { bits: 5,  name: 'rs1' },
  { bits: 12, name: 'imm[11:0]' },
], config: { bits: 32 } }
```

## Màu sắc

**Cho trang chiếu tối** vẽ bằng giao diện tối của WaveDrom; **Cho trang chiếu sáng** vẽ bằng giao diện thông thường. Giản đồ mới sẽ khớp với trang chiếu chứa nó. Bạn có thể đổi trong trình soạn thảo hoặc ở bảng bên phải.

## Hiện dần từng chu kỳ

Trong phần **Các bước** của trình soạn thảo, mỗi bước hiển thị dạng sóng đến một chu kỳ nhất định:

- **Thêm bước** hiện thêm một chu kỳ so với bước trước; gõ đè lên chu kỳ của bước để thay đổi. Một bước có thể dừng ở giữa chu kỳ (2.5).
- **Mỗi _n_ chu kỳ một bước** tạo một bước cho mỗi _n_ chu kỳ cho đến hết.
- **Trước bước đầu tiên, hiển thị** quy định lượng nội dung hiện ra khi mở trang chiếu. Ở mức 0, chỉ tên tín hiệu được hiển thị.
- Đặt **chú thích** cho một bước và chú thích đó sẽ hiện dưới giản đồ từ bước đó trở đi, cho đến khi chú thích của một bước sau thay thế nó.
- **Con trỏ tại nơi dạng sóng dừng** vẽ một đường nét đứt ở mép phần đang hiển thị.

Nhấp **Xem trước hiệu ứng** để đi qua từng bước giống như khi trình chiếu (→ và ←). **Bước đầu tiên tại bước trang chiếu**, ở bảng bên phải, sắp xếp các bước xen giữa những hiệu ứng khác của trang chiếu.

Khung vẽ luôn hiển thị mọi chu kỳ. Trong PDF, mỗi bước có một trang riêng. Thanh ghi không có bước.

## Sao chép ra ngoài

- **Sao chép WaveJSON**, ở bảng bên phải hoặc trong trình soạn thảo, sao chép mã nguồn; mã này cũng mở được trong [trình soạn thảo của WaveDrom](https://wavedrom.com/editor.html).
- **SVG**, trong trình soạn thảo, sao chép hình vẽ dưới dạng văn bản của tệp SVG, để dùng cho bài báo hoặc datasheet.
- Xuất **PowerPoint (.pptx)** đặt giản đồ lên trang chiếu của nó dưới dạng hình ảnh.

WaveDrom do Aliaksei Chapyzhenka và những người khác phát triển, theo giấy phép MIT.
