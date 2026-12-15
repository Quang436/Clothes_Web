import { CircleCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import PriceDisplay from "@/components/shared/PriceDisplay";
import type { Invoice } from "@/types";

export default function CheckoutSuccess({ invoice }: { invoice: Invoice }) {
  const cod = invoice.paymentMethod === "cod";
  return (
    <section role="status" className="tw-mx-auto tw-max-w-xl tw-py-12 tw-text-center md:tw-py-20">
      <CircleCheck size={54} strokeWidth={1.25} aria-hidden="true" className="tw-mb-6" />
      <h1 className="store-heading">{cod ? "Đặt hàng thành công" : "Thanh toán thành công"}</h1>
      <p className="tw-mb-2 tw-mt-5 tw-break-words tw-text-sm tw-text-muted-foreground">Mã đơn hàng #{invoice._id}</p>
      <p>{cod ? "Thanh toán khi nhận hàng" : "Đã thanh toán qua Stripe"} · <PriceDisplay amount={invoice.totalAmount} /></p>
      <div className="tw-mt-8 tw-flex tw-flex-wrap tw-justify-center tw-gap-3">
        <Button asChild variant="store" size="lg"><Link to={"/my-invoices?order=" + invoice._id}>Xem đơn hàng</Link></Button>
        <Button asChild variant="outline" size="lg" className="tw-text-black"><Link to="/shop">Tiếp tục mua sắm</Link></Button>
      </div>
    </section>
  );
}
