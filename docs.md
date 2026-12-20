# LuckyStudent — Project Documentation

## Chạy bản hiện tại

- **Mở nhanh** bằng cách nhấp đúp vào `LuckyStudent.html` với Chrome hoặc Edge. Bản này đã gói mã và hình minh họa vào một tệp, có thể mở không cần mạng.
- **Phát triển** với Node.js 22.13+ hoặc 24. Chạy `npm install` rồi `npm run dev`. Dùng `npm run build` để tạo thư mục `dist` và `npm run standalone` để tạo lại tệp HTML sau khi sửa mã.
- **Kiểm thử** bằng `npm test` và `npm run test:browser` (cần cài Google Chrome). Các ca trình duyệt dùng hồ sơ tạm và dữ liệu giả.
- **Chuyển máy hoặc chuyển từ bản HTML sang website** bằng Cài đặt → Sao lưu trên bản cũ và Khôi phục trên bản mới. Cách lưu với URL tệp cục bộ tùy thuộc trình duyệt, nên sao lưu trước khi đổi tên hoặc di chuyển tệp.
- **Giới hạn bản đầu** gồm tệp Excel tối đa 5 MB, 5.000 hàng và 256 cột mỗi sheet. Tệp .xls hỗ trợ các bảng BIFF8 thông dụng, có thể từ chối tệp dùng bản ghi chuỗi phức tạp. Khi gặp lỗi, lưu lại thành .xlsx hoặc dán họ tên. Chưa triển khai lên Vercel.

## 1. Tổng quan

**LuckyStudent** là website hỗ trợ giáo viên gọi tên học sinh ngẫu nhiên thông qua các mini game tương tác, giúp tiết học trở nên sinh động hơn.

Giáo viên chỉ cần tạo lớp học và nhập danh sách học sinh một lần. Những lần tiếp theo, giáo viên mở website, chọn lớp đã lưu và chọn trò chơi để bắt đầu.

### Mục tiêu

- Giao diện tiếng Việt, dễ sử dụng, phù hợp với giáo viên.
- Nhiều trò chơi có hình ảnh, animation và âm thanh riêng.
- Hỗ trợ nhập tên thủ công, dán danh sách và tải file Excel.
- Tự động nhận diện họ tên trong Excel, không phụ thuộc vào một mẫu file cố định.
- Lưu nhiều lớp học ngay trên trình duyệt, không cần đăng nhập.
- Chạy hoàn toàn ở frontend, triển khai dưới dạng website tĩnh trên Vercel.

## 2. Phạm vi và công nghệ

| Thành phần | Công nghệ đề xuất |
|---|---|
| Frontend | React + TypeScript + Vite |
| Styling | CSS thuần |
| Animation | CSS, SVG và requestAnimationFrame |
| Đọc Excel | bộ đọc TypeScript (JSZip, DOMParser và BIFF8) |
| Nhận diện tên | Custom TypeScript, heuristic |
| Database phía trình duyệt | IndexedDB |
| Cài đặt đơn giản | LocalStorage |
| Âm thanh | HTML Audio hoặc Web Audio API |
| Testing | Node Test Runner và Playwright |
| Source control | GitHub |
| Hosting | Vercel |

Không sử dụng backend, database server, API AI, OCR, hệ thống tài khoản hoặc dịch vụ đồng bộ dữ liệu trong phiên bản đầu tiên. Không yêu cầu API key.

## 3. Giao diện và luồng sử dụng

### 3.1. Trang chủ

- Nút giao diện ở góc phải thanh trên cùng dùng chung cho trang chủ và cả 9 trò chơi. Chọn **Sáng**, **Tối** hoặc **Theo hệ thống** (mặc định). Ứng dụng ghi nhớ lựa chọn trên trình duyệt và tự cập nhật khi thiết bị đổi chế độ nếu đang chọn Theo hệ thống.

- Tên và logo LuckyStudent.
- Hiển thị lớp đang được chọn và số học sinh có thể tham gia.
- Danh sách mini game dạng card, có hình minh họa và tên tiếng Việt.
- Nút quản lý lớp học, lịch sử và cài đặt.
- Nếu chưa có lớp, hướng dẫn giáo viên tạo lớp trước khi bắt đầu.

### 3.2. Trang quản lý lớp học

Hiển thị danh sách các lớp đã lưu, ví dụ:

| Tên lớp | Số học sinh (minh họa) |
|---|---:|
| Chuyên Sử 21-24 | 35 |
| Chuyên Sử 24-27 | 32 |
| 12A1 | 42 |

Chức năng: tạo lớp, đổi tên lớp, chọn lớp, xem và chỉnh sửa danh sách, thêm/xóa học sinh, xóa lớp (có xác nhận), xuất/khôi phục bản sao lưu.

### 3.3. Trang trò chơi

