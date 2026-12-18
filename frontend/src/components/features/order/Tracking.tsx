import { useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Timeline, Button, message } from "antd";
import type { Invoice } from "@/types";
import api from "@/core/config/api";
import { INVOICE_STATUS_LABELS as labels } from "@/core/config/constant";

export const returnLabels = {
  requested: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Từ chối",
  resolved: "Đã xử lý",
};
const date = (v?: string) => (v ? new Date(v).toLocaleString("vi-VN") : "");
const price = (n: number) => n.toLocaleString("vi-VN") + " ₫";
function printOrder(o: Invoice) {
  const w = window.open("", "_blank");
  if (!w) return message.warning("Hãy cho phép cửa sổ in.");
  w.document.title = "Hoa-don-" + o._id;
  w.document.body.style.cssText = "font:15px/1.65 Arial;color:#30261e;margin:40px";
  const root = createRoot(w.document.body.appendChild(w.document.createElement("main")));
  flushSync(() =>
    root.render(
      <>
        <h1>Clothes Web</h1>
        <h2>Hóa đơn #{o._id}</h2>
        <p>
          {date(o.createdAt)} · {labels[o.status]} · {o.paymentMethod.toUpperCase()}
        </p>
        <p>
          {o.recipientName || o.user.name} · {o.phoneNumber}
          <br />
          {o.address}
        </p>
        <hr />
        {o.items.map((i, k) => (
          <p key={k}>
            {i.product.name} · Cỡ {i.size} · {i.quantity} × {price(i.product.price)}{" "}
            <strong style={{ float: "right" }}>{price(i.quantity * i.product.price)}</strong>
          </p>
        ))}
        <hr />
        <p>Giảm giá {price(o.discountAmount || 0)}</p>
        <h2>Tổng cộng {price(o.totalAmount)}</h2>
      </>,
    ),
  );
  w.print();
}
export default function Tracking({ invoice: o, admin = false }: { invoice: Invoice; admin?: boolean }) {
  const [request, setRequest] = useState(o.returnRequest);
  const [busy, setBusy] = useState(false);
  const history = [...(o.history || [])];
  if (history[0]?.status !== "pending") history.unshift({ status: "pending", at: o.createdAt });
  if (history[history.length - 1]?.status !== o.status)
    history.push({ status: o.status, at: o.updatedAt });
  const paid =
    o.paidAt ||
    o.status === "paid" ||
    o.status === "completed" ||
    (o.paymentMethod === "stripe" && o.status === "shipped");
  return (
    <section className="tw-my-5 tw-text-sm">
      <div className="tw-mb-6 tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-2">
        <span>
          {paid
            ? "Đã thanh toán"
            : o.status === "cancelled"
              ? "Đã hủy"
              : o.paymentMethod === "cod"
                ? "Thanh toán khi nhận hàng"
                : "Chờ thanh toán"}
        </span>
        <Button onClick={() => printOrder(o)}>In / Lưu PDF</Button>
      </div>
      <Timeline
        items={history.map((h) => ({
          color: h.status === "cancelled" ? "red" : "#835735",
          children: (
            <>
              {labels[h.status]} <small>{date(h.at)}</small>
            </>
          ),
        }))}
      />
      {request?.status ? (
        <p>
          {request.kind === "exchange" ? "Đổi hàng" : "Trả hàng"} · {returnLabels[request.status]} ·{" "}
          {request.reason} {request.note}
        </p>
      ) : (
        !admin &&
        o.status === "completed" && (
          <details>
            <summary>Yêu cầu đổi hoặc trả hàng</summary>
            <form
              className="tw-mt-3 tw-grid tw-gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  setRequest(
                    (
                      await api.post("/store/returns/" + o._id, {
                        kind: e.currentTarget.kind.value,
                        reason: e.currentTarget.reason.value,
                      })
                    ).data,
                  );
                } catch {
                  message.error("Không gửi được yêu cầu. Hãy tải lại đơn.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              <select className="form-select" name="kind">
                <option value="exchange">Đổi hàng</option>
                <option value="return">Trả hàng</option>
              </select>
              <textarea
                className="form-control"
                name="reason"
                required
                maxLength={500}
                placeholder="Sản phẩm, kích cỡ và lý do"
              />
              <Button htmlType="submit" loading={busy}>
                Gửi yêu cầu
              </Button>
            </form>
          </details>
        )
      )}
    </section>
  );
}
