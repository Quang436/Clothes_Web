import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Table,
  Tag,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { AxiosError } from "axios";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import type { Category } from "../../types";
import { categoryService } from "../../core/services/category.service";

interface CategoryFormValues {
  name: string;
  slug?: string;
}

const toSlug = (str: string) =>
  str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const formatDateTime = (iso?: string) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("vi-VN");
};

// Phụ trách: Dương (đồng bộ phong cách tối giản FASCO)
const ManageCategory: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form] = Form.useForm<CategoryFormValues>();

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await categoryService.getAll();
      setCategories(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể tải danh sách danh mục"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setEditingCategory(cat);
    form.setFieldsValue({
      name: cat.name,
      slug: cat.slug,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        name: values.name.trim(),
        slug: values.slug?.trim() || toSlug(values.name),
      };

      setSubmitting(true);
      if (editingCategory) {
        await categoryService.update(editingCategory._id, payload);
        message.success("Cập nhật danh mục thành công");
      } else {
        await categoryService.create(payload);
        message.success("Thêm danh mục thành công");
      }

      setModalOpen(false);
      fetchCategories();
    } catch (error) {
      if ((error as { errorFields?: unknown })?.errorFields) {
        return;
      }
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể lưu danh mục"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await categoryService.remove(id);
      message.success("Đã xóa danh mục");
      fetchCategories();
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể xóa danh mục"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const columns: ColumnsType<Category> = [
    {
      title: "Tên danh mục",
      dataIndex: "name",
      key: "name",
      render: (name: string) => (
        <span className="tw-font-medium tw-text-foreground">{name}</span>
      ),
    },
    {
      title: "Slug",
      dataIndex: "slug",
      key: "slug",
      render: (slug: string) => (
        <Tag bordered={false} className="tw-bg-secondary tw-font-mono tw-text-xs tw-text-foreground">
          /{slug}
        </Tag>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 190,
      render: (val?: string) => (
        <span className="tw-text-sm tw-text-muted-foreground">
          {formatDateTime(val)}
        </span>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 165,
      render: (_, record) => (
        <Space size="small">
          <Button
            size="small"
            icon={<Pencil size={13} strokeWidth={1.6} />}
            onClick={() => handleOpenEdit(record)}
          >
            Sửa
          </Button>
          <Popconfirm
            title="Xóa danh mục này?"
            description="Chỉ xóa được khi không còn sản phẩm hoạt động thuộc danh mục này."
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(record._id)}
          >
            <Button
              size="small"
              danger
              icon={<Trash2 size={13} strokeWidth={1.6} />}
              loading={deletingId === record._id}
            >
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="tw-space-y-6">
      <div className="tw-flex tw-flex-wrap tw-items-end tw-justify-between tw-gap-4">
        <div>
          <p className="store-label tw-mb-1.5 tw-text-muted-foreground">
            Phân loại · {categories.length} danh mục
          </p>
          <h1
            className="store-heading"
            style={{ fontSize: "clamp(1.65rem, 2.4vw, 2.15rem)" }}
          >
            Quản lý danh mục
          </h1>
        </div>
        <Space>
          <Button
            icon={<RefreshCw size={14} strokeWidth={1.6} />}
            onClick={fetchCategories}
            loading={loading}
          >
            Làm mới
          </Button>
          <Button
            type="primary"
            icon={<Plus size={15} strokeWidth={1.8} />}
            onClick={handleOpenCreate}
          >
            Thêm danh mục
          </Button>
        </Space>
      </div>

      <div className="tw-rounded-md tw-border tw-border-border tw-bg-background tw-p-5">
        <Table<Category>
          rowKey="_id"
          scroll={{ x: 640 }}
          columns={columns}
          dataSource={categories}
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: false }}
        />
      </div>

      <Modal
        open={modalOpen}
        title={
          <div>
            <span className="store-label tw-block tw-text-muted-foreground">
              Phân loại sản phẩm
            </span>
            <span className="store-subheading tw-text-xl">
              {editingCategory ? "Cập nhật danh mục" : "Thêm danh mục mới"}
            </span>
          </div>
        }
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        okText={editingCategory ? "Lưu thay đổi" : "Tạo danh mục"}
        cancelText="Hủy"
        confirmLoading={submitting}
        destroyOnClose
      >
        <Form<CategoryFormValues> form={form} layout="vertical" className="tw-mt-4">
          <Form.Item
            label="Tên danh mục"
            name="name"
            rules={[{ required: true, message: "Vui lòng nhập tên danh mục" }]}
          >
            <Input
              placeholder="Ví dụ: Quần short"
              onChange={(e) => {
                if (!editingCategory) {
                  form.setFieldValue("slug", toSlug(e.target.value));
                }
              }}
            />
          </Form.Item>

          <Form.Item
            label="Slug (đường dẫn thân thiện)"
            name="slug"
            rules={[{ required: true, message: "Vui lòng nhập slug" }]}
          >
            <Input placeholder="quan-short" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ManageCategory;