- Hiển thị tên trò chơi và lớp hiện tại.
- Cho phép bắt đầu, chơi lại, đặt lại lượt gọi và quay về trang chủ.
- Chọn chế độ có lặp hoặc không lặp tên.
- Hiển thị kết quả rõ ràng, có hiệu ứng chiến thắng.
- Có nút bật/tắt âm thanh và trình chiếu toàn màn hình.
- Không cho đổi lớp hoặc bắt đầu thêm lượt trong lúc trò chơi đang chạy, trừ khi hủy lượt hiện tại.

### 3.4. Luồng sử dụng chính

```text
Mở LuckyStudent
    → Chọn lớp đã lưu hoặc tạo lớp mới
    → Nhập danh sách nếu cần
    → Chọn mini game
    → Nếu có học sinh trùng họ tên chưa có biệt danh hợp lệ, yêu cầu nhập
    → Kiểm tra sĩ số, đánh dấu vắng nếu cần
    → Bắt đầu chơi
    → Công bố học sinh được chọn
    → Lưu lịch sử và tiếp tục chơi
```

### 3.5. Phân biệt học sinh trùng họ tên

- Ngay khi giáo viên bấm vào game, kiểm tra toàn bộ danh sách lớp, kể cả học sinh vắng. So sánh sau khi chuẩn hóa Unicode NFC, bỏ khoảng trắng thừa và chuyển về chữ thường. Giữ dấu tiếng Việt để phân biệt An và Ân.
- Nếu còn nhóm trùng chưa hợp lệ, mở hộp thoại **Có học sinh trùng họ tên** trước khi cho chơi. Chỉ hiện các nhóm trùng. Mỗi học sinh có một ô biệt danh kèm vị trí trong danh sách lớp để giáo viên nhận biết từng bạn. Vị trí này do ứng dụng hiển thị, không yêu cầu cột STT.
- Ví dụ, hai bạn Nguyễn Minh Anh ở dòng 5 và 18 được nhập biệt danh “Bắp” và “Mít”. Khi chơi, hiển thị **Nguyễn Minh Anh (Bắp)** và **Nguyễn Minh Anh (Mít)**.
- Mỗi thành viên trong nhóm, kể cả nhóm từ ba bạn trở lên, phải có biệt danh không rỗng và khác nhau trong nhóm theo cùng quy tắc chuẩn hóa. Báo lỗi cạnh ô nhập. Chỉ bật **Lưu và tiếp tục** khi tất cả hợp lệ. Đóng hộp thoại sẽ quay lại trang chủ.
- Lưu biệt danh theo ID để dùng lại ở mọi game, khi điểm danh, công bố và ghi lịch sử. Cho sửa trong quản lý lớp chỉ với nhóm trùng. Học sinh có họ tên duy nhất không có ô nhập và không được lưu biệt danh.
- Sau khi thêm, sửa, xóa hoặc nhập lại danh sách, kiểm tra lại các nhóm. Xóa biệt danh của bạn không còn trùng, giữ biệt danh hợp lệ theo ID và yêu cầu bổ sung phần thiếu trước khi chơi. Không sửa kết quả đã ghi trong lịch sử.

### 3.6. Điểm danh nhanh

Nút **Điểm danh vắng** nằm ngay cạnh tên lớp trên trang chủ và trên thanh công cụ của từng trò. STT được gán theo thứ tự nhập vào lớp, lưu cùng ID học sinh. Lớp cũ chưa có STT được đánh số theo danh sách ban đầu khi mở. Nếu bạn số 2 vắng hoặc đã được gọi trong vòng không lặp, các bạn số 1, 3, 4 vẫn giữ nguyên số. Xóa một học sinh không làm thay đổi STT của các bạn khác. Thay thế toàn bộ danh sách sẽ tạo bộ số mới. Lịch sử mới lưu cả STT và tên ở thời điểm công bố.

- Mỗi học sinh chỉ có một ô **Vắng**. Tích để loại khỏi lượt chọn, bỏ tích để đưa về trạng thái có mặt. Mặc định không tích ai. Nếu lớp đủ, giáo viên chơi ngay.
- Lưu theo lớp trong ngày, tự bỏ mọi dấu tích khi sang ngày mới. Khóa thay đổi trong lúc chơi và công bố. Điểm danh không làm thay đổi lịch sử hay vòng không lặp.

## 4. Nhập danh sách học sinh

Chỉ cần thu thập **họ và tên học sinh**. Không yêu cầu STT, mã học sinh, ngày sinh, giới tính, điểm số hoặc các thông tin cá nhân khác.

### 4.1. Nhập thủ công

Giáo viên nhập từng tên, có thể thêm, sửa, xóa trước khi lưu.

### 4.2. Dán danh sách

Cho phép dán danh sách từ Excel, Word hoặc văn bản, mỗi tên trên một dòng.

```text
Nguyễn Văn An
Trần Minh Anh
Lê Hoàng Nam
Phạm Ngọc Linh
```

