import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../core/hooks/useAuth";
import { useCart } from "../../context/CartContext";

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { totalQuantity } = useCart();

  return (
    <header className="border-bottom bg-white">
      <div className="container py-3 d-flex align-items-center justify-content-between">
        <Link to="/" className="text-decoration-none fw-bold fs-4 text-dark">
          Clothes Web
        </Link>
        <nav className="d-flex align-items-center gap-3">
          <Link to="/" className="text-decoration-none text-dark">
            Trang chủ
          </Link>
          <Link to="/shop" className="text-decoration-none text-dark">
            Cửa hàng
          </Link>
          <Link to="/cart" className="text-decoration-none text-dark">
            Giỏ hàng ({totalQuantity})
          </Link>
          {user ? (
            <>
              <Link to="/wishlist" className="text-decoration-none text-dark">
                Yêu thích
              </Link>
              <Link to="/my-invoices" className="text-decoration-none text-dark">
                Đơn hàng
              </Link>
              <Link to="/profile" className="text-decoration-none text-dark">
                {user.name}
              </Link>
              <button type="button" className="btn btn-sm btn-outline-dark" onClick={logout}>
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-decoration-none text-dark">
                Đăng nhập
              </Link>
              <Link to="/signup" className="btn btn-sm btn-dark">
                Đăng ký
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;

