import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { AxiosError } from "axios";
import type { User, UserRole } from "../../types";
import { userService } from "../../core/services/user.service";
import { useAuth } from "../../core/hooks/useAuth";

const { Title, Text } = Typography;

const formatDateTime = (iso?: string) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("vi-VN");
};

// Phụ trách: Quang
const ManageUser: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | undefined>(undefined);
  const [actionUserId, setActionUserId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userService.getAllUsers({
        search: searchText.trim() || undefined,
        role: roleFilter,
      });
      setUsers(res.data?.users || []);
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể tải danh sách người dùng"
      );
    } finally {
      setLoading(false);
    }
  }, [searchText, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleBlock = async (targetUser: User) => {
    setActionUserId(targetUser._id);
    try {
      const res = await userService.toggleBlockUser(
        targetUser._id,
        !targetUser.isBlocked
      );
      const updated = res.data?.user;
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id && updated ? updated : u))
      );
      message.success(res.data?.message || "Cập nhật trạng thái tài khoản thành công");
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể cập nhật trạng thái tài khoản"
      );
    } finally {
      setActionUserId(null);
    }
  };

  const handleSoftDelete = async (targetUser: User) => {
    setActionUserId(targetUser._id);
    try {
      const res = await userService.softDeleteUser(targetUser._id);
      setUsers((prev) => prev.filter((u) => u._id !== targetUser._id));
      message.success(res.data?.message || "Đã xóa người dùng");
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể xóa người dùng"
      );
    } finally {
      setActionUserId(null);
    }
  };

  const columns: ColumnsType<User> = [
    {
      title: "Họ tên",
      dataIndex: "name",
      key: "name",
      render: (name: string, record) => (
        <div>
          <span className="fw-semibold">{name}</span>
          {currentUser?._id === record._id && (
            <Tag color="geekblue" style={{ marginLeft: 8 }}>
              Bạn
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
      render: (phone?: string) => phone || <Text type="secondary">-</Text>,
    },
    {
      title: "Vai trò",
      dataIndex: "role",
      key: "role",
      width: 110,
      render: (role: UserRole) => (
        <Tag color={role === "admin" ? "volcano" : "blue"}>
          {role === "admin" ? "Admin" : "Khách hàng"}
        </Tag>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "isBlocked",
      key: "isBlocked",
      width: 120,
      render: (isBlocked: boolean) => (
        <Tag color={isBlocked ? "red" : "green"}>
          {isBlocked ? "Đã khóa" : "Hoạt động"}
        </Tag>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 165,
      render: (val?: string) => formatDateTime(val),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 200,
      render: (_, record) => {
        const isSelf = currentUser?._id === record._id;
        const busy = actionUserId === record._id;

        if (isSelf) {
          return (
            <Tooltip title="Không thể tự khóa hoặc xóa tài khoản đang đăng nhập">
              <Text type="secondary">Tài khoản hiện tại</Text>
            </Tooltip>
          );
        }

        return (
          <Space>
            <Popconfirm
              title={
                record.isBlocked
                  ? "Mở khóa tài khoản này?"
                  : "Khóa tài khoản này?"
              }
              description={
                record.isBlocked
                  ? "Người dùng sẽ có thể đăng nhập trở lại."
                  : "Người dùng sẽ không thể đăng nhập hoặc gọi API."
              }
              okText="Xác nhận"
              cancelText="Hủy"
              onConfirm={() => handleToggleBlock(record)}
            >
              <Button
                size="small"
                type={record.isBlocked ? "primary" : "default"}
                loading={busy}
              >
                {record.isBlocked ? "Mở khóa" : "Khóa"}
              </Button>
            </Popconfirm>

            <Popconfirm
              title="Xóa mềm người dùng này?"
              description="Tài khoản sẽ bị ẩn khỏi hệ thống và không thể đăng nhập."
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleSoftDelete(record)}
            >
              <Button size="small" danger loading={busy}>
                Xóa
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <Title level={4} style={{ margin: 0 }}>
          Quản lý người dùng
        </Title>
        <Space wrap>
          <Input.Search
            placeholder="Tìm theo tên, email, SĐT..."
            allowClear
            style={{ width: 250 }}
            onSearch={(val) => setSearchText(val)}
            onChange={(e) => {
              if (!e.target.value) setSearchText("");
            }}
          />
          <Select<UserRole>
            allowClear
            placeholder="Lọc vai trò"
            style={{ width: 150 }}
            value={roleFilter}
            onChange={(val) => setRoleFilter(val)}
            options={[
              { value: "user", label: "Khách hàng" },
              { value: "admin", label: "Admin" },
            ]}
          />
          <Button onClick={fetchUsers} loading={loading}>
            Làm mới
          </Button>
        </Space>
      </div>

      <Table<User>
        rowKey="_id"
        columns={columns}
        dataSource={users}
        loading={loading}
        scroll={{ x: 900 }}
        pagination={{ pageSize: 10, showSizeChanger: false }}
      />
    </div>
  );
};

export default ManageUser;