Loại bỏ dòng trống và khoảng trắng thừa, giữ nguyên dấu tiếng Việt. Nếu dữ liệu dán có nhiều cột phân cách bằng tab, có thể đưa vào luồng chọn cột như Excel.

### 4.3. Import Excel

- Chỉ hỗ trợ `.xlsx` và `.xls` trong v1.
- Không hỗ trợ upload PDF, Word, CSV hoặc ảnh trong v1.
- Đọc file trực tiếp trong trình duyệt bằng bộ đọc TypeScript (JSZip, DOMParser và BIFF8), không upload lên server.
- Nếu có nhiều sheet, cho phép chọn sheet phù hợp.
- Không lưu file Excel gốc. Chỉ lưu danh sách tên đã được giáo viên xác nhận.

## 5. Excel NameDetector

Tự viết bộ nhận diện tên bằng TypeScript. Bộ đọc TypeScript (JSZip, DOMParser và BIFF8) chỉ có nhiệm vụ đọc file và chuyển dữ liệu thành ma trận hàng/cột.

### 5.1. Quy trình

```text
Chọn file Excel → Parse workbook → Chọn sheet
    → Detect header và vùng dữ liệu
    → Chấm điểm các cột ứng viên
    → Trích xuất hoặc ghép họ tên
    → Preview & Edit
    → Giáo viên xác nhận → Lưu vào IndexedDB
```

### 5.2. Nhận diện theo header

Chuẩn hóa tiêu đề để so sánh: chuyển chữ thường, bỏ dấu tiếng Việt (bao gồm đ/Đ), chuẩn hóa khoảng trắng. Chỉ bỏ dấu trên chuỗi dùng để so sánh, không bỏ dấu tên học sinh khi hiển thị hoặc lưu.

Các header cần hỗ trợ: `Họ và tên`, `Họ tên`, `Họ tên học sinh`, `Tên học sinh`, `Full name`, `Student name`, `Name`, `Họ`, `Họ và tên đệm`, `Tên đệm`, `Tên`.

Ưu tiên header họ tên đầy đủ. Nếu có các cột họ, tên đệm và tên riêng thì đề xuất ghép theo đúng thứ tự. Kiểm tra nội dung cột sau header để tránh nhận nhầm tiêu đề hoặc thông tin giáo viên.

Không giả định header nằm ở hàng đầu tiên hoặc họ tên nằm ở một cột cố định.

### 5.3. Nhận diện theo nội dung

Nếu header không rõ ràng, chấm điểm từng cột dựa trên nhiều hàng có dữ liệu:

- Chuỗi chủ yếu là chữ cái Unicode và khoảng trắng.
- Nhiều dòng liên tiếp có cấu trúc giống tên người.
- Tên thường có nhiều từ, có thể chứa dấu gạch nối hoặc dấu nháy.
- Họ phổ biến Việt Nam chỉ là tín hiệu cộng điểm, không phải điều kiện bắt buộc.
- Giảm điểm cho cột chứa số, ngày tháng, email, số điện thoại, giới tính, mã học sinh hoặc dữ liệu hành chính.
- Xem xét mật độ dữ liệu, vị trí header và độ chênh lệch điểm giữa các cột.

Điểm và ngưỡng là heuristic có thể điều chỉnh sau khi test. Không hiển thị điểm dưới dạng tỷ lệ chính xác đã được kiểm chứng.

### 5.4. Trường hợp cần hỗ trợ

| Trường hợp | Cách xử lý |
|---|---|
| Cột họ tên ở vị trí bất kỳ | Detect header hoặc score cột |
| Họ và tên nằm ở nhiều cột | Ghép các cột theo thứ tự |
| Nhiều dòng tiêu đề trường/lớp | Xác định vùng dữ liệu bắt đầu |
| Không có header | Chấm điểm nội dung cột |
| Nhiều sheet | Cho giáo viên chọn sheet |
| Dòng trống, ô gộp, chữ ký cuối file | Nhận diện vùng hợp lý, cho chỉnh phạm vi |
| Cột tên học sinh và tên giáo viên/phụ huynh | Ưu tiên header phù hợp, yêu cầu xác nhận |
| Hai học sinh trùng họ tên | Giữ cả hai, sinh ID riêng |
| Tên nước ngoài hoặc tên ít gặp | Không loại bỏ chỉ vì không khớp họ phổ biến |
| File lỗi hoặc không nhận diện được | Thông báo rõ và cho chọn cột thủ công nếu đã parse được |

### 5.5. Màn hình xác nhận

Sau khi detect, hiển thị danh sách tên, tổng số học sinh và cột được đề xuất. Giáo viên có thể chọn lại sheet, cột hoặc nhiều cột cần ghép, điều chỉnh hàng bắt đầu/kết thúc, sửa/thêm/xóa từng tên. Không tự động lưu ngay sau khi đọc file.

