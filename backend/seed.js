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

const seed = async () => {
  try {
    await connectDB(config.MONGO_URI);
    console.log("Đã kết nối MongoDB. Bắt đầu khởi tạo dữ liệu mẫu...");

    // Xóa sạch toàn bộ dữ liệu cũ (gồm cả Invoice & Review) để tránh dữ liệu mồ côi lệch _id
    await Promise.all([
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
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
        category: catMap["ao-thun"],
        sizes: ["S", "M", "L", "XL"],
        quantity: 50,
      },
      {
        name: "Áo Thun Oversize Đen Streetwear",
        brand: "LocalBrand",
        price: 259000,
        description: "Form rộng trẻ trung, chất vải cotton định lượng 250gsm dày dặn, giữ form tốt.",
        image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600",
        category: catMap["ao-thun"],
        sizes: ["M", "L", "XL"],
        quantity: 40,
      },
      {
        name: "Áo Thun Polo Pique Xanh Navy",
        brand: "Uniqlo",
        price: 349000,
        description: "Áo polo cổ bẻ lịch sự, vải cá sấu thấm hút mồ hôi nhanh.",
        image: "https://images.unsplash.com/photo-1625910513413-5fc421e0fdfc?w=600",
        category: catMap["ao-thun"],
        sizes: ["S", "M", "L", "XL"],
        quantity: 35,
      },
      {
        name: "Áo Thun Graphic In Hình Vintage",
        brand: "DirtyCoins",
        price: 290000,
        description: "Họa tiết in lụa sắc nét không bong tróc, phong cách đường phố năng động.",
        image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600",
        category: catMap["ao-thun"],
        sizes: ["S", "M", "L"],
        quantity: 28,
      },
      {
        name: "Áo Thun Tay Dài Waffle Xám",
        brand: "Uniqlo",
        price: 320000,
        description: "Chất vải dệt tổ ong mềm nhẹ, phù hợp thời tiết mát mẻ thu đông.",
        image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600",
        category: catMap["ao-thun"],
        sizes: ["M", "L", "XL"],
        quantity: 30,
      },

      // --- ÁO SƠ MI (5) ---
      {
        name: "Áo Sơ Mi Oxford Trắng Công Sở",
        brand: "Routine",
        price: 420000,
        description: "Thiết kế slim-fit tôn dáng, chất vải Oxford ít nhăn, dễ ủi.",
        image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600",
        category: catMap["ao-so-mi"],
        sizes: ["S", "M", "L", "XL"],
        quantity: 45,
      },
      {
        name: "Áo Sơ Mi Linen Tay Ngắn Be",
        brand: "Uniqlo",
        price: 390000,
        description: "Chất liệu vải đũi tự nhiên mát mẻ, mang lại cảm giác thoải mái tối đa.",
        image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600",
        category: catMap["ao-so-mi"],
        sizes: ["S", "M", "L"],
        quantity: 32,
      },
      {
        name: "Áo Sơ Mi Flannel Kẻ Caro Đỏ Đen",
        brand: "Zara",
        price: 480000,
        description: "Chất vải nỉ mỏng mềm mịn, có thể mặc đơn hoặc khoác ngoài áo thun.",
        image: "https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=600",
        category: catMap["ao-so-mi"],
        sizes: ["M", "L", "XL"],
        quantity: 25,
      },
      {
        name: "Áo Sơ Mi Denim Xanh Nhạt",
        brand: "Levi's",
        price: 550000,
        description: "Vải denim wash nhẹ bụi bặm, đường may chắc chắn, nút bấm kim loại.",
        image: "https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600",
        category: catMap["ao-so-mi"],
        sizes: ["M", "L", "XL"],
        quantity: 20,
      },
      {
        name: "Áo Sơ Mi Cổ Tàu Xanh Pastel",
        brand: "Routine",
        price: 410000,
        description: "Kiểu cổ trụ hiện đại, phù hợp cả đi làm lẫn đi chơi cuối tuần.",
        image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600",
        category: catMap["ao-so-mi"],
        sizes: ["S", "M", "L", "XL"],
        quantity: 38,
      },

      // --- QUẦN JEANS (5) ---
      {
        name: "Quần Jeans Slim Fit Xanh Đậm",
        brand: "Levi's",
        price: 690000,
        description: "Form ôm vừa vặn, chất denim co giãn nhẹ giúp vận động thoải mái.",
        image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600",
        category: catMap["quan-jeans"],
        sizes: ["29", "30", "31", "32", "34"],
        quantity: 40,
      },
      {
        name: "Quần Jeans Ống Suông Baggy Xanh Nhạt",
        brand: "Zara",
        price: 620000,
        description: "Dáng quần ống rộng chuẩn xu hướng, hack dáng cực tốt.",
        image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600",
        category: catMap["quan-jeans"],
        sizes: ["28", "29", "30", "31", "32"],
        quantity: 35,
      },
      {
        name: "Quần Jeans Đen Trơn Basic",
        brand: "Routine",
        price: 540000,
        description: "Màu đen bền màu sau nhiều lần giặt, dễ phối với mọi loại áo.",
        image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600",
        category: catMap["quan-jeans"],
        sizes: ["29", "30", "31", "32"],
        quantity: 45,
      },
      {
        name: "Quần Jeans Rách Gối Cá Tính",
        brand: "LocalBrand",
        price: 580000,
        description: "Chi tiết mài rách tự nhiên, phong cách năng động, nổi bật.",
        image: "https://images.unsplash.com/photo-1582552938357-32b906df40cb?w=600",
        category: catMap["quan-jeans"],
        sizes: ["29", "30", "31", "32"],
        quantity: 22,
      },
      {
        name: "Quần Jeans Ống Đứng Straight Xám Khói",
        brand: "Levi's",
        price: 650000,
        description: "Màu xám khói wash vintage độc đáo, chất vải 100% cotton đứng form.",
        image: "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=600",
        category: catMap["quan-jeans"],
        sizes: ["29", "30", "31", "32", "34"],
        quantity: 30,
      },

      // --- ÁO KHOÁC (5) ---
      {
        name: "Áo Khoác Bomber Kaki Xanh Rêu",
        brand: "Zara",
        price: 790000,
        description: "Thiết kế bomber cổ điển, lớp lót dù mềm mịn, cản gió tốt.",
        image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600",
        category: catMap["ao-khoac"],
        sizes: ["M", "L", "XL"],
        quantity: 25,
      },
      {
        name: "Áo Khoác Denim Trucker Xanh Cổ Điển",
        brand: "Levi's",
        price: 890000,
        description: "Áo khoác bò dày dặn, 4 túi tiện lợi, càng mặc càng đẹp.",
        image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600",
        category: catMap["ao-khoac"],
        sizes: ["S", "M", "L", "XL"],
        quantity: 20,
      },
      {
        name: "Áo Khoác Hoodie Zip Nỉ Bông Xám",
        brand: "Coolmate",
        price: 490000,
        description: "Chất nỉ bông giữ ấm tốt, khóa kéo kim loại mượt, có mũ 2 lớp.",
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600",
        category: catMap["ao-khoac"],
        sizes: ["S", "M", "L", "XL"],
        quantity: 40,
      },
      {
        name: "Áo Khoác Dù Chống Nước Đen",
        brand: "Uniqlo",
        price: 590000,
        description: "Vải dù trượt nước nhẹ, chống tia UV, gọn nhẹ dễ gấp mang theo.",
        image: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=600",
        category: catMap["ao-khoac"],
        sizes: ["M", "L", "XL"],
        quantity: 35,
      },
      {
        name: "Áo Khoác Blazer Casual Nâu Tây",
        brand: "Routine",
        price: 950000,
        description: "Form rộng vừa phải kiểu Hàn Quốc, chất vải tuyết mưa đứng dáng, lịch lãm.",
        image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600",
        category: catMap["ao-khoac"],
        sizes: ["M", "L", "XL"],
        quantity: 18,
      },
    ];

    const products = await Product.insertMany(productsData);

    // 4. Tạo 2 hóa đơn mẫu đồng bộ với users & products vừa tạo để test Admin/Customer
    const [, truongUser, duongUser] = users;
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
        totalAmount: products[0].price * 2,
        status: "pending",
        paymentMethod: "cod",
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
        totalAmount: products[5].price,
        status: "paid",
        paymentMethod: "stripe",
        address: duongUser.address,
        phoneNumber: duongUser.phone,
      },
    ]);

    console.log("Seed dữ liệu thành công:", {
      users: users.length,
      categories: categories.length,
      products: products.length,
      invoices: invoices.length,
    });
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();