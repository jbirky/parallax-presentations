---
source: 379ea84bf506
---

# Tập dữ liệu trực tiếp

Tập dữ liệu trực tiếp lấy dữ liệu từ một địa chỉ web hoặc một truy vấn TAP thay vì từ tệp bạn tải lên. Parallax tải dữ liệu khi bạn tạo tập dữ liệu và tải lại theo lịch bạn chọn, nhờ đó bản trình chiếu dùng tập dữ liệu này luôn có dữ liệu mới nhất. Mỗi lần dữ liệu thay đổi, Parallax lưu phiên bản mới; năm phiên bản gần nhất và mọi phiên bản đang được một bản trình chiếu giữ lại đều được lưu.

Tập dữ liệu đến với trang chiếu qua các dòng dữ liệu của đồ thị (xem [Đồ thị](./graphs.md#plotting-data)), qua các phần tử HTML, p5 và plugin bằng `parallax.datasets` (xem [bên dưới](#datasets-in-html-p5-and-plugin-elements)), và qua mã riêng của plugin bằng `ctx.datasets.query("name")`. Bạn mở chúng từ nút **Dữ liệu** ở đầu trình soạn thảo.

## Tạo tập dữ liệu

Trong cửa sổ Tập dữ liệu, chọn **Thêm**, rồi chọn **Từ URL** hoặc **Từ truy vấn TAP**.

| Nguồn | Cần cung cấp |
| --- | --- |
| **URL** | Địa chỉ của một tệp CSV, TSV hoặc JSON. Google Sheet dùng được qua liên kết CSV đã xuất bản. Với JSON có các hàng nằm bên trong, hãy chỉ rõ vị trí: `data.items`. |
| **Truy vấn TAP** | Một dịch vụ TAP và một truy vấn ADQL. NASA Exoplanet Archive, Gaia, IRSA, SIMBAD và VizieR đã được điền sẵn; mọi dịch vụ TAP khác cũng dùng được. |

Chọn **Kiểm tra** để tải dữ liệu một lần và xem các cột cùng những hàng đầu tiên. Khi nguồn từ chối, bạn sẽ thấy lý do bằng chính lời của nguồn, chẳng hạn thông báo của dịch vụ TAP: `ORA-00904: 'NOSUCHCOL': invalid identifier`.

Sau đó, đặt tên và chọn tần suất làm mới: hằng giờ, hằng ngày, hằng tuần, hoặc chỉ khi bạn nhấn **Làm mới**. **Cột khóa**, chẳng hạn tên hành tinh, là tùy chọn: khi có cột khóa, dữ liệu trả về theo thứ tự khác sẽ không bị tính là thay đổi.

Nguồn cần khóa nhận một tiêu đề, viết dạng `Name: value` (ví dụ `X-API-Key: abc123`). Tiêu đề này được lưu ở dạng mã hóa và không bao giờ hiển thị lại.

### Ví dụ: mọi ngoại hành tinh có khối lượng

Từ truy vấn TAP, với NASA Exoplanet Archive:

```sql
select pl_name, pl_orbper, pl_bmasse, pl_bmassprov, discoverymethod, disc_year
from pscomppars
where pl_orbper is not null and pl_bmasse is not null
```

Hãy dùng `pscomppars`, bảng có một hàng cho mỗi hành tinh; `ps` có một hàng cho mỗi hành tinh trong mỗi bài báo. Đặt `pl_name` làm cột khóa.

### Ví dụ khác: các ngôi sao trong phạm vi 50 parsec

Từ truy vấn TAP, với Gaia:

```sql
select round(parallax, 3) as parallax, round(phot_g_mean_mag, 3) as phot_g_mean_mag, round(bp_rp, 3) as bp_rp
from gaiadr3.gaia_source
where parallax > 20 and parallax_over_error > 10 and ruwe < 1.4
  and phot_bp_mean_flux_over_error > 20 and phot_rp_mean_flux_over_error > 20
  and phot_bp_rp_excess_factor > 1.0 + 0.015 * bp_rp * bp_rp
  and phot_bp_rp_excess_factor < 1.3 + 0.06 * bp_rp * bp_rp
order by source_id
```

Thị sai trên 20 mili giây cung tương ứng với khoảng cách dưới 50 parsec; các điều kiện còn lại giữ những ngôi sao có thị sai và màu đáng tin cậy. Khoảng 28.000 ngôi sao được trả về trong vài giây. Khi không có cột khóa, `order by source_id` giữ kết quả không đổi theo cùng một thứ tự, nên lần làm mới không tìm thấy gì mới sẽ không bị tính là thay đổi.

Để vẽ biểu đồ HR, hãy thêm hai cột (xem [Bước](#steps-shaping-the-data)): `M_G = phot_g_mean_mag + 5 * log(parallax) - 10`, tức cấp sao tuyệt đối, rồi `luminosity = 10^(0.4 * (4.67 - M_G))`, tức độ sáng của ngôi sao trong dải G của Gaia so với Mặt Trời. Vẽ `bp_rp` theo trục ngang và `luminosity` theo trục dọc với thang logarit, để sao sáng hơn nằm cao hơn.

## Làm mới

Tập dữ liệu trực tiếp được làm mới theo lịch khi có bản trình chiếu dùng nó (tức tập dữ liệu được liên kết với bản trình chiếu). Các tập dữ liệu khác chờ đến khi bạn nhấn **Làm mới**, mỗi phút một lần.

Khi tải dữ liệu thất bại, tập dữ liệu giữ phiên bản đang có, hiển thị lỗi và thử lại sau 15 phút, rồi 30 phút, cứ thế tăng dần, nhưng không bao giờ muộn hơn lịch của nó. Sau 10 lần thất bại liên tiếp, tập dữ liệu sẽ dừng cho đến khi bạn nhấn **Làm mới**.

## Phiên bản và ghim

Thẻ **Phiên bản** liệt kê các phiên bản đã lưu và những lần tải gần đây. **Ghim cho bản trình chiếu này** giữ bản trình chiếu ở một phiên bản, dù các lần tải sau mang về gì, rất tiện cho một bài nói bạn đã tập dượt. **Bỏ ghim** để quay lại dùng phiên bản mới nhất. Việc ghim áp dụng riêng cho từng bản trình chiếu: các bản trình chiếu khác giữ thiết lập riêng.

## Bước: định hình dữ liệu

Thẻ **Bước** định hình mọi tập dữ liệu, dù trực tiếp hay tải lên, trước khi đến với trang chiếu. Các bước chạy theo thứ tự ở mỗi lần đọc, nên chúng áp dụng sau mỗi lần làm mới, và cả phiên bản đã ghim cũng được áp dụng. Bảng bên dưới cho thấy dữ liệu trang chiếu sẽ nhận, ngay khi bạn chỉnh sửa.

| Bước | Tác dụng |
| --- | --- |
| **Giữ hàng** | Giữ các hàng mà biểu thức đúng: `pl_bmasse > 10 and disc_year >= 2000` |
| **Thêm cột** | Tạo cột mới từ biểu thức: `mass_mj = pl_bmasse / 317.83` |
| **Giữ cột** | Chỉ giữ các cột bạn liệt kê, theo đúng thứ tự đó |
| **Đổi tên cột** | Đặt tên mới cho một cột |
| **Sắp xếp** | Sắp xếp các hàng theo một cột; giá trị thiếu nằm cuối |
| **Nhóm và đếm** | Mỗi nhóm một hàng, với `count`, `sum(…)`, `mean(…)`, `min(…)`, `max(…)` hoặc `median(…)`; thêm `as name` để đặt tên cho kết quả |
| **Chia khoảng histogram** | Đếm giá trị trong các khoảng đều hoặc theo thang logarit, kể cả khoảng trống |
| **Chia ô 2D** | Đếm các cặp giá trị trong một lưới ô, để vẽ biểu đồ mật độ cho tập dữ liệu lớn |
| **Nối tập dữ liệu khác** | Thêm cột từ một tập dữ liệu khác của bạn ở những chỗ một cột khớp nhau |
| **Các hàng đầu** | Chỉ giữ những hàng đầu tiên |

Biểu thức dùng các hàm và hằng số của công cụ Đồ thị: `sqrt`, `exp`, `ln` (tự nhiên), `log` (cơ số 10), `log2`, `sin`, `abs`, `round`, `min`, `max`, `mod`, `pi`, `e` và nhiều hơn nữa, cùng với `if(condition, a, b)`, `isnull(x)` và `coalesce(x, y)`. Văn bản đặt trong dấu ngoặc kép: `discoverymethod == "Transit"`.

Khác với trong đồ thị, mỗi tên là một tên cột trọn vẹn, nên hãy viết `*` giữa hai tên: `a * b`. Một số đứng ngay trước tên vẫn là phép nhân, như `2pi`. Đặt tên cột có dấu cách hoặc ký hiệu trong dấu backtick: `` `mass (kg)` * 1000 ``. Giá trị thiếu vẫn là thiếu: `pl_bmasse * 2` để trống ở những chỗ `pl_bmasse` trống.

Nếu một lần làm mới làm mất cột mà một bước đang dùng, việc đọc tập dữ liệu sẽ cho biết bước nào và vì sao, đồng thời phiên bản tốt gần nhất vẫn được giữ nguyên.

## Dữ liệu trong bản trình chiếu đang trình bày

Bản trình chiếu đang trình bày mang theo dữ liệu mà các trang chiếu đọc: liên kết chia sẻ, phiên trực tiếp, Trình chiếu, tệp HTML đã xuất, và bản trình chiếu xuất bản lên GitHub hoặc Zenodo. Nó hoạt động ngoại tuyến và không bao giờ phải chờ nguồn.

| Ở đâu | Dữ liệu nào |
| --- | --- |
| Liên kết chia sẻ và phiên trực tiếp | Phiên bản mà bản trình chiếu ghim, hoặc phiên bản mới nhất, tại thời điểm có người mở trang |
| Tệp HTML đã xuất, GitHub và Zenodo | Dữ liệu tại thời điểm bạn xuất hoặc xuất bản |
| PDF | Đồ thị vẽ bằng dữ liệu mà trình soạn thảo đang có |

Đồ thị chỉ mang theo các cột mà nó vẽ, tối đa 200.000 hàng của một tập dữ liệu. Mọi người mở liên kết chia sẻ đều tải xuống dữ liệu trong đó, vì vậy hãy rút gọn tập dữ liệu lớn bằng **Bước** (giữ các cột và hàng trang chiếu cần, hoặc chia khoảng) trước khi chia sẻ.

## Tập dữ liệu trong phần tử HTML, p5 và plugin

Phần tử nhúng HTML, bản phác thảo p5 và plugin đọc tập dữ liệu của bản trình chiếu bằng `parallax.datasets`. Mọi lệnh gọi đều trả về một promise:

```js
parallax.datasets.query("exoplanets", { columns: ["pl_orbper", "pl_bmasse"], limit: 1000 })
  .then(({ columns, totalRows }) => {
    // columns.pl_orbper and columns.pl_bmasse are arrays, one value per row
  })
```

| Lệnh gọi | Kết quả |
| --- | --- |
| `list()` | Các tập dữ liệu của bản trình chiếu: `name`, `columns`, `rowCount` của từng tập, và `asOf`, thời điểm dữ liệu được tải hoặc tải lên gần nhất |
| `schema(name)` | Các cột của một tập dữ liệu |
| `query(name, { columns, limit, offset })` | `{ columns, totalRows }`: các cột được yêu cầu (mặc định là tất cả), bắt đầu từ hàng `offset` |
| `load(name)` | Hoàn tất khi tập dữ liệu đã sẵn sàng để đọc |

Tập dữ liệu được gọi bằng tên mà bản trình chiếu dùng để liên kết nó. Hãy viết tên đó trong dấu ngoặc kép trong mã của phần tử, như ở trên, hoặc trong phần cài đặt của plugin: bản trình chiếu đang trình bày chỉ mang theo những tập dữ liệu được các phần tử gọi tên theo cách đó, trọn vẹn, tối đa 200.000 hàng mỗi tập và tổng cộng 2 triệu giá trị. Các lệnh gọi trả kết quả giống nhau trong trình soạn thảo và trong bản trình chiếu đang trình bày, nên những gì chạy được trên khung vẽ cũng chạy được trong bài nói. Tập dữ liệu chưa được liên kết, hoặc không được gọi tên trong dấu ngoặc kép, sẽ bị từ chối kèm thông báo nêu rõ điều đó.

## Gói dịch vụ

| Gói | Tập dữ liệu trực tiếp | Làm mới nhanh nhất |
| --- | --- | --- |
| Free | 1 | Hằng ngày |
| Pro | 25 | Hằng giờ |

Mọi phiên bản được lưu đều tính vào dung lượng lưu trữ của bạn. Mỗi lần tải có thể lên đến 100 MB.

## Tự lưu trữ

Tập dữ liệu trực tiếp được bật trong Parallax tự lưu trữ và ứng dụng máy tính, khi đó dữ liệu được tải từ chính máy tính của bạn và chỉ khi Parallax đang chạy; Parallax sẽ bắt kịp khi khởi động. Các cài đặt sau thay đổi những gì máy chủ được phép tải:

| Cài đặt | Tác dụng |
| --- | --- |
| `PARALLAX_LIVE_DATASETS=off` | Tắt tập dữ liệu trực tiếp |
| `PARALLAX_FETCH_ALLOW_PRIVATE=1` | Cho phép máy chủ tải từ mạng riêng của bạn (địa chỉ riêng, mọi cổng) |
| `PARALLAX_FETCH_HOSTS=example.org,caltech.edu` | Chỉ tải từ các máy chủ này và tên miền con của chúng |

Khi không có `PARALLAX_FETCH_ALLOW_PRIVATE`, máy chủ từ chối các địa chỉ bên trong mạng của chính nó, kể cả sau khi chuyển hướng, và chỉ chấp nhận http và https trên cổng 80 và 443.