Khi nhập vào lớp đã tồn tại, cho chọn **thêm vào danh sách** hoặc **thay thế danh sách**. Xác nhận trước khi thay thế; đồng bộ hoặc đặt lại trạng thái lượt gọi cho các ID bị thay đổi.

## 6. Mini game

### 6.1. Danh sách 20 trò chơi

Ưu tiên hoàn thiện 9 trò v1, sau đó mở rộng thêm 11 trò. Các trò dùng chung cơ chế gọi tên, nhưng có bối cảnh và hiệu ứng riêng.

| # | Trò chơi | Cách hoạt động | Giai đoạn |
|---:|---|---|---|
| 1 | Vòng quay may mắn | Vòng quay dừng tại tên được chọn | V1 |
| 2 | Hộp quà bí ẩn | Chọn và mở hộp để hiện tên | V1 |
| 3 | Đua vịt | Vịt đại diện học sinh đua về đích | V1 |
| 4 | Nổ bóng bay | Chọn bóng để làm nổ và hiện tên | V1 |
| 5 | Câu cá may mắn | Câu cá để khám phá tên | V1 |
| 6 | Đua ngựa | Ngựa đại diện học sinh đua về đích | V1 |
| 7 | Máy quay tên | Tên chạy liên tục rồi dừng ngẫu nhiên | V1 |
| 8 | Truy tìm kho báu | Mở rương để tìm tên | V1 |
| 9 | Xúc xắc | Tung xúc xắc có hiệu ứng và công bố tên | V1 |
| 10 | Bingo | Rút ô hoặc số đã ánh xạ với học sinh | Mở rộng |
| 11 | Lật thẻ bài | Lật thẻ úp để hiện tên | Mở rộng |
| 12 | Đua xe | Các xe đua về đích | Mở rộng |
| 13 | Đua rùa | Các chú rùa thi đua | Mở rộng |
| 14 | Đua tên lửa | Tên lửa bay tới đích | Mở rộng |
| 15 | Cánh cửa bí mật | Chọn cửa để khám phá tên | Mở rộng |
| 16 | Đập trứng | Đập trứng để hiện tên | Mở rộng |
| 17 | Bản đồ kho báu | Chọn vị trí trên bản đồ | Mở rộng |
| 18 | Gắp thú | Máy gắp thú chọn nhân vật | Mở rộng |
| 19 | Hái trái cây | Hái quả chứa tên bí mật | Mở rộng |
| 20 | Bắt sao rơi | Bắt ngôi sao để hiện tên | Mở rộng |

### 6.2. Tái sử dụng logic

- Race engine: đua vịt, đua ngựa, đua xe, đua rùa, đua tên lửa.
- Mystery/reveal engine: hộp quà, bóng bay, kho báu, lật thẻ, cánh cửa, đập trứng.
- Random draw engine: vòng quay, máy quay tên, xúc xắc, bingo.
- Interaction engine: câu cá, gắp thú, hái trái cây, bắt sao.

Dùng cấu hình và component chung khi phù hợp. Không yêu cầu tất cả game phải dùng một animation giống nhau.

Mỗi game cần có trạng thái `idle`, `playing`, `revealing`, `finished`. Xử lý hủy lượt, tránh double click và dọn timer/animation khi thoát game. Tối ưu bố cục cho lớp 35 học sinh và hỗ trợ đến 100 người trong cùng một danh sách. Không loại học sinh khỏi tập chọn để vừa màn hình.

### 6.3. Thời lượng hiệu ứng cố định

Thời lượng tự động theo trò chơi, tính từ khi bấm bắt đầu hoặc chọn vật thể đến lúc công bố tên. Không chạy tiếp khi tab bị ẩn. Giữ kết quả đến khi giáo viên bấm Chơi tiếp hoặc thoát.

| Trò chơi | Thời gian |
|---|---:|
| Vòng quay may mắn | 5,6 giây |
| Nổ bóng bay | 7,2 giây |
| Đua vịt, Đua ngựa, Hộp quà bí ẩn | 60 giây |
| Câu cá may mắn | 7–21,4 giây |
| Máy quay tên | 5,5 giây |
| Truy tìm kho báu | 60 giây |
| Xúc xắc | 10,2 giây |

Bốn trò 60 giây có nút Tua tới kết quả. Đáp án thử thách không thay đổi học sinh đã chọn theo hộp hoặc đảo ban đầu. Nếu thiết bị yêu cầu giảm chuyển động, dùng đếm ngược 3 giây hoặc hiển thị xúc xắc đứng yên trong 3 giây. Hiệu ứng bong bóng theo con trỏ cũng tắt trong chế độ này.

### 6.4. Bố cục cho 100 người

Một giáo viên điều khiển trên một thiết bị. Toàn bộ người đủ điều kiện đều có cơ hội như nhau, kể cả khi không xuất hiện đồng thời trên màn hình.

