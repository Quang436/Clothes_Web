import { lazy, Suspense, useEffect, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { ArrowLeft, ArrowRight, LoaderCircle, TicketPercent, X } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import CheckoutSuccess from "@/components/features/checkout/CheckoutSuccess";
import DeliveryFields, { type DeliveryErrors } from "@/components/features/checkout/DeliveryFields";
import PaymentMethods from "@/components/features/checkout/PaymentMethods";
import OrderItems from "@/components/features/order/OrderItems";
import { useCart } from "@/context/CartContext";
import { useCartValidation } from "@/core/hooks/useCartValidation";
import { couponService } from "@/core/services/coupon.service";
import { invoiceService } from "@/core/services/invoice.service";
import { isValidPhone, normalizePhone } from "@/lib/phone";
import type { CouponValidationResponse, Invoice, PaymentMethod } from "@/types";

const CardCheckout = lazy(() => import("@/components/features/checkout/CardCheckout"));

export default function FormBuy() {
  const [params] = useSearchParams();
  const id = params.get("payment");
  if (id) {
    return (
      <Suspense fallback={<p role="status">Đang tải thanh toán…</p>}>
        <CardCheckout key={id} invoiceId={id} />
      </Suspense>
    );
  }
  return <CheckoutForm />;
}

function CheckoutForm() {
  const { items, totalAmount, clearCart } = useCart();
  const { status, hasIssue, canCheckout, retry } = useCartValidation();
  const navigate = useNavigate();
  const [method, setMethod] = useState<PaymentMethod>("cod");
  const [errors, setErrors] = useState<DeliveryErrors>({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState<Invoice>();

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidationResponse | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponError, setCouponError] = useState("");

  // Nếu giỏ hàng đổi tổng tiền, xóa trạng thái mã giảm giá cũ để khách áp lại đúng mức
  useEffect(() => {
    setAppliedCoupon(null);
    setCouponError("");
  }, [totalAmount]);

  const discountAmount = appliedCoupon?.discountAmount ?? 0;
  const finalTotal = Math.max(0, totalAmount - discountAmount);

  if (placed) return <CheckoutSuccess invoice={placed} />;
  if (!items.length) {
    return (
      <section className="tw-space-y-6 tw-py-16 tw-text-center">
        <h1 className="store-heading">Giỏ hàng trống</h1>
        <Button variant="store" asChild><Link to="/shop">Khám phá cửa hàng</Link></Button>
      </section>
    );
  }

  async function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError("Vui lòng nhập mã giảm giá.");
      return;
    }
    setCouponBusy(true);
    setCouponError("");
    try {
      const { data } = await couponService.validate({ code, subtotal: totalAmount });
      setAppliedCoupon(data);
      setCouponInput(data.coupon.code);
    } catch (err) {
      setAppliedCoupon(null);
      const response = isAxiosError(err) ? err.response : undefined;
      setCouponError(
        response && typeof response.data?.error === "string"
          ? response.data.error
          : "Không thể áp dụng mã giảm giá."
      );
    } finally {
      setCouponBusy(false);
    }
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  }

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canCheckout || submitting) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const recipientName = String(fields.get("recipientName") || "").trim();
    const phoneNumber = normalizePhone(String(fields.get("phoneNumber") || ""));
    const address = String(fields.get("address") || "").trim();
    const issues: DeliveryErrors = {};
    if (!recipientName) issues.recipientName = "Vui lòng nhập tên người nhận.";
    if (!isValidPhone(phoneNumber)) issues.phoneNumber = "Số điện thoại không hợp lệ.";
    if (!address) issues.address = "Vui lòng nhập địa chỉ giao hàng.";
    setErrors(issues);
    setError("");
    const firstError = Object.keys(issues)[0];
    if (firstError) {
      const invalid = form.elements.namedItem(firstError);
      if (invalid instanceof HTMLInputElement) invalid.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await invoiceService.create({
        recipientName,
        phoneNumber,
        address,
        paymentMethod: method,
        expectedTotal: finalTotal,
        couponCode: appliedCoupon?.coupon.code || undefined,
        items: items.map(({ product, size, quantity }) => ({ productId: product._id, size, quantity })),
      });
      // Máy chủ đã tạo đơn và giữ hàng. Đơn thẻ có thể tiếp tục từ lịch sử đơn hàng.
      clearCart();
      if (data.invoice.paymentMethod === "stripe") {
        navigate("/checkout?payment=" + data.invoice._id, { replace: true });
      } else {
        setPlaced(data.invoice);
        window.scrollTo({ top: 0 });
      }
    } catch (err) {
      const response = isAxiosError(err) ? err.response : undefined;
      if (response && response.status < 500 && typeof response.data?.error === "string") {
        setError(response.data.error);
        retry();
      } else {
        setError("Chưa nhận được xác nhận. Hãy kiểm tra đơn hàng của bạn trước khi đặt lại.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={placeOrder} onChange={({ target }) => {
      if (target instanceof HTMLInputElement && target.name) {
        setErrors((prev) => ({ ...prev, [target.name]: undefined }));
      }
    }}>
      <h1 className="store-heading tw-mb-8 tw-text-center md:tw-mb-14">Thanh toán</h1>
      <div className="tw-grid tw-items-start tw-gap-9 lg:tw-grid-cols-[minmax(0,1fr)_24rem] xl:tw-grid-cols-[minmax(0,1fr)_28rem] xl:tw-gap-20">
        <fieldset className="tw-m-0 tw-min-w-0 tw-p-0" disabled={submitting}>
          <DeliveryFields errors={errors} />
          <PaymentMethods value={method} onChange={setMethod} />
          <Link to="/cart" className="store-link tw-mt-6 tw-inline-flex tw-items-center tw-gap-2 tw-text-sm">
            <ArrowLeft size={16} /> Quay lại giỏ hàng
          </Link>
        </fieldset>
        <Card className="tw-rounded-lg tw-border-0 tw-bg-secondary tw-shadow-none">
          <CardContent className="tw-p-6 xl:tw-p-8">
            <h2 className="store-subheading tw-mb-6 tw-text-2xl">Đơn hàng của bạn</h2>
            <OrderItems
              items={items.map(({ product, size, quantity }) => ({
                product: { ...product, id: product._id }, size, quantity,
              }))}
              subtotal={totalAmount}
              discountAmount={discountAmount}
              couponCode={appliedCoupon?.coupon.code}
              total={finalTotal}
            />

            {/* Mã giảm giá */}
            <div className="tw-mt-5 tw-border-t tw-pt-5">
              <label htmlFor="coupon-input" className="tw-mb-2 tw-flex tw-items-center tw-gap-1.5 tw-text-xs tw-font-medium tw-uppercase tw-tracking-wider tw-text-muted-foreground">
                <TicketPercent size={14} strokeWidth={1.6} aria-hidden="true" />
                <span>Mã giảm giá</span>
              </label>
              {appliedCoupon ? (
                <div className="tw-flex tw-items-center tw-justify-between tw-rounded-sm tw-border tw-border-emerald-200 tw-bg-emerald-50 tw-px-3 tw-py-2 tw-text-sm tw-text-emerald-800">
                  <div>
                    <span className="tw-font-semibold">{appliedCoupon.coupon.code}</span>
                    {appliedCoupon.coupon.description && (
                      <p className="tw-mb-0 tw-text-xs tw-text-emerald-700">
                        {appliedCoupon.coupon.description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="Gỡ mã giảm giá"
                    className="tw-ml-2 tw-inline-flex tw-size-7 tw-items-center tw-justify-center tw-rounded hover:tw-bg-emerald-100"
                  >
                    <X size={15} />
                  </button>
                </div>
              ) : (
                <div className="tw-flex tw-gap-2">
                  <Input
                    id="coupon-input"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      if (couponError) setCouponError("");
                    }}
                    placeholder="Nhập mã (vd: SALE10, GIAM50K)"
                    className="tw-h-10 tw-rounded-sm tw-bg-background tw-uppercase tw-shadow-none"
                    disabled={couponBusy || submitting}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="tw-h-10 tw-shrink-0"
                    onClick={applyCoupon}
                    disabled={couponBusy || submitting}
                  >
                    {couponBusy ? "Kiểm tra…" : "Áp dụng"}
                  </Button>
                </div>
              )}
              {couponError && (
                <p role="alert" className="tw-mb-0 tw-mt-2 tw-text-xs tw-text-destructive">
                  {couponError}
                </p>
              )}
            </div>

            {status === "loading" && <p role="status" className="tw-mt-5 tw-text-sm">Đang kiểm tra giỏ hàng…</p>}
            {status === "error" && (
              <p role="alert" className="tw-mt-4 tw-text-sm">Không thể kiểm tra giỏ hàng. <Button type="button" variant="link" onClick={retry}>Thử lại</Button></p>
            )}
            {status === "ready" && hasIssue && (
              <p role="alert" className="tw-mt-5 tw-text-sm tw-text-destructive">
                Có sản phẩm không còn đủ hàng hoặc kích thước. <Link to="/cart" className="store-link tw-underline">Sửa giỏ hàng</Link>
              </p>
            )}
            {error && <p role="alert" className="tw-mt-5 tw-text-sm tw-text-destructive">{error} <Link to="/my-invoices" className="store-link tw-underline">Đơn hàng của tôi</Link></p>}
            <Button type="submit" variant="store" size="lg" className="tw-mt-6 tw-h-12 tw-w-full" disabled={!canCheckout || submitting}>
              {submitting ? <><LoaderCircle className="tw-animate-spin" /> Đang đặt hàng…</> : (
                <>{method === "cod" ? "Đặt hàng" : "Đặt hàng và tiếp tục"} <ArrowRight /></>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
