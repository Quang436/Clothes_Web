import React, { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Button, Layout, Menu, Space, Typography } from "antd";
import type { MenuProps } from "antd";
import { useAuth } from "../../core/hooks/useAuth";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

// Phụ trách: Quang
const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems: MenuProps["items"] = [
    {
      key: "/admin/dashboard",
      label: <Link to="/admin/dashboard">Dashboard thống kê</Link>,
    },
    {
      key: "/admin/products",
      label: <Link to="/admin/products">Quản lý sản phẩm</Link>,
    },
    {
      key: "/admin/categories",
      label: <Link to="/admin/categories">Quản lý danh mục</Link>,
    },
    {
      key: "/admin/invoices",
      label: <Link to="/admin/invoices">Quản lý hóa đơn</Link>,
    },
    {
      key: "/admin/users",
      label: <Link to="/admin/users">Quản lý người dùng</Link>,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        width={230}
      >
        <div
          className="text-white fw-bold text-center py-3 px-2"
          style={{ fontSize: collapsed ? 14 : 18, letterSpacing: 0.5 }}
        >
          {collapsed ? "CW" : "Clothes Admin"}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: "#fff",
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <Text strong style={{ fontSize: 16 }}>
            Trang Quản Trị Hệ Thống
          </Text>
          <Space size="middle">
            <Link to="/">
              <Button size="small">Xem cửa hàng</Button>
            </Link>
            {user && <Text type="secondary">Xin chào, {user.name}</Text>}
            <Button danger size="small" onClick={handleLogout}>
              Đăng xuất
            </Button>
          </Space>
        </Header>

        <Content style={{ margin: 20, padding: 24, background: "#fff", borderRadius: 8 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
