import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Spin } from "antd";
import type { UserRole } from "../../types";
import { useAuth } from "../../core/hooks/useAuth";

interface RoleBaseLayoutProps {
  allowedRoles: UserRole[];
  redirectTo?: string;
}

// Phụ trách: Quang
const RoleBaseLayout: React.FC<RoleBaseLayoutProps> = ({
  allowedRoles,
  redirectTo = "/login",
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "60vh" }}
      >
        <Spin size="large" tip="Đang kiểm tra phiên đăng nhập..." />
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default RoleBaseLayout;