- **Vòng quay** dùng các ô bằng nhau, đánh số thay cho tên dài. Phóng to vùng dưới kim khi dừng và công bố đầy đủ tên.
- **Đua vịt** bơi từ trái sang phải trên mặt sông chung. **Đua ngựa** chạy một vòng sân vận động oval. Camera theo sát đoàn đua.
- **Hộp quà, bóng bay, kho báu và các trò chọn vật thể** hiển thị tối đa 35 vật thể trong lưới 7 cột × 5 hàng. Trên 35 người thì chia trang, tối đa 20 vật thể mỗi trang. Xáo trộn toàn bộ ID một lần mỗi lượt trước khi chia trang. Chuyển trang giữ nguyên ánh xạ.
- **Máy quay tên và các trò tự chạy khác** chỉ hiển thị phần minh họa cần thiết, công bố kết quả từ bộ chọn chung.

## 7. Random Engine

Tách logic chọn học sinh khỏi animation. Tất cả mini game gọi chung Random Engine.

- Chọn đồng đều theo ID học sinh trong tập hợp hợp lệ, không theo tên hiển thị.
- Tạo tập có mặt bằng cách loại ID vắng hôm nay trước khi chọn hoặc gán vật thể. Nếu lớp trống, hướng dẫn thêm học sinh. Nếu cả lớp vắng, khóa bắt đầu và hiện **Không có học sinh có mặt** kèm nút **Điểm danh**.
- Có lặp: mỗi lượt lấy từ toàn bộ học sinh đủ điều kiện.
- Không lặp: chỉ lấy từ những học sinh chưa được gọi trong vòng hiện tại.
- Với game tự chạy, chọn kết quả trước rồi điều khiển animation để kết thúc đúng kết quả.
- Với game chọn hộp/thẻ/vị trí, xáo trộn ánh xạ ID vào vật thể trước khi giáo viên chọn. Không đổi ánh xạ sau khi người dùng đã chọn.
- Xúc xắc không được giới hạn tập chọn ở 6 học sinh; hiệu ứng phải tương thích với cách ánh xạ kết quả cho lớp có kích thước bất kỳ.
- Chỉ ghi nhận lịch sử và loại khỏi vòng không lặp khi công bố kết quả thành công; hủy game trước công bố thì không tính lượt.
- Khi đã gọi hết những bạn có mặt trong chế độ không lặp, thông báo hết lượt và cho giáo viên đặt lại vòng hoặc cập nhật điểm danh.
- Nếu chọn nhiều học sinh, mỗi ID chỉ xuất hiện một lần trong cùng lượt.
- Dùng thuật toán lấy chỉ số ngẫu nhiên đồng đều và Fisher–Yates khi cần shuffle; có thể dùng Web Crypto API với rejection sampling để tránh modulo bias. Không dùng `sort(() => Math.random() - 0.5)`.

## 8. Lưu trữ dữ liệu không cần backend

IndexedDB là database nằm trong trình duyệt của giáo viên. Bản hiện tại dùng API IndexedDB trực tiếp.

### 8.1. Data model đề xuất

```ts
interface Student {
  id: string; // UUID do hệ thống tự sinh
  name: string;
  nickname?: string; // Chỉ dành cho học sinh trùng họ tên trong lớp
}

interface Classroom {
  id: string;
  name: string;
  students: Student[];
  createdAt: string;
  updatedAt: string;
}

interface DrawSession {
  classId: string;
  attendanceDate?: string; // YYYY-MM-DD theo ngày địa phương
  absentStudentIds?: string[]; // Thiếu hoặc khác ngày thì coi như rỗng
  calledStudentIds: string[];
  updatedAt: string;
}

interface DrawHistory {
  id: string;
  classId: string;
  gameId: string;
  studentIds: string[];
  studentNames: string[]; // Tên hiển thị gồm cả biệt danh nếu có tại thời điểm gọi
  mode: 'repeat' | 'no-repeat';
  createdAt: string;
}

interface Settings {
  selectedClassId: string | null;
  mode: 'repeat' | 'no-repeat';
  soundEnabled: boolean;
  volume: number;
}
```

### 8.2. Storage

- IndexedDB lưu lớp, vòng gọi và lịch sử cùng một bản ghi trong `workspace` để cập nhật nguyên tử. Mô hình triển khai nằm trong `src/core.ts` và `src/storage.ts`.
- LocalStorage lưu lớp đã chọn gần nhất, âm lượng, chế độ gọi và cài đặt giao diện.
- Khi thay đổi danh sách hoặc khôi phục bản sao lưu, loại ID không còn thuộc lớp khỏi danh sách vắng và đã gọi. Khi đặt lại vòng chỉ xóa `calledStudentIds`.
- Sau khi reload hoặc mở lại website, khôi phục lớp học và danh sách đã gọi.
- Trạng thái không lặp dùng chung cho các game của cùng lớp, tách biệt giữa các lớp.
- Đặt lại vòng không lặp không bắt buộc xóa lịch sử.
- Khi xóa lớp, xóa các session và lịch sử liên quan sau khi xác nhận.
- Ghi lịch sử và cập nhật lượt đã gọi trong một transaction IndexedDB.
- Nếu thao tác lưu thất bại, thông báo cho giáo viên thay vì báo thành công giả.

