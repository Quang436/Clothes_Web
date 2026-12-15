import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  Empty,
  Row,
  Spin,
  Statistic,
  Table,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { AxiosError } from "axios";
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

const { Title, Text } = Typography;

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  pending: "#faad14",
  paid: "#1677ff",
  shipped: "#13c2c2",
  completed: "#52c41a",
  cancelled: "#ff4d4f",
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

// Phụ trách: Dương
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

  const topProductColumns: ColumnsType<AdminStats["topProducts"][number]> = [
    {
      title: "#",
      key: "rank",
      width: 56,
      render: (_, __, idx) => <Text strong>{idx + 1}</Text>,
    },
    {
      title: "Tên sản phẩm",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Đã bán",
      dataIndex: "totalSold",
      key: "totalSold",
      width: 110,
      render: (val: number) => <Text strong>{val}</Text>,
    },
    {
      title: "Doanh thu",
      dataIndex: "revenue",
      key: "revenue",
      width: 160,
      render: (val: number) => <Text strong>{formatCurrency(val)}</Text>,
    },
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <Title level={4} style={{ margin: 0 }}>
          Dashboard thống kê
        </Title>
        <Button onClick={fetchStats} loading={loading}>
          Làm mới
        </Button>
      </div>

      {loading && !stats ? (
        <div className="text-center py-5">
          <Spin size="large" tip="Đang tải thống kê..." />
        </div>
      ) : (
        <>
          <Row gutter={[16, 16]} className="mb-4">
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Tổng doanh thu (đã thanh toán)"
                  value={stats?.totalRevenue ?? 0}
                  formatter={(v) => formatCurrency(Number(v))}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic title="Tổng số đơn hàng" value={totalOrders} />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Sản phẩm đang bán"
                  value={stats?.totalProducts ?? 0}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Khách hàng"
                  value={stats?.totalUsers ?? 0}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} className="mb-4">
            <Col xs={24} lg={14}>
              <Card title="Số đơn hàng theo trạng thái">
                <div style={{ width: "100%", height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statusChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" name="Số đơn" radius={[4, 4, 0, 0]}>
                        {statusChartData.map((entry) => (
                          <Cell key={entry.status} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </Col>

            <Col xs={24} lg={10}>
              <Card title="Tỷ lệ trạng thái đơn hàng">
                {pieData.length === 0 ? (
                  <Empty description="Chưa có dữ liệu đơn hàng" />
                ) : (
                  <div style={{ width: "100%", height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="count"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={95}
                          label
                        >
                          {pieData.map((entry) => (
                            <Cell key={entry.status} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          <Card title="Top 5 sản phẩm bán chạy">
            {topProducts.length === 0 ? (
              <Empty description="Chưa có sản phẩm nào được bán" />
            ) : (
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                  <div style={{ width: "100%", height: 280 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={topProducts} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" allowDecimals={false} />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={150}
                          tick={{ fontSize: 12 }}
                        />
                        <Tooltip />
                        <Bar
                          dataKey="totalSold"
                          name="Số lượng đã bán"
                          fill="#1677ff"
                          radius={[0, 4, 4, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Col>
                <Col xs={24} lg={12}>
                  <Table
                    rowKey="productId"
                    columns={topProductColumns}
                    dataSource={topProducts}
                    pagination={false}
                    size="small"
                  />
                </Col>
              </Row>
            )}
          </Card>
        </>
      )}
    </div>
  );
};

export default Dashboard;
