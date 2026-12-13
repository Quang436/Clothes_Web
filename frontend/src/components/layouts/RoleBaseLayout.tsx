import React from "react";
import { Navigate, Outlet } from "react-router-dom";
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

  if (loading) {
    return <div className="p-4 text-center">Đang kiểm tra phiên đăng nhập...</div>;
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
};

export default RoleBaseLayout;

