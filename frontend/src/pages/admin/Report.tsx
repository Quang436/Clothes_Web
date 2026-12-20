import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, Button, Space, Alert, message, DatePicker, Select, Spin } from "antd";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import api from "@/core/config/api";
import { low } from "./Tools";
import type { Product } from "@/types";

type Point = { name: string; value: number };
const axisAmount = new Intl.NumberFormat("vi-VN", {
  notation: "compact",
  maximumFractionDigits: 2,
});
function periodLabel(period: string) {
  const [year, month, day] = period.split("-");
  if (day) return day + "/" + month;
  return month ? month + "/" + year : year;
}
type Report = {
  total: number;
  current: number;
  previous: number;
  month: string;
  prev: string;
  count: number;
  cancelled: number;
  series: Point[];
  clients: Point[];
  items: Point[];
};
const money = (n: number) => n.toLocaleString("vi-VN") + " ₫";
export default function ReportPanel({refresh}:{refresh: object}) {
  const [filter, set] = useState({ from: "", to: "", group: "day" });
  const [data, show] = useState<Report>();
  const [alerts, warn] = useState<Product[]>([]);
  useEffect(() => {
    const c = new AbortController();
    api
      .get<Product[]>("/store/inventory", { signal: c.signal })
      .then((r) => warn(r.data.filter((p) => !p.isDeleted && low(p))))
      .catch(() => {});
    return () => c.abort();
  }, [refresh]);
  useEffect(() => {
    const c = new AbortController();
    show(undefined);
    api
      .get("/store/report", { params: filter, signal: c.signal })
      .then((r) => show(r.data))
      .catch(() => {
        if (!c.signal.aborted) message.error("Không tải được báo cáo");
      });
    return () => c.abort();
  }, [filter,refresh]);
  async function download() {
    try {
      const r = await api.get("/store/report", {
        params: { ...filter, excel: 1 },
        responseType: "blob",
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(r.data);
      a.download = "bao-cao.xlsx";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch {
      message.error("Không tải được Excel");
    }
  }
  return (
    <Card title="Báo cáo doanh thu">
      {!!alerts.length && (
        <Alert
          type="warning"
          showIcon
          message={
            <Link to="/admin/tools">{alerts.length} sản phẩm có tồn kho thấp · Kiểm tra kho</Link>
          }
        />
      )}
      <Space className="tw-my-4" wrap>
        <DatePicker.RangePicker
          placeholder={["Từ ngày", "Đến ngày"]}
          onChange={(_, v) => set({ ...filter, from: v[0], to: v[1] })}
        />
        <Select
          value={filter.group}
          onChange={(group) => set({ ...filter, group })}
          options={[
            { value: "day", label: "Theo ngày" },
            { value: "month", label: "Theo tháng" },
            { value: "year", label: "Theo năm" },
          ]}
        />
        <Button onClick={download}>Xuất Excel</Button>
      </Space>
      {!data ? (
        <Spin />
      ) : (
        <>
          <p>
            <strong>{money(data.total)}</strong> · {data.count} đơn · Tỷ lệ hủy{" "}
            {data.count ? ((100 * data.cancelled) / data.count).toFixed(1) : 0}%
          </p>
          <p>
            Tháng {data.month} · {money(data.current)} so với {money(data.previous)} tháng trước{" "}
            {data.previous > 0 && "(" + ((data.current / data.previous - 1) * 100).toFixed(1) + "%)"}
          </p>
          <ResponsiveContainer height={220} width="100%">
            <BarChart data={data.series}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                tickFormatter={periodLabel}
                minTickGap={20}
                interval="preserveStartEnd"
              />
              <YAxis width={72} tick={{ fontSize: 12 }} tickFormatter={axisAmount.format} />
              <Tooltip formatter={(n) => money(Number(n))} />
              <Bar name="Doanh thu" dataKey="value" fill="#81563b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="tw-grid tw-gap-5 lg:tw-grid-cols-2">
            {[data.clients, data.items].map((rows, i) => (
              <div key={i}>
                <strong>{i ? "5 sản phẩm bán chạy" : "5 khách hàng mua nhiều nhất"}</strong>
                {rows.map((p, n) => (
                  <div key={n} className="tw-flex tw-justify-between tw-gap-3 tw-border-b tw-py-2">
                    <span>{p.name}</span>
                    <span>{i ? p.value : money(p.value)}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <small>
            Tính theo ngày đặt (giờ Việt Nam), gồm đơn đã thanh toán, đang giao và hoàn thành.
          </small>
        </>
      )}
    </Card>
  );
}
