import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { AxiosError } from "axios";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import type { Coupon, CouponDiscountType } from "../../types";
import { couponService } from "../../core/services/coupon.service";

interface CouponFormValues {
  code: string;
  description?: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  expiresAt?: string;
  isActive: boolean;
}

const formatCurrency = (amount: number) =>
  `${Number(amount || 0).toLocaleString("vi-VN")} ₫`;

const formatDateInput = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
};

const formatDateDisplay = (iso?: string | null) => {
  if (!iso) return "Không giới hạn";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("vi-VN");
};

const ManageCoupon: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [form] = Form.useForm<CouponFormValues>();
  const discountType = Form.useWatch("discountType", form);

  const fetchCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await couponService.getAll();
      setCoupons(res.data?.coupons || []);
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể tải danh sách mã giảm giá"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    form.resetFields();
    form.setFieldsValue({
      discountType: "percent",
      discountValue: 10,
      minOrderAmount: 0,
      maxDiscount: 0,
      usageLimit: 50,
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    form.setFieldsValue({
      code: coupon.code,
      description: coupon.description || "",
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount,
      maxDiscount: coupon.maxDiscount,
      usageLimit: coupon.usageLimit,
      expiresAt: formatDateInput(coupon.expiresAt),
      isActive: coupon.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        code: values.code.trim().toUpperCase(),
        description: (values.description || "").trim(),
        discountType: values.discountType,
        discountValue: Number(values.discountValue),
        minOrderAmount: Number(values.minOrderAmount) || 0,
        maxDiscount:
          values.discountType === "percent" ? Number(values.maxDiscount) || 0 : 0,
        usageLimit: Number(values.usageLimit) || 0,
        expiresAt: values.expiresAt
          ? new Date(`${values.expiresAt}T23:59:59.000Z`).toISOString()
          : null,
        isActive: values.isActive,
      };

      setSubmitting(true);
      if (editingCoupon) {
        await couponService.update(editingCoupon._id, payload);
        message.success("Cập nhật mã giảm giá thành công");
      } else {
        await couponService.create(payload);
        message.success("Tạo mã giảm giá thành công");
      }
      setModalOpen(false);
      fetchCoupons();
    } catch (error) {
      if ((error as { errorFields?: unknown })?.errorFields) return;
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể lưu mã giảm giá"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (coupon: Coupon, nextActive: boolean) => {
    setBusyId(coupon._id);
    try {
      const res = await couponService.update(coupon._id, { isActive: nextActive });
      const updated = res.data?.coupon;
      setCoupons((prev) =>
        prev.map((c) => (c._id === coupon._id && updated ? updated : c))
      );
      message.success(
        nextActive ? `Đã kích hoạt mã ${coupon.code}` : `Đã tạm ngưng mã ${coupon.code}`
      );
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể cập nhật trạng thái mã"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await couponService.remove(id);
      setCoupons((prev) => prev.filter((c) => c._id !== id));
      message.success("Đã xóa mã giảm giá");
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể xóa mã giảm giá"
      );
    } finally {
      setBusyId(null);
    }
  };

  const columns: ColumnsType<Coupon> = [
    {
      title: "Mã giảm giá",
      dataIndex: "code",
      key: "code",
      render: (code: string, record) => (
        <div>
          <span className="tw-rounded tw-bg-black tw-px-2.5 tw-py-1 tw-font-mono tw-text-xs tw-font-medium tw-text-white">
            {code}
          </span>
          {record.description && (
            <div className="tw-mt-1 tw-text-xs tw-text-muted-foreground">
              {record.description}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Mức giảm",
      key: "discount",
      width: 170,
      render: (_, record) => (
        <div>
          <span className="tw-font-medium tw-text-black">
            {record.discountType === "percent"
              ? `Giảm ${record.discountValue}%`
              : `Giảm ${formatCurrency(record.discountValue)}`}
          </span>
          {record.discountType === "percent" && record.maxDiscount > 0 && (
            <div className="tw-text-xs tw-text-muted-foreground">
              Tối đa {formatCurrency(record.maxDiscount)}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Đơn tối thiểu",
      dataIndex: "minOrderAmount",
      key: "minOrderAmount",
      width: 135,
      render: (val: number) => (val > 0 ? formatCurrency(val) : "0 ₫"),
    },
    {
      title: "Lượt dùng",
      key: "usage",
      width: 115,
      render: (_, record) => (
        <Tag bordered={false} className="tw-bg-secondary tw-text-foreground">
          {record.usedCount} / {record.usageLimit > 0 ? record.usageLimit : "∞"}
        </Tag>
      ),
    },
    {
      title: "Hạn dùng",
      dataIndex: "expiresAt",
      key: "expiresAt",
      width: 130,
      render: (val?: string | null) => {
        const expired = val ? new Date(val).getTime() < Date.now() : false;
        return (
          <Tag bordered={false} color={expired ? "red" : "default"}>
            {formatDateDisplay(val)}
          </Tag>
        );
      },
    },
    {
      title: "Kích hoạt",
      dataIndex: "isActive",
      key: "isActive",
      width: 100,
      render: (isActive: boolean, record) => (
        <Switch
          size="small"
          checked={isActive}
          loading={busyId === record._id}
          onChange={(checked) => handleToggleActive(record, checked)}
        />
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
            title="Xóa mã giảm giá này?"
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(record._id)}
          >
            <Button
              size="small"
              danger
              icon={<Trash2 size={13} strokeWidth={1.6} />}
              loading={busyId === record._id}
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
            Khuyến mãi · {coupons.length} mã giảm giá
          </p>
          <h1
            className="store-heading"
            style={{ fontSize: "clamp(1.65rem, 2.4vw, 2.15rem)" }}
          >
            Quản lý mã giảm giá
          </h1>
        </div>
        <Space>
          <Button
            icon={<RefreshCw size={14} strokeWidth={1.6} />}
            onClick={fetchCoupons}
            loading={loading}
          >
            Làm mới
          </Button>
          <Button
            type="primary"
            icon={<Plus size={15} strokeWidth={1.8} />}
            onClick={handleOpenCreate}
          >
            Thêm mã giảm giá
          </Button>
        </Space>
      </div>

      <div className="tw-rounded-md tw-border tw-border-border tw-bg-background tw-p-5">
        <Table<Coupon>
          rowKey="_id"
          columns={columns}
          dataSource={coupons}
          loading={loading}
          scroll={{ x: 860 }}
          pagination={{ pageSize: 10, showSizeChanger: false }}
        />
      </div>

      <Modal
        open={modalOpen}
        title={
          <div>
            <span className="store-label tw-block tw-text-muted-foreground">
              Khuyến mãi
            </span>
            <span className="store-subheading tw-text-xl">
              {editingCoupon ? "Cập nhật mã giảm giá" : "Tạo mã giảm giá mới"}
            </span>
          </div>
        }
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        okText={editingCoupon ? "Lưu thay đổi" : "Tạo mã"}
        cancelText="Hủy"
        confirmLoading={submitting}
        destroyOnClose
        width={600}
      >
        <Form<CouponFormValues> form={form} layout="vertical" className="tw-mt-4">
          <div className="tw-grid tw-gap-x-4 md:tw-grid-cols-2">
            <Form.Item
              label="Mã giảm giá (in hoa, không dấu)"
              name="code"
              rules={[{ required: true, message: "Vui lòng nhập mã giảm giá" }]}
            >
              <Input
                placeholder="SALE10"
                onChange={(e) =>
                  form.setFieldValue("code", e.target.value.toUpperCase())
                }
              />
            </Form.Item>

            <Form.Item
              label="Loại giảm giá"
              name="discountType"
              rules={[{ required: true, message: "Vui lòng chọn loại giảm" }]}
            >
              <Select
                options={[
                  { value: "percent", label: "Theo phần trăm (%)" },
                  { value: "fixed", label: "Số tiền cố định (VNĐ)" },
                ]}
              />
            </Form.Item>

            <Form.Item
              label={discountType === "percent" ? "Mức giảm (%)" : "Số tiền giảm (VNĐ)"}
              name="discountValue"
              rules={[
                { required: true, message: "Vui lòng nhập giá trị giảm" },
                { type: "number", min: 1, message: "Phải lớn hơn 0" },
              ]}
            >
              <InputNumber
                style={{ width: "100%" }}
                min={1}
                max={discountType === "percent" ? 100 : undefined}
              />
            </Form.Item>

            <Form.Item label="Đơn hàng tối thiểu (VNĐ)" name="minOrderAmount">
              <InputNumber style={{ width: "100%" }} min={0} step={50000} />
            </Form.Item>

            {discountType === "percent" && (
              <Form.Item
                label="Giảm tối đa (VNĐ, 0 = không giới hạn)"
                name="maxDiscount"
              >
                <InputNumber style={{ width: "100%" }} min={0} step={10000} />
              </Form.Item>
            )}

            <Form.Item
              label="Giới hạn lượt dùng (0 = không giới hạn)"
              name="usageLimit"
            >
              <InputNumber style={{ width: "100%" }} min={0} />
            </Form.Item>

            <Form.Item label="Ngày hết hạn (bỏ trống = vô thời hạn)" name="expiresAt">
              <Input type="date" />
            </Form.Item>

            <Form.Item label="Trạng thái kích hoạt" name="isActive" valuePropName="checked">
              <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
            </Form.Item>
          </div>

          <Form.Item label="Mô tả ngắn" name="description">
            <Input placeholder="Ví dụ: Giảm 10% cho đơn hàng từ 300.000 đ" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ManageCoupon;

