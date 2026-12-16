import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js/pure";
import { Button } from "@/components/ui/button";
import { useStoreQuery } from "@/core/hooks/useStoreQuery";
import { invoiceService } from "@/core/services/invoice.service";
import type { Invoice } from "@/types";
import OrderItems from "../order/OrderItems";
import CheckoutSuccess from "./CheckoutSuccess";
import { publicKey } from "./PaymentMethods";

export default function CardCheckout({ invoiceId }: { invoiceId: string }) {
  const load = useCallback((signal: AbortSignal) => invoiceService.syncPayment(invoiceId, signal), [invoiceId]);
  const { data, error, retry } = useStoreQuery(load);
  if (data && data.invoice.status !== "pending") return <CheckoutSuccess invoice={data.invoice} />;

  return (
    <section className="tw-mx-auto tw-max-w-lg tw-space-y-6">
      <h1 className="store-heading">Thanh toán thẻ</h1>
      {data && (
        <>
          <p className="tw-break-words tw-text-sm">Đơn hàng #{data.invoice._id}</p>
          <OrderItems
            items={data.invoice.items}
            total={data.invoice.totalAmount}
            subtotal={data.invoice.subtotal}
            discountAmount={data.invoice.discountAmount}
            couponCode={data.invoice.couponCode}
          />
        </>
      )}
      {error ? (
        <p role="alert">Không thể xác minh giao dịch. <Button variant="link" onClick={retry}>Thử lại</Button></p>
      ) : !data ? (
        <p role="status">Đang kiểm tra thanh toán…</p>
      ) : !data.clientSecret ? (
        <p role="status">Giao dịch đang được xử lý. <Button variant="link" onClick={retry}>Kiểm tra lại</Button></p>
      ) : /^pk_(test|live)_[a-zA-Z0-9]{20,}$/.test(publicKey) ? (
        <StripeForm invoice={data.invoice} secret={data.clientSecret} onConfirmed={retry} />
      ) : <p role="alert">Thanh toán thẻ tạm thời không khả dụng.</p>}
      <Link to="/my-invoices" className="store-link tw-block tw-text-center tw-text-sm tw-underline">Đơn hàng của tôi</Link>
    </section>
  );
}

interface CardFormProps {
  invoice: Invoice;
  secret: string;
  onConfirmed: () => void;
}

function StripeForm(props: CardFormProps) {
  const [stripe] = useState(() => loadStripe(publicKey).catch(() => null));
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    stripe.then((client) => setUnavailable(!client));
  }, [stripe]);
  if (unavailable) {
    return <p role="alert">Không tải được Stripe. <Button variant="link" onClick={props.onConfirmed}>Thử lại</Button></p>;
  }
  return <Elements stripe={stripe}><CardForm {...props} /></Elements>;
}

function CardForm({ invoice, secret, onConfirmed }: CardFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [complete, setComplete] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const card = elements?.getElement(CardElement);
    if (!stripe || !card || !complete || pending) return;
    setPending(true);
    setError("");
    try {
      const result = await stripe.confirmCardPayment(secret, {
        payment_method: { card, billing_details: { name: invoice.user.name, email: invoice.user.email } },
      });
      if (result.error) {
        setError(result.error.message || "Thanh toán chưa thành công. Vui lòng kiểm tra thẻ.");
        setPending(false);
      } else {
        onConfirmed();
      }
    } catch {
      onConfirmed();
    }
  }

  return (
    <form onSubmit={submit} className="tw-space-y-4">
      <p className="tw-text-sm">Đơn hàng đã được tạo và đang chờ thanh toán.</p>
      <div className="tw-rounded-md tw-border tw-p-4">
        <CardElement options={{ hidePostalCode: true, disabled: pending, style: { base: { fontSize: "16px" } } }}
          onChange={(event) => { setComplete(event.complete); setError(event.error?.message || ""); }} />
      </div>
      {error && <p role="alert" className="tw-text-sm tw-text-destructive">{error}</p>}
      <Button type="submit" variant="store" className="tw-h-12 tw-w-full" disabled={!stripe || !complete || pending}>
        {pending ? "Đang xác nhận…" : "Xác nhận thanh toán"}
      </Button>
    </form>
  );
}
