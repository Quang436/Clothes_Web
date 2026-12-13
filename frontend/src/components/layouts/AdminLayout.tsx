import React from "react";
import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../../core/hooks/useAuth";

// Phụ trách: Quang
const AdminLayout: React.FC = () => {
  const { logout } = useAuth();

  return (
    <div className="min-vh-100 d-flex">
      <aside className="bg-dark text-white p-3" style={{ width: 240 }}>
        <h5 className="mb-4">Admin Panel</h5>
        <nav className="d-flex flex-column gap-2">
          <Link to="/admin/dashboard" className="text-white text-decoration-none">
            Dashboard
          </Link>
          <Link to="/admin/products" className="text-white text-decoration-none">
            Quản lý sản phẩm
          </Link>
          <Link to="/admin/categories" className="text-white text-decoration-none">
            Quản lý danh mục
          </Link>
          <Link to="/admin/invoices" className="text-white text-decoration-none">
            Quản lý hóa đơn
          </Link>
          <Link to="/admin/users" className="text-white text-decoration-none">
            Quản lý người dùng
          </Link>
          <button
            type="button"
            className="btn btn-sm btn-outline-light mt-4"
            onClick={logout}
          >
            Đăng xuất
          </button>
        </nav>
      </aside>
      <main className="flex-grow-1 p-4 bg-light">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;

