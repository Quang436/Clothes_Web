import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { AxiosError } from "axios";
import { Pencil, Plus, RefreshCw, Star, Trash2 } from "lucide-react";
import type { Category, Product } from "../../types";
import { PRODUCT_COLOR_SWATCHES } from "../../core/config/constant";
import { productService } from "../../core/services/product.service";
import { categoryService } from "../../core/services/category.service";
import ModalFormProduct from "../../components/features/ModalFormProduct";
import { resolveImageUrl } from "../../core/config/api";

const formatCurrency = (amount: number) =>
  `${Number(amount || 0).toLocaleString("vi-VN")} ₫`;

// Phụ trách: Dương (đồng bộ phong cách tối giản FASCO)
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
      title: "Sản phẩm",
      dataIndex: "name",
      key: "name",
      render: (name: string, record) => (
        <div className="tw-flex tw-items-center tw-gap-3.5">
          <img
            src={resolveImageUrl(record.image)}
            alt={name}
            className="tw-size-12 tw-shrink-0 tw-rounded tw-border tw-border-border tw-bg-muted tw-object-cover"
          />
          <div className="tw-min-w-0">
            <div className="tw-truncate tw-font-medium tw-text-foreground">
              {name}
            </div>
            <div className="tw-text-xs tw-text-muted-foreground">
              {record.brand}
              {record.color && (
                <span className="tw-ml-2 tw-inline-flex tw-items-center tw-gap-1">
                  ·
                  {PRODUCT_COLOR_SWATCHES[record.color] && (
                    <span
                      className="tw-inline-block tw-size-2.5 tw-rounded-full tw-border tw-border-neutral-300"
                      style={{ backgroundColor: PRODUCT_COLOR_SWATCHES[record.color] }}
                    />
                  )}
                  {record.color}
                </span>
              )}
              {record.ageGroup && (
                <span className="tw-ml-1.5">· {record.ageGroup}</span>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Danh mục",
      dataIndex: "category",
      key: "category",
      width: 140,
      render: (cat: Product["category"]) => (
        <Tag bordered={false} className="tw-bg-secondary tw-text-foreground">
          {typeof cat === "string" ? cat : cat?.name || "-"}
        </Tag>
      ),
    },
    {
      title: "Giá bán",
      dataIndex: "price",
      key: "price",
      width: 135,
      render: (price: number) => (
        <span className="tw-font-medium tw-text-black">
          {formatCurrency(price)}
        </span>
      ),
    },
    {
      title: "Sizes",
      dataIndex: "sizes",
      key: "sizes",
      width: 170,
      render: (sizes: string[]) => (
        <div className="tw-flex tw-flex-wrap tw-gap-1">
          {(sizes || []).map((s) => (
            <span
              key={s}
              className="tw-inline-flex tw-min-w-6 tw-items-center tw-justify-center tw-rounded tw-border tw-border-border tw-px-1.5 tw-py-0.5 tw-text-xs tw-text-foreground"
            >
              {s}
            </span>
          ))}
        </div>
      ),
    },
    {
      title: "Tồn kho",
      dataIndex: "quantity",
      key: "quantity",
      width: 95,
      render: (qty: number) => (
        <Tag
          bordered={false}
          color={qty > 5 ? "green" : qty > 0 ? "orange" : "red"}
        >
          {qty}
        </Tag>
      ),
    },
    {
      title: "Đánh giá",
      key: "rating",
      width: 110,
      render: (_, record) => (
        <span className="tw-inline-flex tw-items-center tw-gap-1 tw-text-sm tw-text-muted-foreground">
          <Star size={13} fill="currentColor" className="tw-text-amber-400" />
          <span className="tw-text-foreground">
            {record.averageRating ? record.averageRating.toFixed(1) : "0.0"}
          </span>
          <span className="tw-text-xs">({record.numReviews || 0})</span>
        </span>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 155,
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
            title="Xóa mềm sản phẩm này?"
            description="Sản phẩm sẽ bị ẩn khỏi trang cửa hàng."
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleSoftDelete(record._id)}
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
            Kho hàng · {total} sản phẩm
          </p>
          <h1
            className="store-heading"
            style={{ fontSize: "clamp(1.65rem, 2.4vw, 2.15rem)" }}
          >
            Quản lý sản phẩm
          </h1>
        </div>

        <Space wrap>
          <Button
            icon={<RefreshCw size={14} strokeWidth={1.6} />}
            onClick={fetchProducts}
            loading={loading}
          >
            Làm mới
          </Button>
          <Button
            type="primary"
            icon={<Plus size={15} strokeWidth={1.8} />}
            onClick={handleOpenCreate}
          >
            Thêm sản phẩm
          </Button>
        </Space>
      </div>

      <div className="tw-rounded-md tw-border tw-border-border tw-bg-background tw-p-5">
        <div className="tw-mb-5 tw-flex tw-flex-wrap tw-items-center tw-gap-3">
          <Input.Search
            placeholder="Tìm theo tên sản phẩm..."
            allowClear
            style={{ width: 280 }}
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
            placeholder="Lọc theo danh mục"
            style={{ width: 200 }}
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
      </div>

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
