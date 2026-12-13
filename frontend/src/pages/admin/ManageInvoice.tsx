import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Descriptions,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { AxiosError } from "axios";
import type { Invoice, InvoiceItem, InvoiceStatus } from "../../types";
import {
  INVOICE_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "../../core/config/constant";
import { invoiceService } from "../../core/services/invoice.service";

const { Title, Text } = Typography;

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  pending: "gold",
  paid: "blue",
  shipped: "cyan",
  completed: "green",
  cancelled: "red",
};

const ALL_STATUSES: InvoiceStatus[] = [
  "pending",
  "paid",
  "shipped",
  "completed",
  "cancelled",
];

const formatCurrency = (amount: number) =>
  `${Number(amount || 0).toLocaleString("vi-VN")} đ`;

const formatDateTime = (iso?: string) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("vi-VN");
};

// Phụ trách: Quang
const ManageInvoice: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | undefined>(
    undefined
  );
  const [searchText, setSearchText] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await invoiceService.getAll({
        status: statusFilter,
        search: searchText.trim() || undefined,
      });
      setInvoices(res.data?.invoices || []);
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể tải danh sách hóa đơn"
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchText]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const handleStatusChange = async (
    invoiceId: string,
    nextStatus: InvoiceStatus
  ) => {
    setUpdatingId(invoiceId);
    try {
      const res = await invoiceService.updateStatus(invoiceId, nextStatus);
      const updated = res.data?.invoice;
      setInvoices((prev) =>
        prev.map((inv) => (inv._id === invoiceId && updated ? updated : inv))
      );
      if (selectedInvoice?._id === invoiceId && updated) {
        setSelectedInvoice(updated);
      }
      message.success(res.data?.message || "Cập nhật trạng thái thành công");
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể cập nhật trạng thái hóa đơn"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const columns: ColumnsType<Invoice> = [
    {
      title: "Mã đơn",
      dataIndex: "_id",
      key: "_id",
      width: 120,
      render: (id: string) => <Text code>{id.slice(-8).toUpperCase()}</Text>,
    },
    {
      title: "Khách hàng",
      key: "customer",
      render: (_, record) => (
        <div>
          <div className="fw-semibold">{record.user?.name || "-"}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.user?.email}
          </Text>
        </div>
      ),
    },
    {
      title: "SĐT / Địa chỉ",
      key: "contact",
      render: (_, record) => (
        <div>
          <div>{record.phoneNumber}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.address}
          </Text>
        </div>
      ),
    },
    {
      title: "Thanh toán",
      dataIndex: "paymentMethod",
      key: "paymentMethod",
      width: 120,
      render: (method: Invoice["paymentMethod"]) => (
        <Tag color={method === "stripe" ? "purple" : "default"}>
          {method.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: "Tổng tiền",
      dataIndex: "totalAmount",
      key: "totalAmount",
      width: 140,
      render: (amount: number) => (
        <Text strong>{formatCurrency(amount)}</Text>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 190,
      render: (status: InvoiceStatus, record) => (
        <Select<InvoiceStatus>
          value={status}
          style={{ width: 165 }}
          loading={updatingId === record._id}
          disabled={status === "cancelled" || updatingId === record._id}
          onChange={(val) => handleStatusChange(record._id, val)}
          options={ALL_STATUSES.map((s) => ({
            value: s,
            label: (
              <Tag color={STATUS_COLORS[s]} style={{ marginRight: 0 }}>
                {INVOICE_STATUS_LABELS[s]}
              </Tag>
            ),
          }))}
        />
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
      width: 110,
      render: (_, record) => (
        <Button size="small" onClick={() => setSelectedInvoice(record)}>
          Chi tiết
        </Button>
      ),
    },
  ];

  const itemColumns: ColumnsType<InvoiceItem> = [
    {
      title: "Sản phẩm",
      key: "product",
      render: (_, item) => (
        <Space>
          {item.product.image && (
            <img
              src={item.product.image}
              alt={item.product.name}
              style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 4 }}
            />
          )}
          <span>{item.product.name}</span>
        </Space>
      ),
    },
    {
      title: "Size",
      dataIndex: "size",
      key: "size",
      width: 80,
    },
    {
      title: "Đơn giá",
      key: "price",
      width: 130,
      render: (_, item) => formatCurrency(item.product.price),
    },
    {
      title: "SL",
      dataIndex: "quantity",
      key: "quantity",
      width: 70,
    },
    {
      title: "Thành tiền",
      key: "subtotal",
      width: 140,
      render: (_, item) => (
        <Text strong>{formatCurrency(item.product.price * item.quantity)}</Text>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <Title level={4} style={{ margin: 0 }}>
          Quản lý hóa đơn
        </Title>
        <Space wrap>
          <Input.Search
            placeholder="Tìm theo tên, email, SĐT, mã đơn..."
            allowClear
            style={{ width: 260 }}
            onSearch={(val) => setSearchText(val)}
            onChange={(e) => {
              if (!e.target.value) setSearchText("");
            }}
          />
          <Select<InvoiceStatus>
            allowClear
            placeholder="Lọc trạng thái"
            style={{ width: 170 }}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={ALL_STATUSES.map((s) => ({
              value: s,
              label: INVOICE_STATUS_LABELS[s],
            }))}
          />
          <Button onClick={fetchInvoices} loading={loading}>
            Làm mới
          </Button>
        </Space>
      </div>

      <Table<Invoice>
        rowKey="_id"
        columns={columns}
        dataSource={invoices}
        loading={loading}
        scroll={{ x: 960 }}
        pagination={{ pageSize: 10, showSizeChanger: false }}
      />

      <Modal
        open={Boolean(selectedInvoice)}
        title={
          selectedInvoice
            ? `Chi tiết hóa đơn #${selectedInvoice._id.slice(-8).toUpperCase()}`
            : ""
        }
        onCancel={() => setSelectedInvoice(null)}
        footer={[
          <Button key="close" onClick={() => setSelectedInvoice(null)}>
            Đóng
          </Button>,
        ]}
        width={760}
      >
        {selectedInvoice && (
          <>
            <Descriptions bordered size="small" column={2} className="mb-3">
              <Descriptions.Item label="Khách hàng">
                {selectedInvoice.user?.name}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {selectedInvoice.user?.email}
              </Descriptions.Item>
              <Descriptions.Item label="Số điện thoại">
                {selectedInvoice.phoneNumber}
              </Descriptions.Item>
              <Descriptions.Item label="Phương thức">
                {PAYMENT_METHOD_LABELS[selectedInvoice.paymentMethod]}
              </Descriptions.Item>
              <Descriptions.Item label="Địa chỉ giao hàng" span={2}>
                {selectedInvoice.address}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag color={STATUS_COLORS[selectedInvoice.status]}>
                  {INVOICE_STATUS_LABELS[selectedInvoice.status]}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Ngày đặt">
                {formatDateTime(selectedInvoice.createdAt)}
              </Descriptions.Item>
            </Descriptions>

            <Table<InvoiceItem>
              rowKey={(item) => `${item.product.id}-${item.size}`}
              columns={itemColumns}
              dataSource={selectedInvoice.items}
              pagination={false}
              size="small"
            />

            <div className="text-end mt-3">
              <Text strong style={{ fontSize: 16 }}>
                Tổng cộng: {formatCurrency(selectedInvoice.totalAmount)}
              </Text>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default ManageInvoice;
