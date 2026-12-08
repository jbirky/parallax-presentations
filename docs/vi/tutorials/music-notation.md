---
source: 6bac49c3fe58
---

# Ký hiệu âm nhạc

Đưa một giai điệu, một gam, một vòng hợp âm hay một bản nhạc piano lên trang chiếu, ghi trên khuông nhạc. Bạn viết bằng [ký hiệu ABC](https://abcnotation.com/wiki/abc:standard:v2.1), định dạng văn bản thuần mà các tuyển tập nhạc dân gian sử dụng, nên một bài lấy từ đó có thể dán vào nguyên vẹn. Khi trình chiếu, bản nhạc có thể hiện ra từng ô nhịp hoặc từng dòng, và nút phát sẽ chơi bản nhạc, làm sáng từng nốt khi nốt đó vang lên.

## Tạo bản nhạc

1. Mở **Sơ đồ** trên thanh công cụ và nhấp **Ký hiệu âm nhạc**.
2. Trình soạn thảo mở ra với một giai điệu có lời. Sửa văn bản bên trái hoặc chọn một bản nhạc khác từ **Bắt đầu từ…**: gam trưởng, vòng hợp âm I–IV–V–I, một bản minuet trên khuông nhạc kép, trường độ nốt và dấu lặng, sắc thái và cách diễn tấu, hoặc một bài dân ca có dấu lặp lại cùng khung kết thúc thứ nhất và thứ hai.
3. Nhấp **Phát** để nghe, rồi nhấp **Chèn**.

Bản nhạc được vẽ lại ngay khi bạn gõ. Nếu một dòng không đọc được, ô bên dưới văn bản sẽ cho biết dòng nào và lý do.

Để sửa sau này, nhấp đúp vào bản nhạc hoặc chọn nó rồi nhấp **Sửa bản nhạc…** ở bảng bên phải.

## Viết bản nhạc

Phần đầu gồm mỗi dòng một trường, kết thúc bằng giọng, rồi đến phần nhạc:

```
T:Twinkle, Twinkle, Little Star
M:4/4
L:1/4
Q:1/4=100
K:C
C C G G | A A G2 | F F E E | D D C2 |
w: Twin-kle, twin-kle, lit-tle star, how I won-der what you are!
```

| Trường | Ý nghĩa |
|---|---|
| `T:` | Tiêu đề (`T:` thứ hai là tiêu đề phụ) |
| `C:` | Tác giả, nằm bên phải |
| `M:` | Số chỉ nhịp: `4/4`, `3/4`, `6/8`, `C` (nhịp 4/4), `C\|` (nhịp 2/2) |
| `L:` | Độ dài của một nốt không ghi trường độ: `1/4` khiến `C` là nốt đen, `1/8` là nốt móc đơn |
| `Q:` | Nhịp độ, hiển thị phía trên bản nhạc và dùng khi phát: `Q:1/4=120`, hoặc `Q:"Allegro" 1/4=120` |
| `K:` | Giọng, đặt cuối cùng: `C`, `G`, `Bb`, `F#m`, `D dor` (cả điệu thức). Thêm `bass`, `alto`, `tenor` hoặc `treble-8` để dùng khóa nhạc khác |

Mỗi dòng nhạc trở thành một dòng của bản nhạc.

### Nốt nhạc

| Bạn viết | Bạn được |
|---|---|
| `C D E F G A B` | Quãng tám từ Đô giữa trở lên |
| `c d e` · `c'` · `C,` | Cao hơn một quãng tám · cao hơn hai quãng tám · thấp hơn một quãng tám |
| `^F` `_B` `=E` `^^F` | Dấu thăng, dấu giáng, dấu bình, thăng kép |
| `A2` `A/` `A3/2` `A/4` | Dài gấp đôi, một nửa, gấp rưỡi, một phần tư |
| `A>B` · `A<B` | A có chấm dôi và B ngắn · ngược lại |
| `z` `z2` `Z` | Dấu lặng; `Z` lặng cả ô nhịp |
| `[CEG]2` | Một hợp âm |
| `A-A` | Dấu nối |
| `(ABc)` | Dấu luyến |
| `(3ABc` | Chùm ba (cả `(5` và tương tự) |

Các nốt viết liền nhau không có dấu cách sẽ được nối chùm: `ABcd` là một nhóm bốn nốt móc đơn, `AB cd` là hai cặp. Dấu hóa được hiển thị đúng như bạn viết và có hiệu lực đến hết ô nhịp, như trong nhạc in. Các dấu thăng, giáng của hóa biểu được áp dụng tự động.

### Vạch nhịp, dấu lặp lại và khung kết thúc

`|` vạch nhịp, `||` vạch kép, `|]` vạch kết thúc, `|:` và `:|` dấu lặp lại (`::` cả hai cùng lúc). Khung kết thúc: `|1 … :|2 … ||`.

### Ký hiệu hợp âm, lời và dấu diễn tấu

- `"Am7"A` đặt ký hiệu hợp âm phía trên nốt; `"^rit."A` đặt văn bản phía trên, `"_dolce"A` phía dưới.
- Trước nốt: `.A` staccato, `!accent!A`, `!tenuto!A`, `!marcato!A`, `!fermata!A`, `!trill!A`, `!mordent!A`, `!upbow!A`, `!downbow!A`.
- Sắc thái: `!pp!`, `!p!`, `!mp!`, `!mf!`, `!f!`, `!ff!`, `!sfz!` và tương tự, bên dưới khuông nhạc.
- Dấu mạnh dần/nhẹ dần: `!<(!` nơi crescendo bắt đầu và `!<)!` nơi kết thúc; `!>(!` và `!>)!` cho diminuendo.
- `w:` bên dưới một dòng nhạc là lời của dòng đó, mỗi nốt một âm tiết: dấu gạch nối chia một từ cho nhiều nốt, `_` kéo dài một âm tiết sang nốt tiếp theo, `*` bỏ qua một nốt, và `|` nhảy sang ô nhịp kế tiếp.

### Nhiều khuông nhạc

Đặt tên cho mỗi bè bằng `V:`, rồi bắt đầu mỗi dòng của bè đó bằng `[V:name]`:

```
K:G
V:RH clef=treble
V:LH clef=bass
[V:RH] d2 GA Bc | d2 G2 G2 |
[V:LH] [G,,B,,D,]4 A,,2 | B,,6 |
```

Một bè khóa Sol nằm trên một bè khóa Fa được nối bằng dấu ngoặc nhọn thành khuông nhạc kép, với vạch nhịp chạy qua cả hai. Các nhóm khác, chẳng hạn bốn bè của dàn hợp xướng, được nối bằng dấu ngoặc vuông. `name="Soprano"` đặt nhãn cho một khuông nhạc.

Một dòng `K:` hoặc `M:` nằm giữa các dòng nhạc sẽ đổi giọng hoặc số chỉ nhịp từ đó trở đi, và `K: bass` đổi khóa nhạc.

Nốt hoa mỹ (`{g}`) và chồng bè (`&`) hiện chưa được vẽ.

## Giao diện

- **Màu sắc**: cho trang chiếu nền tối hoặc nền sáng. Bản nhạc mới sẽ khớp với trang chiếu chứa nó.
- **Tên nốt**: chữ cái (C D E, kèm thăng và giáng) hoặc xướng âm (đô rê mi) bên dưới mỗi nốt, để dạy đọc nhạc.

## Hiện dần từng bước

Trong mục **Bước** của trình soạn thảo, chọn **Theo ô nhịp** hoặc **Theo dòng**. Mỗi lần nhấp sẽ hiện ô nhịp (hoặc dòng) tiếp theo trên tất cả các khuông nhạc cùng lúc. **Làm mờ các bước trước** làm tối đi phần đã hiển thị.

Nhấp **Xem trước hiệu ứng** để duyệt qua từng bước giống như khi trình chiếu (→ và ←). **Bước đầu tiên tại bước trang chiếu**, ở bảng bên phải, sắp xếp các bước này cùng các hiệu ứng khác của trang chiếu.

Khung vẽ luôn hiển thị toàn bộ bản nhạc. Trong PDF, mỗi bước có một trang riêng.

## Phát bản nhạc

**Phát** trong trình soạn thảo chơi bản nhạc theo nhịp độ `Q:` (100 nốt đen mỗi phút nếu không có), làm sáng từng nốt khi nốt đó vang lên. Dấu lặp lại cùng khung kết thúc thứ nhất và thứ hai được chơi đúng như đã viết, và các nốt có dấu nối được ngân giữ.

Khi trình chiếu, một nút phát hình tròn nằm ở góc trên bên phải của bản nhạc. Nhấp vào để phát, nhấp lần nữa để dừng. Chuyển sang trang chiếu khác cũng sẽ dừng phát. Bỏ chọn **Nút phát khi trình chiếu** ở bảng bên phải để ẩn nút này. Các phím vẫn chỉ dùng để chuyển trang chiếu.

## Xuất bản nhạc

- **Sao chép ABC**, ở bảng bên phải hoặc trong trình soạn thảo, sao chép mã nguồn để dùng với MuseScore (qua tính năng nhập ABC), EasyABC hoặc abcjs.
- **SVG**, trong trình soạn thảo, sao chép hình vẽ dưới dạng văn bản của tệp SVG.
- Xuất **PowerPoint (.pptx)** đặt bản nhạc lên trang chiếu của nó dưới dạng hình ảnh.
