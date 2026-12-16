/**
 * Script khởi tạo dữ liệu mẫu (Phụ trách: Dương)
 * Mục tiêu ngày 1: 4 danh mục, 20 sản phẩm quần áo, 1 tài khoản admin (+ 2 tài khoản khách test)
 * Chạy: npm run seed
 */
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const config = require("./src/config");
const connectDB = require("./src/config/database");

const User = require("./src/models/User");
const Category = require("./src/models/Category");
const Product = require("./src/models/Product");
const Invoice = require("./src/models/Invoice");
const Review = require("./src/models/Review");
const Coupon = require("./src/models/Coupon");

const seed = async () => {
  try {
    await connectDB(config.MONGO_URI);
    console.log("Đã kết nối MongoDB. Bắt đầu khởi tạo dữ liệu mẫu...");

    // Xóa sạch toàn bộ dữ liệu cũ để tránh dữ liệu mồ côi lệch _id
    await Promise.all([
      Coupon.deleteMany({}),
      Review.deleteMany({}),
      Invoice.deleteMany({}),
      Product.deleteMany({}),
      Category.deleteMany({}),
      User.deleteMany({}),
    ]);

    // 1. Tạo tài khoản mẫu (Admin + 2 khách hàng theo Hướng dẫn.txt)
    const adminPassword = await bcrypt.hash("admin123", 10);
    const userPassword = await bcrypt.hash("123456", 10);

    const users = await User.insertMany([
      {
        name: "Quản trị viên",
        email: "admin@clothesshop.com",
        password: adminPassword,
        role: "admin",
        phone: "0901234567",
        address: "123 Nguyễn Văn Linh, Đà Nẵng",
      },
      {
        name: "Trường",
        email: "truong@clothesshop.com",
        password: userPassword,
        role: "user",
        phone: "0912345678",
        address: "45 Lê Duẩn, Đà Nẵng",
      },
      {
        name: "Dương",
        email: "duong@clothesshop.com",
        password: userPassword,
        role: "user",
        phone: "0987654321",
        address: "78 Trần Phú, Đà Nẵng",
      },
    ]);

    // 2. Tạo 4 danh mục
    const categories = await Category.insertMany([
      { name: "Áo thun", slug: "ao-thun" },
      { name: "Áo sơ mi", slug: "ao-so-mi" },
      { name: "Quần jeans", slug: "quan-jeans" },
      { name: "Áo khoác", slug: "ao-khoac" },
    ]);

    const catMap = {};
    categories.forEach((cat) => {
      catMap[cat.slug] = cat._id;
    });

   // 3. Tạo 20 sản phẩm (5 sản phẩm cho mỗi danh mục)
    const productsData = [
      // --- ÁO THUN (5) ---
      {
        name: "Áo Thun Cotton Basic Trắng",
        brand: "Coolmate",
        price: 199000,
        description: "Áo thun 100% cotton co giãn 4 chiều, thoáng mát, dễ phối đồ hằng ngày.",
        image: "/uploads/01-ao-thun-cotton-basic-trang.jpg",
        category: catMap["ao-thun"],
        sizes: ["S", "M", "L", "XL"],
        color: "Trắng",
        ageGroup: "18 - 25",
        quantity: 50,
      },
      {
        name: "Áo Thun Oversize Đen Streetwear",
        brand: "LocalBrand",
        price: 259000,
        description: "Form rộng trẻ trung, chất vải cotton định lượng 250gsm dày dặn, giữ form tốt.",
        image: "/uploads/02-ao-thun-oversize-den-streetwear.jpg",
        category: catMap["ao-thun"],
        sizes: ["M", "L", "XL"],
        color: "Đen",
        ageGroup: "18 - 25",
        quantity: 40,
      },
      {
        name: "Áo Thun Polo Pique Xanh Navy",
        brand: "Uniqlo",
        price: 349000,
        description: "Áo polo cổ bẻ lịch sự, vải cá sấu thấm hút mồ hôi nhanh.",
        image: "/uploads/03-ao-thun-polo-pique-xanh-navy.jpg",
        category: catMap["ao-thun"],
        sizes: ["S", "M", "L", "XL"],
        color: "Xanh navy",
        ageGroup: "Trên 35",
        quantity: 35,
      },
      {
        name: "Áo Thun Graphic In Hình Vintage",
        brand: "DirtyCoins",
        price: 290000,
        description: "Họa tiết in lụa sắc nét không bong tróc, phong cách đường phố năng động.",
        image: "/uploads/04-ao-thun-graphic-in-hinh-vintage.jpg",
        category: catMap["ao-thun"],
        sizes: ["S", "M", "L"],
        color: "Đen",
        ageGroup: "Dưới 18",
        quantity: 28,
      },
      {
        name: "Áo Thun Tay Dài Waffle Xám",
        brand: "Uniqlo",
        price: 320000,
        description: "Chất vải dệt tổ ong mềm nhẹ, phù hợp thời tiết mát mẻ thu đông.",
        image: "/uploads/05-ao-thun-tay-dai-waffle-xam.jpg",
        category: catMap["ao-thun"],
        sizes: ["M", "L", "XL"],
        color: "Xám",
        ageGroup: "26 - 35",
        quantity: 30,
      },

      // --- ÁO SƠ MI (5) ---
      {
        name: "Áo Sơ Mi Oxford Trắng Công Sở",
        brand: "Routine",
        price: 420000,
        description: "Thiết kế slim-fit tôn dáng, chất vải Oxford ít nhăn, dễ ủi.",
        image: "/uploads/06-ao-so-mi-oxford-trang-cong-so.jpg",
        category: catMap["ao-so-mi"],
        sizes: ["S", "M", "L", "XL"],
        color: "Trắng",
        ageGroup: "26 - 35",
        quantity: 45,
      },
      {
        name: "Áo Sơ Mi Linen Tay Ngắn Be",
        brand: "Uniqlo",
        price: 390000,
        description: "Chất liệu vải đũi tự nhiên mát mẻ, mang lại cảm giác thoải mái tối đa.",
        image: "/uploads/07-ao-so-mi-linen-tay-ngan-be.jpg",
        category: catMap["ao-so-mi"],
        sizes: ["S", "M", "L"],
        color: "Be",
        ageGroup: "26 - 35",
        quantity: 32,
      },
      {
        name: "Áo Sơ Mi Flannel Kẻ Caro Đỏ Đen",
        brand: "Zara",
        price: 480000,
        description: "Chất vải nỉ mỏng mềm mịn, có thể mặc đơn hoặc khoác ngoài áo thun.",
        image: "/uploads/08-ao-so-mi-flannel-ke-caro-do-den.jpg",
        category: catMap["ao-so-mi"],
        sizes: ["M", "L", "XL"],
        color: "Đỏ",
        ageGroup: "18 - 25",
        quantity: 25,
      },
      {
        name: "Áo Sơ Mi Denim Xanh Nhạt",
        brand: "Levi's",
        price: 550000,
        description: "Vải denim wash nhẹ bụi bặm, đường may chắc chắn, nút bấm kim loại.",
        image: "/uploads/09-ao-so-mi-denim-xanh-nhat.jpg",
        category: catMap["ao-so-mi"],
        sizes: ["M", "L", "XL"],
        color: "Xanh dương",
        ageGroup: "18 - 25",
        quantity: 20,
      },
      {
        name: "Áo Sơ Mi Cổ Tàu Xanh Pastel",
        brand: "Routine",
        price: 410000,
        description: "Kiểu cổ trụ hiện đại, phù hợp cả đi làm lẫn đi chơi cuối tuần.",
        image: "/uploads/10-ao-so-mi-co-tau-xanh-pastel.jpg",
        category: catMap["ao-so-mi"],
        sizes: ["S", "M", "L", "XL"],
        color: "Xanh dương",
        ageGroup: "26 - 35",
        quantity: 38,
      },

      // --- QUẦN JEANS (5) ---
      {
        name: "Quần Jeans Slim Fit Xanh Đậm",
        brand: "Levi's",
        price: 690000,
        description: "Form ôm vừa vặn, chất denim co giãn nhẹ giúp vận động thoải mái.",
        image: "/uploads/11-quan-jeans-slim-fit-xanh-dam.jpg",
        category: catMap["quan-jeans"],
        sizes: ["29", "30", "31", "32", "34"],
        color: "Xanh navy",
        ageGroup: "26 - 35",
        quantity: 40,
      },
      {
        name: "Quần Jeans Ống Suông Baggy Xanh Nhạt",
        brand: "Zara",
        price: 620000,
        description: "Dáng quần ống rộng chuẩn xu hướng, hack dáng cực tốt.",
        image: "/uploads/12-quan-jeans-ong-suong-baggy-xanh-nhat.jpg",
        category: catMap["quan-jeans"],
        sizes: ["28", "29", "30", "31", "32"],
        color: "Xanh dương",
        ageGroup: "Dưới 18",
        quantity: 35,
      },
      {
        name: "Quần Jeans Đen Trơn Basic",
        brand: "Routine",
        price: 540000,
        description: "Màu đen bền màu sau nhiều lần giặt, dễ phối với mọi loại áo.",
        image: "/uploads/13-quan-jeans-den-tron-basic.jpg",
        category: catMap["quan-jeans"],
        sizes: ["29", "30", "31", "32"],
        color: "Đen",
        ageGroup: "26 - 35",
        quantity: 45,
      },
      {
        name: "Quần Jeans Rách Gối Cá Tính",
        brand: "LocalBrand",
        price: 580000,
        description: "Chi tiết mài rách tự nhiên, phong cách năng động, nổi bật.",
        image: "/uploads/14-quan-jeans-rach-goi-ca-tinh.jpg",
        category: catMap["quan-jeans"],
        sizes: ["29", "30", "31", "32"],
        color: "Xanh dương",
        ageGroup: "18 - 25",
        quantity: 22,
      },
      {
        name: "Quần Jeans Ống Đứng Straight Xám Khói",
        brand: "Levi's",
        price: 650000,
        description: "Màu xám khói wash vintage độc đáo, chất vải 100% cotton đứng form.",
        image: "/uploads/15-quan-jeans-ong-dung-straight-xam-khoi.jpg",
        category: catMap["quan-jeans"],
        sizes: ["29", "30", "31", "32", "34"],
        color: "Xám",
        ageGroup: "Trên 35",
        quantity: 30,
      },

      // --- ÁO KHOÁC (5) ---
      {
        name: "Áo Khoác Bomber Kaki Xanh Rêu",
        brand: "Zara",
        price: 790000,
        description: "Thiết kế bomber cổ điển, lớp lót dù mềm mịn, cản gió tốt.",
        image: "/uploads/16-ao-khoac-bomber-kaki-xanh-reu.jpg",
        category: catMap["ao-khoac"],
        sizes: ["M", "L", "XL"],
        color: "Xanh rêu",
        ageGroup: "18 - 25",
        quantity: 25,
      },
      {
        name: "Áo Khoác Denim Trucker Xanh Cổ Điển",
        brand: "Levi's",
        price: 890000,
        description: "Áo khoác bò dày dặn, 4 túi tiện lợi, càng mặc càng đẹp.",
        image: "/uploads/17-ao-khoac-denim-trucker-xanh-co-dien.jpg",
        category: catMap["ao-khoac"],
        sizes: ["S", "M", "L", "XL"],
        color: "Xanh navy",
        ageGroup: "18 - 25",
        quantity: 20,
      },
      {
        name: "Áo Khoác Hoodie Zip Nỉ Bông Xám",
        brand: "Coolmate",
        price: 490000,
        description: "Chất nỉ bông giữ ấm tốt, khóa kéo kim loại mượt, có mũ 2 lớp.",
        image: "/uploads/18-ao-khoac-hoodie-zip-ni-bong-xam.jpg",
        category: catMap["ao-khoac"],
        sizes: ["S", "M", "L", "XL"],
        color: "Xám",
        ageGroup: "Dưới 18",
        quantity: 40,
      },
      {
        name: "Áo Khoác Dù Chống Nước Đen",
        brand: "Uniqlo",
        price: 590000,
        description: "Vải dù trượt nước nhẹ, chống tia UV, gọn nhẹ dễ gấp mang theo.",
        image: "/uploads/19-ao-khoac-du-chong-nuoc-den.jpg",
        category: catMap["ao-khoac"],
        sizes: ["M", "L", "XL"],
        color: "Đen",
        ageGroup: "Trên 35",
        quantity: 35,
      },
      {
        name: "Áo Khoác Blazer Casual Nâu Tây",
        brand: "Routine",
        price: 950000,
        description: "Form rộng vừa phải kiểu Hàn Quốc, chất vải tuyết mưa đứng dáng, lịch lãm.",
        image: "/uploads/20-ao-khoac-blazer-casual-nau-tay.jpg",
        category: catMap["ao-khoac"],
        sizes: ["M", "L", "XL"],
        color: "Nâu",
        ageGroup: "Trên 35",
        quantity: 18,
      },
    ];

    const products = await Product.insertMany(productsData);

    // 4. Tạo 2 hóa đơn mẫu đồng bộ với users & products vừa tạo để test Admin/Customer
    const [adminUser, truongUser, duongUser] = users;
    const invoices = await Invoice.insertMany([
      {
        user: {
          id: truongUser._id,
          name: truongUser.name,
          email: truongUser.email,
        },
        items: [
          {
            product: {
              id: products[0]._id,
              name: products[0].name,
              price: products[0].price,
              image: products[0].image,
            },
            size: "L",
            quantity: 2,
          },
        ],
        subtotal: products[0].price * 2,
        discountAmount: 0,
        couponCode: "",
        totalAmount: products[0].price * 2,
        status: "pending",
        paymentMethod: "cod",
        recipientName: truongUser.name,
        address: truongUser.address,
        phoneNumber: truongUser.phone,
      },
      {
        user: {
          id: duongUser._id,
          name: duongUser.name,
          email: duongUser.email,
        },
        items: [
          {
            product: {
              id: products[5]._id,
              name: products[5].name,
              price: products[5].price,
              image: products[5].image,
            },
            size: "M",
            quantity: 1,
          },
        ],
        subtotal: products[5].price,
        discountAmount: 0,
        couponCode: "",
        totalAmount: products[5].price,
        status: "paid",
        paymentMethod: "stripe",
        recipientName: duongUser.name,
        address: duongUser.address,
        phoneNumber: duongUser.phone,
      },
    ]);

    // 5. Tạo 6 đánh giá mẫu và đồng bộ điểm trung bình trên Product
    const reviewsData = [
      {
        user: truongUser._id,
        product: products[0]._id,
        rating: 5,
        comment: "Vải cotton mềm mát, form mặc rất vừa người, giao hàng nhanh.",
      },
      {
        user: duongUser._id,
        product: products[0]._id,
        rating: 4,
        comment: "Áo đẹp, đường may gọn gàng, giá hợp lý so với chất lượng.",
      },
      {
        user: truongUser._id,
        product: products[1]._id,
        rating: 5,
        comment: "Chất vải dày dặn 250gsm, mặc lên đứng form streetwear rất ưng.",
      },
      {
        user: duongUser._id,
        product: products[5]._id,
        rating: 5,
        comment: "Áo sơ mi Oxford mặc đi làm lịch sự, ít nhăn, đúng size.",
      },
      {
        user: truongUser._id,
        product: products[10]._id,
        rating: 4,
        comment: "Quần jeans co giãn nhẹ thoải mái, màu xanh đậm dễ phối áo.",
      },
      {
        user: adminUser._id,
        product: products[19]._id,
        rating: 5,
        comment: "Blazer nâu tây lên dáng rất sang, chất vải đứng form.",
      },
    ];
    const reviews = await Review.insertMany(reviewsData);

    const ratingStats = await Review.aggregate([
      {
        $group: {
          _id: "$product",
          numReviews: { $sum: 1 },
          averageRating: { $avg: "$rating" },
        },
      },
    ]);
    await Promise.all(
      ratingStats.map((stat) =>
        Product.updateOne(
          { _id: stat._id },
          {
            $set: {
              numReviews: stat.numReviews,
              averageRating: Math.round(stat.averageRating * 10) / 10,
            },
          }
        )
      )
    );

    // 6. Tạo 2 mã giảm giá mẫu để demo ở trang Thanh toán & Quản lý mã giảm giá
    const coupons = await Coupon.insertMany([
      {
        code: "SALE10",
        description: "Giảm 10% cho đơn từ 300.000 đ (tối đa 100.000 đ)",
        discountType: "percent",
        discountValue: 10,
        minOrderAmount: 300000,
        maxDiscount: 100000,
        usageLimit: 50,
        usedCount: 0,
        expiresAt: new Date("2027-12-31T23:59:59.000Z"),
        isActive: true,
      },
      {
        code: "GIAM50K",
        description: "Giảm trực tiếp 50.000 đ cho đơn từ 400.000 đ",
        discountType: "fixed",
        discountValue: 50000,
        minOrderAmount: 400000,
        maxDiscount: 0,
        usageLimit: 30,
        usedCount: 0,
        expiresAt: new Date("2027-12-31T23:59:59.000Z"),
        isActive: true,
      },
    ]);

    console.log("Seed dữ liệu thành công:", {
      users: users.length,
      categories: categories.length,
      products: products.length,
      invoices: invoices.length,
      reviews: reviews.length,
      coupons: coupons.length,
    });
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();