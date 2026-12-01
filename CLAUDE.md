# CLAUDE.md

Hướng dẫn cho Claude Code khi làm việc với repo này.

## Tổng quan

Bài tập học HTML/CSS/JavaScript thuần: ứng dụng **Quản lý nhân viên** (CRUD) chạy hoàn toàn phía trình duyệt. Không có framework, không có build step, không có package manager, không có test. Dữ liệu được đọc/ghi **trực tiếp vào file `datas/data.csv`** bằng File System Access API.

Giao diện, thông báo `alert` và comment trong code đều bằng tiếng Việt — giữ nguyên ngôn ngữ này khi sửa/thêm code.

## Chạy ứng dụng

- Mở `index.html` bằng **Chrome hoặc Edge** (mở trực tiếp hoặc qua Live Server). Firefox/Safari không có File System Access API.
- Lần đầu: bấm **"Kết nối file CSV"**, chọn `datas/data.csv`, bấm cho phép chỉnh sửa. File handle được lưu trong IndexedDB (`QuanLyNhanVien` / `fileHandles` / key `dataCsv`) nên các lần sau chỉ cần bấm nút để cấp lại quyền (hoặc tự động nếu quyền còn hiệu lực).
- Bấm lại nút khi đã kết nối → chọn file CSV khác.
- Nếu file đang mở trong Excel, ghi sẽ lỗi (`NoModificationAllowedError`) — đóng Excel trước.

## Cấu trúc

| File | Vai trò |
|---|---|
| [index.html](index.html) | Trang danh sách: nút kết nối CSV, ô tìm kiếm theo mã NV, form sửa (2 cột), bảng nhân viên |
| [add.html](add.html) | Trang thêm mới nhân viên (form `#addEmployeeForm`) |
| [js/main.js](js/main.js) | Phần 1: object `CsvStore` + `getEmployees()`/`saveEmployees()` (đọc/ghi CSV, dùng chung). Phần 2: logic trang danh sách (render bảng, chọn dòng, tìm kiếm, sửa, xoá) — chỉ gắn sự kiện qua `initListPage()` khi trang có `#employeeTableBody` |
| [js/add.js](js/add.js) | Logic trang thêm mới: validate và lưu. Dùng `getEmployees()`/`saveEmployees()` từ `main.js` |
| [js/demo.baihoc.js](js/demo.baihoc.js) | File nháp bài học (thử xử lý chuỗi/email), chỉ `console.log`. Vẫn được nạp trong `index.html` |
| [css/style.css](css/style.css) | Style dùng chung cho cả 2 trang |
| [datas/data.csv](datas/data.csv) | Nơi lưu dữ liệu |
| `images/` | Thư mục trống |

Các script là script thường (không dùng ES module) để chạy được khi mở bằng `file://`. Thứ tự nạp: `index.html` → `main.js`, `demo.baihoc.js`; `add.html` → `main.js`, `add.js` (`main.js` phải nạp trước `add.js`). Code chỉ dành cho `index.html` không được chạy ở top-level của `main.js` — đặt vào `initListPage()`.

## Lưu trữ dữ liệu (`CsvStore` trong `main.js`)

API: `isSupported()`, `hasPermission()`, `getFileName()`, `connect(pickNewFile)`, `readEmployees()`, `writeEmployees(list)`, `handleError(err)`.

- Nhân viên trong JS: `{ id, name, phone, account, email, year }` (đều là string).
- Cột CSV tương ứng: `empId, empName, empPhone, empAccount, empEmail, empYear` (mảng `COLUMNS`). Đọc theo tên cột; thiếu tên cột thì lấy theo thứ tự.
- Ghi: phân tách bằng **Tab**, xuống dòng CRLF, UTF-8 có BOM (để Excel hiển thị đúng tiếng Việt). Ô chứa Tab/ngoặc kép/xuống dòng được bọc `"..."`.
- Đọc: tự nhận dấu phân tách (Tab, `;`, `,`); nếu file không phải UTF-8 hợp lệ thì decode bằng `windows-1258` (file lưu từ Excel kiểu ANSI).
- Mỗi thao tác đọc lại toàn bộ file và ghi đè toàn bộ file — không có cache.
- `connect()` / `requestPermission` / `showOpenFilePicker` **bắt buộc chạy trong sự kiện click** của người dùng. `readEmployees`/`writeEmployees` tự gọi `connect()` khi chưa có quyền, nên chỉ được gọi từ handler click/submit; khi load trang, `main.js` chỉ đọc file nếu `hasPermission()` đã là true.
- Mọi lời gọi đọc/ghi đều bất đồng bộ — handler dùng `async/await` và bọc `try/catch` → `CsvStore.handleError(err)` (bỏ qua `AbortError` khi người dùng đóng hộp thoại).
- Không có dữ liệu mẫu mặc định: file CSV là nguồn dữ liệu duy nhất.

## Luồng nghiệp vụ (theo đề bài, được đánh số trong comment)

**index.html / main.js**
1. Load trang → nếu đã có quyền thì `loadData()` đọc CSV và render; nếu chưa thì hiện "Chưa kết nối file CSV".
2. Tìm kiếm: lọc theo `id` chứa từ khoá (không phân biệt hoa thường). Ô trống → alert "Bạn cần nhập mã nhân viên" và hiển thị lại toàn bộ.
3. "Thêm mới nhân viên" → chuyển sang `add.html`.
4. Xoá (icon thùng rác): **chỉ xoá được khi dòng đó đang được chọn** (`selectedEmployeeId === emp.id`), ngược lại alert "Bạn vui lòng chọn nhân viên cần xoá". Đây là yêu cầu đề bài, không phải bug.
5. Click một dòng → đổ dữ liệu lên form, highlight dòng (`.selected-row`) bằng cách render lại bảng.
6. "Sửa thông tin": `empId` bị `disabled` nên không sửa được mã; validate rồi ghi đè phần tử theo `id`.

**add.html / add.js**
1. "Lưu thông tin": validate → đọc CSV → kiểm tra trùng mã → push → ghi CSV → alert thành công → `form.reset()` (ở lại trang).
2. "Huỷ" → quay về `index.html`.

## Quy tắc validate

- Bắt buộc nhập đủ tất cả trường.
- SĐT: độ dài ≥ 10 và là số. Lưu ý hai file kiểm tra khác nhau: `add.js` dùng `/^\d+$/`, `main.js` dùng `isNaN(phone)` (lỏng hơn, chấp nhận ví dụ `1e10`).
- Email: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`.
- Mã NV không trùng (chỉ kiểm tra khi thêm mới).
- Năm sinh không được validate.

Khi thay đổi quy tắc validate, cập nhật đồng bộ ở cả `main.js` và `add.js`.

## Ghi chú khi sửa code

- `renderTable(employees, emptyMessage)` dựng HTML bằng template string + `innerHTML` (không escape) và gắn event listener cho từng `<tr>`/nút xoá mỗi lần render.
- Badge năm sinh: `year >= 1996` → `.badge-orange`, ngược lại `.badge-green`.
- Sau khi xoá/sửa thành công: reset `selectedEmployeeId = null`, `clearForm()`, render lại.
- Các mũi tên `⬍` trên header bảng chỉ là ký tự trang trí, chưa có chức năng sắp xếp.
- `README.md` được lưu ở encoding UTF-16.
