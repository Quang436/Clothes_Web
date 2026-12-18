import ReportPanel from "./Report";
import React, { useCallback, useEffect, useState } from "react";
import { Button, Empty, Spin, Table, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { AxiosError } from "axios";
import {
  Package,
  RefreshCw,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AdminStats, InvoiceStatus } from "../../types";
import { INVOICE_STATUS_LABELS } from "../../core/config/constant";
import { statsService } from "../../core/services/stats.service";

const { Text } = Typography;

// Bảng màu trầm tối giản đồng bộ với phong cách FASCO
const STATUS_COLORS: Record<InvoiceStatus, string> = {
  confirmed: "#46766a",
  pending: "#b45309",
  paid: "#171717",
  shipped: "#525252",
  completed: "#15803d",
  cancelled: "#b91c1c",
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

// Phụ trách: Dương (đồng bộ phong cách tối giản FASCO)
const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await statsService.getAdminStats();
      setStats(res.data);
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể tải dữ liệu thống kê"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const statusChartData = ALL_STATUSES.map((status) => ({
    status,
    name: INVOICE_STATUS_LABELS[status],
    count: stats?.ordersByStatus?.[status] ?? 0,
    color: STATUS_COLORS[status],
  }));

  const pieData = statusChartData.filter((d) => d.count > 0);
  const topProducts = stats?.topProducts ?? [];

  const totalOrders =
    stats?.totalOrders ??
    statusChartData.reduce((sum, item) => sum + item.count, 0);

  const kpiCards = [
    {
      label: "Tổng doanh thu",
      sub: "Đơn đã thanh toán / hoàn thành",
      value: formatCurrency(stats?.totalRevenue ?? 0),
      icon: Wallet,
    },
    {
      label: "Tổng đơn hàng",
      sub: "Tất cả đơn trong hệ thống",
      value: String(totalOrders),
      icon: ShoppingBag,
    },
    {
      label: "Sản phẩm đang bán",
      sub: "Chưa tính sản phẩm đã ẩn",
      value: String(stats?.totalProducts ?? 0),
      icon: Package,
    },
    {
      label: "Khách hàng",
      sub: "Tài khoản đang hoạt động",
      value: String(stats?.totalUsers ?? 0),
      icon: Users,
    },
  ];

  const topProductColumns: ColumnsType<AdminStats["topProducts"][number]> = [
    {
      title: "#",
      key: "rank",
      width: 52,
      render: (_, __, idx) => (
        <span className="tw-inline-flex tw-size-6 tw-items-center tw-justify-center tw-rounded tw-bg-secondary tw-text-xs tw-font-medium tw-text-foreground">
          {idx + 1}
        </span>
      ),
    },
    {
      title: "Sản phẩm",
      dataIndex: "name",
      key: "name",
      render: (name: string) => (
        <span className="tw-font-medium tw-text-foreground">{name}</span>
      ),
    },
    {
      title: "Đã bán",
      dataIndex: "totalSold",
      key: "totalSold",
      width: 100,
      render: (val: number) => <Text strong>{val}</Text>,
    },
    {
      title: "Doanh thu",
      dataIndex: "revenue",
      key: "revenue",
      width: 150,
      render: (val: number) => (
        <span className="tw-font-medium tw-text-black">
          {formatCurrency(val)}
        </span>
      ),
    },
  ];

  return (
    <div className="tw-space-y-8">
      {/* Header */}
      <div className="tw-flex tw-flex-wrap tw-items-end tw-justify-between tw-gap-4">
        <div>
          <p className="store-label tw-mb-1.5 tw-text-muted-foreground">
            Tổng quan kinh doanh
          </p>
          <h1
            className="store-heading"
            style={{ fontSize: "clamp(1.65rem, 2.4vw, 2.15rem)" }}
          >
            Dashboard thống kê
          </h1>
        </div>
        <Button
          onClick={fetchStats}
          loading={loading}
          icon={<RefreshCw size={14} strokeWidth={1.6} />}
        >
          Làm mới
        </Button>
      </div>

      {stats && <ReportPanel refresh={stats} />}
      {loading && !stats ? (
        <div className="tw-flex tw-items-center tw-justify-center tw-rounded-md tw-border tw-border-border tw-bg-background tw-py-24">
          <Spin size="large" tip="Đang tải thống kê..." />
        </div>
      ) : (
        <>
          {/* 4 KPI Cards */}
          <div className="tw-grid tw-gap-4 sm:tw-grid-cols-2 xl:tw-grid-cols-4">
            {kpiCards.map(({ label, sub, value, icon: Icon }) => (
              <div
                key={label}
                className="tw-rounded-md tw-border tw-border-border tw-bg-background tw-p-5 tw-transition-colors hover:tw-border-neutral-400"
              >
                <div className="tw-mb-4 tw-flex tw-items-center tw-justify-between">
                  <span className="store-label tw-text-muted-foreground">
                    {label}
                  </span>
                  <span className="tw-inline-flex tw-size-9 tw-items-center tw-justify-center tw-rounded-md tw-bg-secondary tw-text-foreground">
                    <Icon size={17} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                </div>
                <p className="tw-mb-1 tw-text-2xl tw-font-semibold tw-tracking-tight tw-text-black">
                  {value}
                </p>
                <p className="tw-mb-0 tw-text-xs tw-text-muted-foreground">
                  {sub}
                </p>
              </div>
            ))}
          </div>

          {/* Charts Row */}
          <div className="tw-grid tw-gap-6 lg:tw-grid-cols-12">
            <div className="tw-rounded-md tw-border tw-border-border tw-bg-background tw-p-6 lg:tw-col-span-7">
              <div className="tw-mb-5">
                <p className="store-label tw-mb-1 tw-text-muted-foreground">
                  Phân bố trạng thái
                </p>
                <h2 className="store-subheading">Số đơn hàng theo trạng thái</h2>
              </div>
              <div style={{ width: "100%", height: 290 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#efefef" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12, fill: "#525252" }}
                      axisLine={{ stroke: "#e5e5e5" }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: "#525252" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 6,
                        border: "1px solid #e5e5e5",
                        fontSize: 13,
                      }}
                    />
                    <Bar dataKey="count" name="Số đơn" radius={[4, 4, 0, 0]} maxBarSize={44}>
                      {statusChartData.map((entry) => (
                        <Cell key={entry.status} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="tw-rounded-md tw-border tw-border-border tw-bg-background tw-p-6 lg:tw-col-span-5">
              <div className="tw-mb-5">
                <p className="store-label tw-mb-1 tw-text-muted-foreground">
                  Cơ cấu đơn hàng
                </p>
                <h2 className="store-subheading">Tỷ lệ trạng thái</h2>
              </div>
              {pieData.length === 0 ? (
                <div className="tw-py-12">
                  <Empty description="Chưa có dữ liệu đơn hàng" />
                </div>
              ) : (
                <>
                  <div style={{ width: "100%", height: 230 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="count"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={88}
                          paddingAngle={2}
                        >
                          {pieData.map((entry) => (
                            <Cell key={entry.status} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            borderRadius: 6,
                            border: "1px solid #e5e5e5",
                            fontSize: 13,
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="tw-mt-3 tw-flex tw-flex-wrap tw-justify-center tw-gap-x-4 tw-gap-y-2">
                    {pieData.map((entry) => (
                      <div
                        key={entry.status}
                        className="tw-inline-flex tw-items-center tw-gap-1.5 tw-text-xs tw-text-muted-foreground"
                      >
                        <span
                          className="tw-inline-block tw-size-2.5 tw-rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                        <span>
                          {entry.name} ({entry.count})
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Top Products */}
          <div className="tw-rounded-md tw-border tw-border-border tw-bg-background tw-p-6">
            <div className="tw-mb-5">
              <p className="store-label tw-mb-1 tw-text-muted-foreground">
                Hiệu suất bán hàng
              </p>
              <h2 className="store-subheading">Top 5 sản phẩm bán chạy</h2>
            </div>

            {topProducts.length === 0 ? (
              <div className="tw-py-10">
                <Empty description="Chưa có sản phẩm nào được bán" />
              </div>
            ) : (
              <div className="tw-grid tw-gap-6 lg:tw-grid-cols-12">
                <div className="lg:tw-col-span-6" style={{ height: 270 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topProducts} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#efefef" />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fontSize: 12, fill: "#525252" }}
                        axisLine={{ stroke: "#e5e5e5" }}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={150}
                        tick={{ fontSize: 12, fill: "#262626" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 6,
                          border: "1px solid #e5e5e5",
                          fontSize: 13,
                        }}
                      />
                      <Bar
                        dataKey="totalSold"
                        name="Số lượng đã bán"
                        fill="#111111"
                        radius={[0, 4, 4, 0]}
                        maxBarSize={28}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="lg:tw-col-span-6">
                  <Table
                    rowKey="productId"
                    columns={topProductColumns}
                    dataSource={topProducts}
                    pagination={false}
                    size="small"
                  />
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
