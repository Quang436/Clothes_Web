import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card, Form, Input, Typography, message } from "antd";
import type { AxiosError } from "axios";
import { userService } from "../../core/services/user.service";
import { useAuth } from "../../core/hooks/useAuth";

const { Title, Text } = Typography;

interface AdminLoginFormValues {
  email: string;
  password: string;
}

// Phụ trách: Quang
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
    <div
      className="d-flex justify-content-center align-items-center bg-light"
      style={{ minHeight: "100vh", padding: 16 }}
    >
      <Card style={{ width: "100%", maxWidth: 420 }} bordered>
        <div className="text-center mb-4">
          <Title level={3} style={{ marginBottom: 4 }}>
            Quản trị Clothes Web
          </Title>
          <Text type="secondary">
            Chỉ tài khoản có quyền admin mới được phép truy cập
          </Text>
        </div>

        <Form<AdminLoginFormValues>
          layout="vertical"
          onFinish={onFinish}
          autoComplete="off"
        >
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Vui lòng nhập email" },
              { type: "email", message: "Email không đúng định dạng" },
            ]}
          >
            <Input placeholder="admin@clothesshop.com" size="large" />
          </Form.Item>

          <Form.Item
            label="Mật khẩu"
            name="password"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
          >
            <Input.Password placeholder="Nhập mật khẩu" size="large" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={submitting}
            >
              Đăng nhập quản trị
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default AdminLogin;