Dữ liệu chỉ tồn tại trên cùng trình duyệt, profile và origin. Không tự đồng bộ sang máy khác. Khi đổi domain, xóa dữ liệu website hoặc dùng chế độ ẩn danh, dữ liệu có thể không còn.

### 8.3. Backup & Restore

Cho phép tải toàn bộ dữ liệu về `LuckyStudent_Backup.json` và khôi phục từ file này trên máy khác. Đây là định dạng sao lưu riêng của ứng dụng, không phải định dạng import danh sách học sinh.

Backup có `schemaVersion`, kiểm tra cấu trúc khi restore và không ghi đè dữ liệu hiện tại nếu chưa xác nhận. Cảnh báo rằng file backup chứa họ tên học sinh và cần được bảo quản phù hợp.

## 9. Cấu trúc thư mục đề xuất

```text
LuckyStudent/
├── docs.md
├── package.json
├── vite.config.ts
├── public/
│   └── assets/
│       ├── images/
│       └── sounds/
├── src/
│   ├── app/
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── ClassroomPage.tsx
│   │   ├── GamePage.tsx
│   │   └── SettingsPage.tsx
│   ├── components/
│   ├── features/
│   │   ├── classrooms/
│   │   ├── importer/
│   │   │   ├── excelParser.ts
│   │   │   ├── nameDetector.ts
│   │   │   ├── nameScorer.ts
│   │   │   ├── nameNormalizer.ts
│   │   │   └── ImportPreview.tsx
│   │   ├── games/
│   │   │   ├── registry.ts
│   │   │   ├── shared/
│   │   │   ├── wheel/
│   │   │   ├── duck-race/
│   │   │   └── ...
│   │   ├── history/
│   │   └── backup/
│   ├── core/
│   │   ├── randomEngine.ts
│   │   └── types.ts
│   ├── storage/
│   │   ├── db.ts
│   │   └── settings.ts
│   ├── hooks/
│   ├── utils/
│   └── main.tsx
└── tests/
```

Cấu trúc có thể điều chỉnh trong quá trình triển khai, nhưng cần tách riêng importer, storage, random engine và game UI.

## 10. UI/UX, hiệu năng và bảo mật

- Phong cách vui nhộn, hiện đại, màu sắc sáng, chữ tiếng Việt rõ ràng. Không quá rối mắt hoặc quá trẻ con để dùng được ở cả tiểu học và THPT.
- Ưu tiên desktop, laptop và máy chiếu 16:9; hỗ trợ responsive trên điện thoại.
- Nút chơi và tên học sinh được chọn phải đủ lớn để cả lớp nhìn thấy.
- Hỗ trợ thao tác bàn phím, focus rõ ràng và chế độ giảm chuyển động.
- Lazy load từng game; dùng SVG/WebP và âm thanh nén. Chỉ sử dụng tài nguyên tự tạo hoặc có giấy phép phù hợp.
- Không gửi tên, file Excel hay lịch sử gọi tên tới server, analytics hoặc dịch vụ bên thứ ba. Không ghi dữ liệu học sinh vào console production.
- Render tên dưới dạng text, không chèn HTML từ Excel. Không chạy macro hoặc công thức của file nhập.
- Giới hạn kích thước file và số ô xử lý hợp lý; xử lý lỗi khi file hỏng. Dùng Web Worker nếu parse file gây treo giao diện.
- Có thể bổ sung PWA sau khi v1 ổn định để sử dụng offline với các tài nguyên đã cache. Không cam kết offline nếu chưa triển khai service worker.

### 10.1. Thiết kế chung

Giao diện lấy cảm hứng từ bảng trò chơi trong lớp học. Dùng nền sáng, minh họa vector có chiều sâu nhẹ và chữ đậm để dễ đọc từ cuối lớp. Chỉ trang trí trong vùng minh họa, giữ khu vực tên và nút thao tác thoáng.

| Thành phần | Quy chuẩn |
|---|---|
| Nền và bề mặt | Nền xanh phấn `#F3F7FF`, thẻ trắng `#FFFFFF`, viền `#DCE5F3` |
| Chữ | Be Vietnam Pro nếu đã cài, dự phòng Segoe UI hoặc Arial, chữ chính `#14213D`, chữ phụ `#475569` |
| Thao tác chính | Nút xanh `#3155D9` chữ trắng, khi rê chuột dùng `#233FAB` |
| Kết quả | Vàng `#FFD45C` với chữ xanh đậm. Tên 56–80 px khi trình chiếu, tự xuống dòng, luôn hiện đủ biệt danh |
| Trạng thái | Có mặt dùng `#116649`, vắng hoặc lỗi dùng `#B42318`. Luôn kèm chữ mô tả |
| Kích thước | Chữ nội dung 16–18 px, tiêu đề 32–40 px, nút cao tối thiểu 48 px. Khoảng cách theo bội số 8 px, thẻ bo góc 20 px |

