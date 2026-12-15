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
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { AxiosError } from "axios";
import { Lock, RefreshCw, Trash2, Unlock } from "lucide-react";
import type { User, UserRole } from "../../types";
import { userService } from "../../core/services/user.service";
import { useAuth } from "../../core/hooks/useAuth";

const formatDateTime = (iso?: string) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("vi-VN");
};

// Phụ trách: Quang (đồng bộ phong cách tối giản FASCO)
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
        <div className="tw-flex tw-items-center tw-gap-2">
          <span className="tw-font-medium tw-text-foreground">{name}</span>
          {currentUser?._id === record._id && (
            <Tag bordered={false} className="tw-bg-black tw-text-white">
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
      render: (email: string) => (
        <span className="tw-text-sm tw-text-muted-foreground">{email}</span>
      ),
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
      render: (phone?: string) => (
        <span className="tw-text-sm tw-text-foreground">
          {phone || <span className="tw-text-muted-foreground">-</span>}
        </span>
      ),
    },
    {
      title: "Vai trò",
      dataIndex: "role",
      key: "role",
      width: 120,
      render: (role: UserRole) => (
        <Tag
          bordered={false}
          className={
            role === "admin"
              ? "tw-bg-black tw-text-white"
              : "tw-bg-secondary tw-text-foreground"
          }
        >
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
        <Tag bordered={false} color={isBlocked ? "red" : "green"}>
          {isBlocked ? "Đã khóa" : "Hoạt động"}
        </Tag>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 165,
      render: (val?: string) => (
        <span className="tw-text-xs tw-text-muted-foreground">
          {formatDateTime(val)}
        </span>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 215,
      render: (_, record) => {
        const isSelf = currentUser?._id === record._id;
        const busy = actionUserId === record._id;

        if (isSelf) {
          return (
            <Tooltip title="Không thể tự khóa hoặc xóa tài khoản đang đăng nhập">
              <span className="tw-text-xs tw-text-muted-foreground">
                Tài khoản hiện tại
              </span>
            </Tooltip>
          );
        }

        return (
          <Space size="small">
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
                icon={
                  record.isBlocked ? (
                    <Unlock size={13} strokeWidth={1.6} />
                  ) : (
                    <Lock size={13} strokeWidth={1.6} />
                  )
                }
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
              <Button
                size="small"
                danger
                icon={<Trash2 size={13} strokeWidth={1.6} />}
                loading={busy}
              >
                Xóa
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  return (
    <div className="tw-space-y-6">
      <div className="tw-flex tw-flex-wrap tw-items-end tw-justify-between tw-gap-4">
        <div>
          <p className="store-label tw-mb-1.5 tw-text-muted-foreground">
            Tài khoản · {users.length} người dùng
          </p>
          <h1
            className="store-heading"
            style={{ fontSize: "clamp(1.65rem, 2.4vw, 2.15rem)" }}
          >
            Quản lý người dùng
          </h1>
        </div>

        <Button
          icon={<RefreshCw size={14} strokeWidth={1.6} />}
          onClick={fetchUsers}
          loading={loading}
        >
          Làm mới
        </Button>
      </div>

      <div className="tw-rounded-md tw-border tw-border-border tw-bg-background tw-p-5">
        <div className="tw-mb-5 tw-flex tw-flex-wrap tw-items-center tw-gap-3">
          <Input.Search
            placeholder="Tìm theo tên, email, SĐT..."
            allowClear
            style={{ width: 280 }}
            onSearch={(val) => setSearchText(val)}
            onChange={(e) => {
              if (!e.target.value) setSearchText("");
            }}
          />
          <Select<UserRole>
            allowClear
            placeholder="Lọc theo vai trò"
            style={{ width: 170 }}
            value={roleFilter}
            onChange={(val) => setRoleFilter(val)}
            options={[
              { value: "user", label: "Khách hàng" },
              { value: "admin", label: "Admin" },
            ]}
          />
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
    </div>
  );
};

export default ManageUser;
