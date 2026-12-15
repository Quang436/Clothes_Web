import { Banknote, CreditCard } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useStoreQuery } from "@/core/hooks/useStoreQuery";
import { invoiceService } from "@/core/services/invoice.service";
import type { PaymentMethod } from "@/types";

export const publicKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "";

interface PaymentMethodsProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

export default function PaymentMethods({ value, onChange }: PaymentMethodsProps) {
  const options = useStoreQuery(invoiceService.getPaymentOptions);
  const mode = options.data?.stripeMode;
  const cardEnabled = mode && publicKey.startsWith("pk_" + mode + "_") && /^pk_(test|live)_[a-zA-Z0-9]{20,}$/.test(publicKey);
  const methods = [
    { id: "cod", title: "Thanh toán khi nhận hàng", hint: "Trả tiền mặt khi nhận đơn.", icon: Banknote },
    { id: "stripe", title: "Thanh toán thẻ qua Stripe", hint: cardEnabled ? "Nhập thông tin thẻ ở bước tiếp theo." : "Tạm thời chưa khả dụng.", icon: CreditCard },
  ] as const;
  return (
    <section className="tw-mt-9 tw-border-t tw-pt-8">
      <h2 className="store-subheading tw-mb-5 tw-text-2xl">Phương thức thanh toán</h2>
      <ToggleGroup type="single" value={value} aria-label="Phương thức thanh toán" className="tw-grid tw-grid-cols-1 tw-gap-3"
        onValueChange={(next) => { if (next === "cod" || next === "stripe") onChange(next); }}>
        {methods.map(({ id, title, hint, icon: Icon }) => (
          <ToggleGroupItem key={id} value={id} disabled={id === "stripe" && !cardEnabled}
            className="tw-h-auto tw-w-full tw-justify-start tw-gap-3 tw-border tw-p-4 tw-text-left disabled:tw-text-muted-foreground disabled:tw-opacity-80 data-[state=on]:tw-border-black data-[state=on]:tw-bg-white [&_svg]:tw-size-5">
            <Icon aria-hidden="true" />
            <span className="tw-flex-1">{title}<span className="tw-mt-1 tw-block tw-text-xs tw-font-normal tw-text-muted-foreground">{hint}</span></span>
            <span className="tw-size-4 tw-shrink-0 tw-rounded-full tw-border tw-border-neutral-400 data-[selected=true]:tw-border-[5px] data-[selected=true]:tw-border-black"
              data-selected={id === value} aria-hidden="true" />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </section>
  );
}