### 10.2. Bố cục màn hình

- **Trang chủ** có logo chữ LuckyStudent kèm ngôi sao vàng ở góc trái. Bên phải là Quản lý lớp, Lịch sử và Cài đặt. Bên dưới là thanh chọn lớp kèm sĩ số, tiếp theo là lưới 3 × 3 cho 9 game. Thu về 2 cột trên máy tính bảng và 1 cột trên điện thoại. Mỗi thẻ có minh họa riêng và tên trò chơi. Bấm bất kỳ vị trí nào trên thẻ để mở game. Chưa có lớp thì ưu tiên nút **Tạo lớp đầu tiên**.
- **Quản lý lớp** có danh sách lớp bên trái và danh sách học sinh bên phải. Đặt nút **Thêm học sinh**, **Dán danh sách** và **Nhập Excel** cạnh tiêu đề lớp. Điện thoại hiển thị từng phần theo bước. Khi nhập Excel, đặt số tên nhận diện được và nút xác nhận ngay dưới phần xem trước.
- **Trang game** dành phần lớn màn hình cho sân chơi. Thanh trên cùng có nút quay lại, tên lớp, điểm danh, âm thanh và toàn màn hình. Thanh dưới chứa chế độ lặp, nút **Bắt đầu** và **Đặt lại vòng**. Trên điện thoại, đưa tùy chọn phụ vào menu để nút chính luôn nhìn thấy.
- **Công bố** làm dịu nền sân chơi và đưa tên người được chọn vào giữa màn hình. Pháo giấy chỉ xuất hiện hai bên, không che chữ. Nút **Chơi tiếp** nằm dưới tên. Không tự chuyển lượt.

Trang chủ có dây đèn Noel, cây thông và tuyết rơi ở lớp nền. Khi bật giảm chuyển động trên thiết bị, tuyết dừng rơi. Các menu lớp và Excel hỗ trợ phím mũi tên, Enter và Escape. Chế độ gọi gồm hai nút đặt cạnh nhau trong Cài đặt và trên sân chơi.

### 10.3. Minh họa và chuyển động cho 9 game V1

| Game | Hình ảnh và chuyển động chính |
|---|---|
| Vòng quay may mắn | Vòng quay nhiều màu, kim cố định ở đỉnh. Khi ô hẹp, dùng số thứ tự và bảng đối chiếu. Dừng đúng ô rồi hiện tên đầy đủ |
| Hộp quà bí ẩn | Ba vòng tìm chìa khóa sau khi đảo hộp. Hộp được chọn bật nắp, ruy băng bung sang hai bên |
| Đua vịt | Đường đua trên sông xanh, vịt vàng có số. Theo sát nhóm dẫn đầu, làm nổi bật chú vịt cán đích |
| Nổ bóng bay | Bóng nhiều màu đung đưa trên nền trời. Bóng được chọn vỡ thành những mảnh giấy nhỏ |
| Câu cá may mắn | Cá mang STT, mỗi lượt ngẫu nhiên tuột 0–3 lần trước khi bắt được cá |
| Đua ngựa | Đường đua đất trên nền đồng cỏ, ngựa mang số và chạy qua vạch đích caro |
| Máy quay tên | Các hàng tên cuộn dọc sau khung kính, giảm tốc và dừng ở hàng giữa có viền vàng |
| Truy tìm kho báu | Giải ba câu đố tìm đảo, thuyền đi theo hải đồ, rương bật nắp tung đồng vàng và vé STT |
| Xúc xắc | Xuất phát ngẫu nhiên trong danh sách còn lượt, đi vòng đúng tổng số chấm. Bước đầu tiên sang bạn kế tiếp. Bỏ qua người vắng và giữ nguyên STT |

## 11. Deploy

Sử dụng GitHub và Vercel để deploy website tĩnh. Có thể dùng gói miễn phí nếu đáp ứng điều khoản và hạn mức của nền tảng tại thời điểm sử dụng.

```bash
npm install
npm run dev
npm run build
npm run preview
```

Cấu hình Vercel: Framework `Vite`, Build Command `npm run build`, Output Directory `dist`. Không cần biến môi trường bí mật hoặc server runtime.

Nếu sử dụng React Router với BrowserRouter, cấu hình SPA fallback về `index.html` để truy cập trực tiếp các route không bị 404. Giữ ổn định domain production để dữ liệu IndexedDB của giáo viên không bị tách sang origin khác.

