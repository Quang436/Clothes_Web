import Tracking from "@/components/features/order/Tracking";
import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Descriptions,
  Grid,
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
import { Eye, RefreshCw } from "lucide-react";
import type { Invoice, InvoiceItem, InvoiceStatus } from "../../types";
import {
  INVOICE_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "../../core/config/constant";
import { invoiceService } from "../../core/services/invoice.service";
import { resolveImageUrl } from "../../core/config/api";

const { Text } = Typography;

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  confirmed: "#46766a",
  pending: "orange",
  paid: "default",
  shipped: "processing",
  completed: "green",
  cancelled: "red",
};

const ALL_STATUSES: InvoiceStatus[] = [
  "pending",
  "confirmed",
  "paid",
  "shipped",
  "completed",
  "cancelled",
];

const formatCurrency = (amount: number) =>
  `${Number(amount || 0).toLocaleString("vi-VN")} ₫`;

const formatDateTime = (iso?: string) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("vi-VN");
};

// Phụ trách: Quang (đồng bộ phong cách tối giản FASCO)
const ManageInvoice: React.FC = () => {
  const { md } = Grid.useBreakpoint();
  const detailColumns = md ? 2 : 1;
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
      width: 118,
      render: (id: string) => (
        <span className="tw-rounded tw-bg-secondary tw-px-2 tw-py-1 tw-font-mono tw-text-xs tw-text-foreground">
          #{id.slice(-8).toUpperCase()}
        </span>
      ),
    },
    {
      title: "Khách hàng",
      key: "customer",
      render: (_, record) => (
        <div>
          <div className="tw-font-medium tw-text-foreground">
            {record.user?.name || "-"}
          </div>
          <div className="tw-text-xs tw-text-muted-foreground">
            {record.user?.email}
          </div>
        </div>
      ),
    },
    {
      title: "Liên hệ / Địa chỉ",
      key: "contact",
      render: (_, record) => (
        <div>
          <div className="tw-text-sm tw-text-foreground">
            {record.phoneNumber}
          </div>
          <div className="tw-text-xs tw-text-muted-foreground">
            {record.address}
          </div>
        </div>
      ),
    },
    {
      title: "Thanh toán",
      dataIndex: "paymentMethod",
      key: "paymentMethod",
      width: 115,
      render: (method: Invoice["paymentMethod"]) => (
        <Tag
          bordered={false}
          className={
            method === "stripe"
              ? "tw-bg-black tw-text-white"
              : "tw-bg-secondary tw-text-foreground"
          }
        >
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
        <span className="tw-font-medium tw-text-black">
          {formatCurrency(amount)}
        </span>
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
          disabled={status === "completed" || status === "cancelled" || updatingId === record._id}
          onChange={(val) => handleStatusChange(record._id, val)}
          options={ALL_STATUSES.filter(s=>s===status || ({pending:record.paymentMethod==="stripe"?["cancelled"]:["confirmed","paid","cancelled"],confirmed:["paid","shipped","cancelled"],paid:["shipped"],shipped:["completed"],completed:[],cancelled:[]} as Record<InvoiceStatus,string[]>)[status].includes(s)).map((s) => ({
            value: s,
            label: (
              <Tag
                bordered={false}
                color={STATUS_COLORS[s]}
                style={{ marginRight: 0 }}
              >
                {INVOICE_STATUS_LABELS[s]}
              </Tag>
            ),
          }))}
        />
      ),
    },
    {
      title: "Ngày đặt",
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
      width: 115,
      render: (_, record) => (
        <Button
          size="small"
          icon={<Eye size={13} strokeWidth={1.6} />}
          onClick={() => setSelectedInvoice(record)}
        >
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
              src={resolveImageUrl(item.product.image)}
              alt={item.product.name}
              className="tw-size-10 tw-rounded tw-border tw-border-border tw-object-cover"
            />
          )}
          <span className="tw-font-medium tw-text-foreground">
            {item.product.name}
          </span>
        </Space>
      ),
    },
    {
      title: "Size",
      dataIndex: "size",
      key: "size",
      width: 75,
      render: (size: string) => (
        <span className="tw-inline-flex tw-min-w-6 tw-items-center tw-justify-center tw-rounded tw-border tw-border-border tw-px-1.5 tw-py-0.5 tw-text-xs">
          {size}
        </span>
      ),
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
      width: 65,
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
    <div className="tw-space-y-6">
      <div className="tw-flex tw-flex-wrap tw-items-end tw-justify-between tw-gap-4">
        <div>
          <p className="store-label tw-mb-1.5 tw-text-muted-foreground">
            Đơn hàng · {invoices.length} hóa đơn
          </p>
          <h1
            className="store-heading"
            style={{ fontSize: "clamp(1.65rem, 2.4vw, 2.15rem)" }}
          >
            Quản lý hóa đơn
          </h1>
        </div>

        <Button
          icon={<RefreshCw size={14} strokeWidth={1.6} />}
          onClick={fetchInvoices}
          loading={loading}
        >
          Làm mới
        </Button>
      </div>

      <div className="tw-rounded-md tw-border tw-border-border tw-bg-background tw-p-5">
        <div className="tw-mb-5 tw-flex tw-flex-wrap tw-items-center tw-gap-3">
          <Input.Search
            placeholder="Tìm theo tên, email, SĐT, mã đơn..."
            allowClear
            style={{ width: 290 }}
            onSearch={(val) => setSearchText(val)}
            onChange={(e) => {
              if (!e.target.value) setSearchText("");
            }}
          />
          <Select<InvoiceStatus>
            allowClear
            placeholder="Lọc theo trạng thái"
            style={{ width: 190 }}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={ALL_STATUSES.map((s) => ({
              value: s,
              label: INVOICE_STATUS_LABELS[s],
            }))}
          />
        </div>

        <Table<Invoice>
          rowKey="_id"
          columns={columns}
          dataSource={invoices}
          loading={loading}
          scroll={{ x: 960 }}
          pagination={{ pageSize: 10, showSizeChanger: false }}
        />
      </div>

      <Modal
        open={Boolean(selectedInvoice)}
        title={
          selectedInvoice ? (
            <div>
              <span className="store-label tw-block tw-text-muted-foreground">
                Chi tiết đơn hàng
              </span>
              <span className="store-subheading tw-text-xl">
                Hóa đơn #{selectedInvoice._id.slice(-8).toUpperCase()}
              </span>
            </div>
          ) : (
            ""
          )
        }
        onCancel={() => setSelectedInvoice(null)}
        footer={[
          <Button key="close" type="primary" onClick={() => setSelectedInvoice(null)}>
            Đóng
          </Button>,
        ]}
        width={760}
      >
        {selectedInvoice && (
          <div className="tw-mt-4 tw-space-y-4">
            <Descriptions
              bordered
              size="small"
              column={detailColumns}
              layout={md ? "horizontal" : "vertical"}
              styles={{ content: { overflowWrap: "anywhere" } }}
            >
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
              <Descriptions.Item label="Địa chỉ giao hàng" span={detailColumns}>
                {selectedInvoice.address}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag bordered={false} color={STATUS_COLORS[selectedInvoice.status]}>
                  {INVOICE_STATUS_LABELS[selectedInvoice.status]}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Ngày đặt">
                {formatDateTime(selectedInvoice.createdAt)}
              </Descriptions.Item>
            </Descriptions>

            <Tracking key={selectedInvoice._id} admin invoice={selectedInvoice}/>
            <Table<InvoiceItem>
              rowKey={(item) => `${item.product.id}-${item.size}`}
              columns={itemColumns}
              scroll={{ x: 600 }}
              dataSource={selectedInvoice.items}
              pagination={false}
              size="small"
            />

            <div className="tw-space-y-1.5 tw-border-t tw-border-border tw-pt-4 tw-text-right">
              {(selectedInvoice.discountAmount ?? 0) > 0 && (
                <>
                  <div className="tw-text-sm tw-text-muted-foreground">
                    Tạm tính:{" "}
                    {formatCurrency(
                      selectedInvoice.subtotal ??
                        selectedInvoice.totalAmount + (selectedInvoice.discountAmount || 0)
                    )}
                  </div>
                  <div className="tw-text-sm tw-text-emerald-700">
                    Giảm giá ({selectedInvoice.couponCode}): -
                    {formatCurrency(selectedInvoice.discountAmount || 0)}
                  </div>
                </>
              )}
              <div>
                <span className="tw-mr-3 tw-text-sm tw-text-muted-foreground">
                  Tổng thanh toán:
                </span>
                <span className="tw-text-lg tw-font-semibold tw-text-black">
                  {formatCurrency(selectedInvoice.totalAmount)}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageInvoice;
