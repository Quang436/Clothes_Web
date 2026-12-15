import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { AxiosError } from "axios";
import type { Category, Product } from "../../types";
import { productService } from "../../core/services/product.service";
import { categoryService } from "../../core/services/category.service";
import ModalFormProduct, {
  resolveImageUrl,
} from "../../components/features/ModalFormProduct";

const { Title, Text } = Typography;

const formatCurrency = (amount: number) =>
  `${Number(amount || 0).toLocaleString("vi-VN")} đ`;

// Phụ trách: Dương
const ManageProduct: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>(
    undefined
  );
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await categoryService.getAll();
      setCategories(Array.isArray(res.data) ? res.data : []);
    } catch {
      // Bỏ qua lỗi phụ khi tải danh mục bộ lọc
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productService.getAll({
        name: searchText.trim() || undefined,
        category: categoryFilter,
        page,
        limit: pageSize,
      });
      setProducts(res.data?.products || []);
      setTotal(res.data?.total || 0);
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể tải danh sách sản phẩm"
      );
    } finally {
      setLoading(false);
    }
  }, [searchText, categoryFilter, page, pageSize]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleSoftDelete = async (productId: string) => {
    setDeletingId(productId);
    try {
      await productService.softDelete(productId);
      message.success("Đã xóa sản phẩm");
      fetchProducts();
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể xóa sản phẩm"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const columns: ColumnsType<Product> = [
    {
      title: "Ảnh",
      dataIndex: "image",
      key: "image",
      width: 72,
      render: (img: string, record) => (
        <img
          src={resolveImageUrl(img)}
          alt={record.name}
          style={{
            width: 48,
            height: 48,
            objectFit: "cover",
            borderRadius: 6,
            border: "1px solid #f0f0f0",
          }}
        />
      ),
    },
    {
      title: "Tên sản phẩm",
      dataIndex: "name",
      key: "name",
      render: (name: string, record) => (
        <div>
          <div className="fw-semibold">{name}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.brand}
          </Text>
        </div>
      ),
    },
    {
      title: "Danh mục",
      dataIndex: "category",
      key: "category",
      width: 140,
      render: (cat: Product["category"]) => (
        <Tag color="blue">{typeof cat === "string" ? cat : cat?.name || "-"}</Tag>
      ),
    },
    {
      title: "Giá bán",
      dataIndex: "price",
      key: "price",
      width: 135,
      render: (price: number) => <Text strong>{formatCurrency(price)}</Text>,
    },
    {
      title: "Sizes",
      dataIndex: "sizes",
      key: "sizes",
      width: 170,
      render: (sizes: string[]) => (
        <Space size={[4, 4]} wrap>
          {(sizes || []).map((s) => (
            <Tag key={s} style={{ marginRight: 0 }}>
              {s}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: "Tồn kho",
      dataIndex: "quantity",
      key: "quantity",
      width: 95,
      render: (qty: number) => (
        <Tag color={qty > 5 ? "green" : qty > 0 ? "gold" : "red"}>{qty}</Tag>
      ),
    },
    {
      title: "Đánh giá",
      key: "rating",
      width: 110,
      render: (_, record) => (
        <span>
          {record.averageRating ? `${record.averageRating.toFixed(1)} ★` : "-"}{" "}
          <Text type="secondary">({record.numReviews || 0})</Text>
        </span>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 150,
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => handleOpenEdit(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Xóa mềm sản phẩm này?"
            description="Sản phẩm sẽ bị ẩn khỏi trang cửa hàng."
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleSoftDelete(record._id)}
          >
            <Button size="small" danger loading={deletingId === record._id}>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <Title level={4} style={{ margin: 0 }}>
          Quản lý sản phẩm
        </Title>
        <Space wrap>
          <Input.Search
            placeholder="Tìm theo tên sản phẩm..."
            allowClear
            style={{ width: 240 }}
            onSearch={(val) => {
              setPage(1);
              setSearchText(val);
            }}
            onChange={(e) => {
              if (!e.target.value) {
                setPage(1);
                setSearchText("");
              }
            }}
          />
          <Select<string>
            allowClear
            placeholder="Lọc danh mục"
            style={{ width: 170 }}
            value={categoryFilter}
            onChange={(val) => {
              setPage(1);
              setCategoryFilter(val);
            }}
            options={categories.map((cat) => ({
              value: cat._id,
              label: cat.name,
            }))}
          />
          <Button onClick={fetchProducts} loading={loading}>
            Làm mới
          </Button>
          <Button type="primary" onClick={handleOpenCreate}>
            + Thêm sản phẩm
          </Button>
        </Space>
      </div>

      <Table<Product>
        rowKey="_id"
        columns={columns}
        dataSource={products}
        loading={loading}
        scroll={{ x: 960 }}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: false,
          onChange: (nextPage) => setPage(nextPage),
        }}
      />

      <ModalFormProduct
        open={modalOpen}
        editingProduct={editingProduct}
        categories={categories}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchProducts}
      />
    </div>
  );
};

export default ManageProduct;