## 12. Lộ trình triển khai cho Codex

### Giai đoạn 1 — Nền tảng

- [x] Tạo bảng màu, kiểu chữ, nút, thẻ trò chơi và hộp thoại dùng chung theo mục 10.

- [x] Khởi tạo Vite + React + TypeScript và CSS.
- [x] Tạo layout, trang chủ, trang quản lý lớp và navigation.
- [x] Xây dựng data model và IndexedDB.
- [x] Tạo/sửa/xóa lớp, nhập thủ công, dán tên và lưu/khôi phục khi reload.

### Giai đoạn 2 — Import và Random Engine

- [x] Kiểm tra trùng tên khi vào game, lưu biệt danh theo ID và tích hợp điểm danh theo ngày.

- [x] Đọc Excel, viết NameDetector và màn hình preview.
- [x] Test các mẫu Excel có header lệch, cột tách, không header, nhiều sheet và tên trùng.
- [x] Xây dựng Random Engine, chế độ có lặp/không lặp và lịch sử.

### Giai đoạn 3 — Mini game v1

- [x] Dùng thời lượng riêng của từng trò và kiểm tra bố cục với 40 và 100 người cho cả 9 game.

- [x] Triển khai lần lượt 9 trò trong bảng v1.
- [x] Dùng chung engine, trạng thái game và component hiển thị kết quả.
- [ ] Hoàn thiện animation, âm thanh, fullscreen, responsive và xử lý hủy lượt.

### Giai đoạn 4 — Hoàn thiện và deploy

- [x] Backup/restore, cài đặt và xử lý lỗi.
- [x] Viết unit test, kiểm tra luồng thực tế và build production.
- [ ] Deploy Vercel và kiểm tra reload/direct route trên production.
- [ ] Mở rộng 11 game còn lại sau khi v1 ổn định.

## 13. Tiêu chí nghiệm thu v1

- Với lớp 38 bạn có 2 bạn vắng, cả 9 game chỉ chọn trong 36 bạn có mặt. Đổi game, tải lại và đặt lại vòng trong ngày vẫn giữ danh sách vắng. Sang ngày mới, danh sách vắng tự xóa.
- Kiểm tra khi cả lớp vắng và khi tích hoặc bỏ tích ô Vắng. Không cho gọi lại trong cùng vòng không lặp.
- Với nhóm 2 hoặc 3 bạn trùng họ tên, chỉ nhóm trùng có ô biệt danh. Không thể chơi nếu còn thiếu hoặc trùng biệt danh trong nhóm. Mở lại game không hỏi lại khi đã hợp lệ. Khi chỉ còn một bạn trong nhóm, bỏ biệt danh của bạn đó.
- Với mỗi game, chạy một vòng không lặp gồm 100 người có mặt, kiểm tra đủ 100 ID khác nhau. Kiểm tra thời lượng riêng của từng trò, không tính thời gian chờ chọn vật thể. Kiểm tra tên dài kèm biệt danh trên máy chiếu 16:9 và điện thoại.

- Giáo viên tạo lớp, import Excel, xác nhận tên, đóng website và mở lại vẫn thấy lớp đã lưu trên cùng trình duyệt/origin.
- Import không phụ thuộc vị trí cột tên; có thể sửa kết quả nhận diện sai và giữ hai học sinh trùng tên.
- Chuyển lớp không làm lẫn danh sách hoặc trạng thái gọi. Chuyển game không làm mất vòng không lặp của lớp.
- 9 trò chơi hoạt động, công bố đúng kết quả từ Random Engine và không ghi trùng lượt do double click.
- Hủy lượt trước công bố không thay đổi lịch sử hoặc tập học sinh đã gọi.
- Xuất backup và restore thành công, file không hợp lệ được từ chối an toàn.
- Không gửi dữ liệu học sinh ra ngoài. Không yêu cầu backend hoặc đăng nhập.
- `npm run build` và các test đã cấu hình chạy thành công; website có thể deploy tĩnh.

## 14. Hướng dẫn dành cho Codex

Đọc toàn bộ `docs.md` trước khi code. Nếu repository đã có code, kiểm tra cấu trúc hiện tại và tái sử dụng những phần phù hợp. Triển khai theo từng giai đoạn, ưu tiên chức năng hoạt động thực tế hơn hiệu ứng trang trí.

Giữ kiến trúc frontend-only. Không tự ý thêm Firebase, Supabase, backend, API AI hoặc chức năng tài khoản. Không để nút chức năng chỉ là placeholder trong phạm vi v1 đã hoàn thiện.

Viết code modular, TypeScript rõ ràng, tránh hardcode danh sách học sinh trong production. Dùng dữ liệu giả lập riêng cho test. Cập nhật checklist theo tiến độ thực tế, ghi lại giới hạn còn tồn tại và chạy test/build sau mỗi giai đoạn phù hợp.






