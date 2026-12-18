# Clothes Web - Đồ Án Cuối Kì MERN Stack

Website bán quần áo trực tuyến xây dựng bằng **MongoDB, Express, React (TypeScript), Node.js**.

## Thành viên nhóm
- **Quang (Trưởng nhóm):** Cấu trúc project, 5 models, Users API, Invoices API (COD & Stripe), middlewares, MyContext, phân quyền admin, quản lý hóa đơn & người dùng, review/merge PR, deploy.
- **Trường:** Frontend khách hàng (Layout, Home, Shop, bộ lọc, ProductDetail, Auth UI, CartContext, Giỏ hàng, Thanh toán COD/Stripe, Hóa đơn của tôi, Hồ sơ, Yêu thích, Responsive).
- **Dương:** API Danh mục, Sản phẩm, Options, Đánh giá, Yêu thích, Thống kê, upload ảnh (multer), `seed.js`, trang admin sản phẩm/danh mục/dashboard, `ReviewSection`, báo cáo & slide.

## Cấu trúc thư mục
```text
Clothes_Web/
├── backend/         # Node.js + Express + Mongoose (CommonJS)
├── frontend/        # React + TypeScript + Vite (Tailwind, shadcn/ui, Ant Design, Bootstrap 5)
├── csdl/            # File JSON xuất từ MongoDB (nộp kèm)
└── Hướng dẫn.txt    # Hướng dẫn cài đặt, import CSDL và chạy dự án
```

## Chạy dự án ở máy cục bộ

### 1. Backend
> Yêu cầu đã cài và bật dịch vụ **MongoDB Community Server (local)** tại `mongodb://127.0.0.1:27017`.

```bash
cd backend
cp .env.example .env
# Kiểm tra MONGO_URI (mặc định mongodb://127.0.0.1:27017/clothes_web), điền JWT_SECRET và STRIPE_SECRET_KEY vào backend/.env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
# Điền VITE_API_URL và VITE_STRIPE_PUBLISHABLE_KEY vào frontend/.env
npm install
npm run dev
```

## Giao diện khách hàng

- Dùng Tailwind CSS 3 với tiền tố `tw-`, ví dụ `tw-grid tw-grid-cols-2 md:tw-grid-cols-4`. Bootstrap vẫn được nạp cho các trang cũ và Admin, nên cấu hình Tailwind tắt Preflight.
- Alias `@/` trỏ đến `frontend/src/`. Import `Button` từ `@/components/ui/button` và các icon từ `lucide-react`.
- Trong thư mục `frontend`, thêm component shadcn/ui khi cần bằng lệnh như `npx shadcn@4.24.1 add input`. CLI đọc cấu hình từ `components.json`.

## Quy tắc Git của nhóm
1. Không push trực tiếp lên `main` (chỉ Quang review & merge PR vào `main`).
2. Mỗi thành viên làm việc trên nhánh riêng (ví dụ: `quang/users`, `truong/cart`, `duong/products`).
3. Trước khi code luôn chạy `git pull origin main`.
4. Trước khi tạo Pull Request ở frontend, chạy `npm run build` để đảm bảo không lỗi TypeScript.
5. Không commit `.env` hoặc `node_modules/`.


## Tính năng mở rộng

[Xem hướng dẫn demo, cấu hình email, Google và kiểm thử](FEATURES.md)
