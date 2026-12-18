import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AuthLayout from "../components/layouts/AuthLayout";
import MainLayout from "../components/layouts/MainLayout";
import AdminLayout from "../components/layouts/AdminLayout";
import RoleBaseLayout from "../components/layouts/RoleBaseLayout";

import Home from "../pages/Home";
import Shop from "../pages/Shop";
import NotFound from "../pages/NotFound";

import Login from "../pages/customer/Login";
import SignUp from "../pages/customer/SignUp";
import ProductDetail from "../pages/customer/ProductDetail";
import Cart from "../pages/customer/Cart";
import FormBuy from "../pages/customer/FormBuy";
import MyInvoices from "../pages/customer/MyInvoices";
import Profile from "../pages/customer/Profile";
import Wishlist from "../pages/customer/Wishlist";

const AdminLogin = React.lazy(() => import("../pages/admin/Login"));
const Dashboard = React.lazy(() => import("../pages/admin/Dashboard"));
const ManageProduct = React.lazy(() => import("../pages/admin/ManageProduct"));
const ManageCategory = React.lazy(() => import("../pages/admin/ManageCategory"));
const ManageInvoice = React.lazy(() => import("../pages/admin/ManageInvoice"));
const ManageUser = React.lazy(() => import("../pages/admin/ManageUser"));
const ManageCoupon = React.lazy(() => import("../pages/admin/ManageCoupon"));

const Tools = React.lazy(() => import("@/pages/admin/Tools"));

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Trang khách hàng */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
        </Route>

        {/* Route yêu cầu đăng nhập */}
        <Route element={<RoleBaseLayout allowedRoles={["user", "admin"]} redirectTo="/login" />}>
          <Route path="/checkout" element={<FormBuy />} />
          <Route path="/my-invoices" element={<MyInvoices />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/wishlist" element={<Wishlist />} />
        </Route>
      </Route>

      {/* Đăng nhập admin riêng */}
      <Route path="/admin/login" element={<React.Suspense fallback={<p role="status">Đang tải…</p>}><AdminLogin /></React.Suspense>} />

      {/* Khu vực quản trị viên */}
      <Route element={<RoleBaseLayout allowedRoles={["admin"]} redirectTo="/admin/login" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="products" element={<ManageProduct />} />
          <Route path="categories" element={<ManageCategory />} />
          <Route path="invoices" element={<ManageInvoice />} />
          <Route path="users" element={<ManageUser />} />
          <Route path="tools" element={<Tools/>} />
          <Route path="coupons" element={<ManageCoupon />} />
        </Route>
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;

