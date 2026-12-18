import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Form, Input, message } from "antd";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { AxiosError } from "axios";
import { userService } from "../../core/services/user.service";
import { useAuth } from "../../core/hooks/useAuth";
import AdminThemeProvider from "../../components/layouts/AdminThemeProvider";

interface AdminLoginFormValues {
  email: string;
  password: string;
}

// Phụ trách: Quang (đồng bộ phong cách tối giản FASCO)
const AdminLogin: React.FC = () => {
  const [submitting, setSubmitting] = useState(false);
  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === "admin") {
      navigate("/admin/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const onFinish = async (values: AdminLoginFormValues) => {
    setSubmitting(true);
    try {
      const res = await userService.login({
        email: values.email.trim(),
        password: values.password,
      });

      const { token, user: loggedInUser } = res.data;
      if (!loggedInUser || loggedInUser.role !== "admin") {
        message.error("Tài khoản này không có quyền quản trị viên");
        return;
      }

      login(token, loggedInUser);
      message.success("Đăng nhập quản trị viên thành công");
      navigate("/admin/dashboard", { replace: true });
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Đăng nhập thất bại, vui lòng thử lại"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminThemeProvider>
      <div className="tw-flex tw-min-h-screen tw-flex-col tw-bg-secondary">
        <header className="tw-border-b tw-border-border tw-bg-background">
          <div className="store-container tw-flex tw-h-20 tw-items-center tw-justify-between">
            <Link
              to="/"
              className="store-wordmark"
              style={{ fontSize: "1.6rem" }}
            >
              Clothes Web
            </Link>
            <Link
              to="/"
              className="store-link tw-inline-flex tw-items-center tw-gap-2 tw-text-sm"
            >
              <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>Quay lại cửa hàng</span>
            </Link>
          </div>
        </header>

        <main className="tw-flex tw-flex-1 tw-items-center tw-justify-center tw-px-4 tw-py-12">
          <div className="admin-login-panel tw-w-full tw-max-w-md tw-rounded-md tw-border tw-border-border tw-bg-background tw-p-8 sm:tw-p-10">
            <div className="tw-mb-8 tw-text-center">
              <div className="tw-mx-auto tw-mb-4 tw-inline-flex tw-size-11 tw-items-center tw-justify-center tw-rounded-full tw-border tw-border-border tw-bg-secondary tw-text-foreground">
                <ShieldCheck size={20} strokeWidth={1.6} aria-hidden="true" />
              </div>
              <p className="store-label tw-mb-2 tw-text-muted-foreground">
                Khu vực quản trị
              </p>
              <h1
                className="store-heading"
                style={{ fontSize: "clamp(1.75rem, 2.5vw, 2.125rem)" }}
              >
                Đăng nhập Admin
              </h1>
              <p className="tw-mb-0 tw-mt-2 tw-text-sm tw-text-muted-foreground">
                Chỉ dành cho tài khoản có quyền quản trị viên hệ thống.
              </p>
            </div>

            <Form<AdminLoginFormValues>
              layout="vertical"
              onFinish={onFinish}
              autoComplete="off"
              requiredMark={false}
            >
              <Form.Item
                label={
                  <span className="tw-text-xs tw-font-medium tw-uppercase tw-tracking-wider tw-text-muted-foreground">
                    Email quản trị
                  </span>
                }
                name="email"
                rules={[
                  { required: true, message: "Vui lòng nhập email" },
                  { type: "email", message: "Email không đúng định dạng" },
                ]}
              >
                <Input placeholder="admin@clothesshop.com" size="large" />
              </Form.Item>

              <Form.Item
                label={
                  <span className="tw-text-xs tw-font-medium tw-uppercase tw-tracking-wider tw-text-muted-foreground">
                    Mật khẩu
                  </span>
                }
                name="password"
                rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
              >
                <Input.Password placeholder="Nhập mật khẩu" size="large" />
              </Form.Item>

              <Form.Item style={{ marginBottom: 0, marginTop: 28 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  block
                  loading={submitting}
                  style={{ height: 46 }}
                >
                  Đăng nhập quản trị
                </Button>
              </Form.Item>
            </Form>
          </div>
        </main>

        <footer className="tw-py-6 tw-text-center tw-text-xs tw-text-muted-foreground">
          © {new Date().getFullYear()} Clothes Web · Trang quản trị hệ thống
        </footer>
      </div>
    </AdminThemeProvider>
  );
};

export default AdminLogin;
