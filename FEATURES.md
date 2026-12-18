# Tính năng mở rộng của Clothes Web

## Hướng dẫn demo

1. Tại trang chi tiết, rê chuột trên ảnh để phóng to. Mở “Gợi ý chọn cỡ”, thử chọn cỡ và thêm vào giỏ. Cỡ áo chỉ là ước tính theo chiều cao và cân nặng. Cỡ quần số dùng vòng eo. Mục liên quan ưu tiên danh mục, hãng và màu từ 100 sản phẩm có điểm cao. Lịch sử lưu tối đa 12 mã trên thiết bị, hiển thị 4 sản phẩm và có nút xóa.
2. Tại Hồ sơ, lưu tối đa 10 địa chỉ rồi chọn khi thanh toán. Đặt đơn COD và theo dõi tại Đơn hàng của tôi. Trong chi tiết đơn, chọn In / Lưu PDF rồi chọn máy in PDF.
3. Vào Quản lý hóa đơn, xác nhận đơn COD, chuyển sang đang giao và hoàn thành. Đơn Stripe chỉ được đánh dấu đã trả khi Stripe xác minh. Hệ thống lưu thời gian thanh toán và các lần thay đổi trạng thái mới. Với đơn cũ chỉ hiển thị mốc có dữ liệu. Trạng thái đã thanh toán được giữ để tương thích dữ liệu trước đây.
4. Dùng chuông thông báo ở cả hai giao diện. Máy chủ chuyển sự kiện qua SSE trong một tiến trình Node. Khi kết nối lại, trình duyệt tải 30 thông báo gần nhất. Đánh dấu đã xem được lưu riêng theo tài khoản trên thiết bị.
5. Sau khi hoàn thành, khách gửi một yêu cầu đổi hoặc trả cho đơn. Trong Vận hành → Đổi trả, quản trị viên duyệt, từ chối hoặc hoàn tất và ghi chú. Cần đối soát hàng nhận lại, nhập kho, đổi hàng và hoàn tiền riêng. Thao tác duyệt không chuyển tiền.
6. Trong Vận hành → Tồn kho, mỗi màu có mã sản phẩm riêng. Sản phẩm cũ dùng tổng chung cho đến khi lưu phân bổ. Hộp thoại gợi ý chia đều lần đầu. Kiểm tra số thực tế trước khi lưu. Tổng sau đó do các cỡ quyết định. Chốt danh sách cỡ trước khi phân bổ. Cảnh báo khi tổng hoặc một cỡ còn dưới 5. Hủy đơn hoàn đúng cỡ.
7. Vận hành → Đánh giá hỗ trợ xem ảnh và xóa đánh giá. Thùng rác khôi phục sản phẩm xóa mềm. Banner nhận ảnh ngang tối đa 5 MB, tiêu đề và liên kết danh mục. Giữ thư mục backend/uploads khi sao lưu. Nhật ký ghi thao tác thay đổi dữ liệu thành công của quản trị viên, lưu tối đa khoảng 90 ngày.
8. Báo cáo doanh thu trên Tổng quan có bộ lọc riêng theo ngày đặt (giờ Việt Nam), nhóm theo ngày/tháng/năm và Excel gồm 4 trang tính. So sánh tháng hiện tại với tháng trước độc lập với khoảng lọc. Theo cách tính cũ, doanh thu hiển thị gồm cả đơn đang giao, chưa khấu trừ hoàn tiền thủ công. Đây là số liệu vận hành, không dùng để quyết toán.

## Cấu hình

Chạy npm install trong backend khi nhận mã mới. Giữ nguyên MongoDB hiện tại, không cần chạy seed.js. Chạy npm run dev ở từng thư mục backend và frontend. Các collection mới được tạo khi sử dụng. Để chạy kiểm thử, dùng node --test test/store.test.js trong backend khi MongoDB local đang chạy. Bài kiểm thử tạo và dọn một database tên ngẫu nhiên riêng.

Trong backend/.env, điền GOOGLE_CLIENT_ID của ứng dụng web Google có nguồn JavaScript tương ứng với địa chỉ frontend. Chỉ hiển thị nút Google khi có client ID. Đăng nhập Google tạo tài khoản khách mới, không tự liên kết với tài khoản mật khẩu trùng email. Để gửi mã qua email, điền SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM. Dùng SMTP hỗ trợ TLS. Không commit các giá trị thật. Khởi động lại backend sau khi thay đổi. Mã xác nhận dùng một lần trong 10 phút, tối đa 5 lần thử và chờ ít nhất 60 giây trước khi gửi lại.

Các API bổ sung bắt đầu bằng /api/access và /api/store. Xem backend/src/routes/access.js và store.js. Ảnh đánh giá dùng trường image trong multipart cùng rating và comment trên API đánh giá sản phẩm cũ.
