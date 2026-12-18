import Tracking from "./Tracking";
import { useState } from "react";
import { isAxiosError } from "axios";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { PAYMENT_METHOD_LABELS } from "@/core/config/constant";
import { invoiceService } from "@/core/services/invoice.service";
import type { Invoice } from "@/types";
import OrderItems from "./OrderItems";
import OrderStatus from "./OrderStatus";

interface OrderDetailsProps {
  invoice: Invoice;
  onClose: () => void;
  onCancelled: () => void;
}

export default function OrderDetails({ invoice, onClose, onCancelled }: OrderDetailsProps) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function cancel() {
    if (busy || invoice.status !== "pending") return;
    setBusy(true);
    setError("");
    try {
      await invoiceService.cancel(invoice._id);
      onCancelled();
    } catch (err) {
      const response = isAxiosError(err) ? err.response : undefined;
      setError(response && response.status < 500 && typeof response.data?.error === "string"
        ? response.data.error
        : "Chưa thể hủy đơn hàng. Vui lòng thử lại.");
      setBusy(false);
    }
  }

  return (
    <Sheet open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <SheetContent className="tw-w-full tw-overflow-y-auto tw-font-sans tw-text-foreground sm:tw-max-w-lg sm:tw-p-8">
        <SheetTitle className="store-subheading tw-mb-2 tw-pr-8 tw-text-2xl">Chi tiết đơn hàng</SheetTitle>
        <SheetDescription className="tw-mb-4 tw-break-all">Mã đơn #{invoice._id}</SheetDescription>
        <OrderStatus invoice={invoice} />
        <Tracking invoice={invoice}/>
        <div className="tw-my-6 tw-border-y tw-py-6">
          <OrderItems
            items={invoice.items}
            total={invoice.totalAmount}
            subtotal={invoice.subtotal}
            discountAmount={invoice.discountAmount}
            couponCode={invoice.couponCode}
          />
        </div>
        <section className="tw-space-y-2 tw-break-words tw-text-sm tw-leading-6">
          <h3 className="store-subheading">Thông tin nhận hàng</h3>
          <p className="tw-mb-0">{invoice.recipientName || invoice.user.name} · {invoice.phoneNumber}</p>
          <p className="tw-mb-0">{invoice.address}</p>
          <p className="tw-mb-0 tw-text-muted-foreground">{PAYMENT_METHOD_LABELS[invoice.paymentMethod]}</p>
          {invoice.createdAt && (
            <p className="tw-mb-0 tw-text-muted-foreground">
              Đặt lúc {new Date(invoice.createdAt).toLocaleString("vi-VN")}
            </p>
          )}
        </section>
        {invoice.status === "pending" && (
          <div className="tw-mt-7 tw-grid tw-gap-3">
            {confirming ? (
              <div className="tw-rounded-md tw-bg-secondary tw-p-4 tw-text-sm">
                <p className="tw-font-medium">Bạn muốn hủy đơn hàng này?</p>
                {error && <p role="alert" className="tw-text-destructive">{error}</p>}
                <div className="tw-flex tw-flex-wrap tw-gap-2">
                  <Button variant="outline" disabled={busy} onClick={() => { setConfirming(false); setError(""); }}>
                    Giữ đơn
                  </Button>
                  <Button variant="destructive" disabled={busy} onClick={cancel}>
                    {busy ? "Đang hủy…" : "Xác nhận hủy"}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {invoice.paymentMethod === "stripe" && (
                  <Button asChild variant="store" size="lg" className="tw-h-12">
                    <Link to={"/checkout?payment=" + invoice._id}>Tiếp tục thanh toán</Link>
                  </Button>
                )}
                <Button variant="outline" size="lg" onClick={() => setConfirming(true)}>Hủy đơn hàng</Button>
              </>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
