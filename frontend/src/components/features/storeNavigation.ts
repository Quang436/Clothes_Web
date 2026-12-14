export const shopLinks = [
  { to: "/", label: "Trang chủ" },
  { to: "/shop", label: "Cửa hàng" },
];

export const accountLinks = (signedIn: boolean) =>
  signedIn
    ? [
        { to: "/profile", label: "Hồ sơ cá nhân" },
        { to: "/my-invoices", label: "Đơn hàng của tôi" },
        { to: "/wishlist", label: "Yêu thích" },
      ]
    : [
        { to: "/login", label: "Đăng nhập" },
        { to: "/signup", label: "Đăng ký" },
      ];
