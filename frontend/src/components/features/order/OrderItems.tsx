import ProductImage from "@/components/features/product/ProductImage";
import PriceDisplay from "@/components/shared/PriceDisplay";
import type { InvoiceItem } from "@/types";

export default function OrderItems({ items, total }: { items: InvoiceItem[]; total: number }) {
  return (
    <>
      <ul className="tw-m-0 tw-list-none tw-space-y-4 tw-p-0">
        {items.map(({ product, quantity, size }, index) => (
          <li key={product.id + size + index} className="tw-flex tw-items-center tw-gap-4">
            <div className="tw-w-16 tw-shrink-0"><ProductImage product={product} /></div>
            <div className="tw-min-w-0 tw-flex-1 tw-text-sm">
              <p className="tw-mb-1 tw-break-words tw-font-medium">{product.name}</p>
              <p className="tw-mb-1 tw-text-muted-foreground">Cỡ {size} · Số lượng {quantity}</p>
              <PriceDisplay amount={product.price * quantity} />
            </div>
          </li>
        ))}
      </ul>
      <div className="tw-mt-6 tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-2 tw-border-t tw-pt-5 tw-font-medium">
        <span>Tổng tiền</span>
        <PriceDisplay amount={total} className="tw-text-lg tw-text-black" />
      </div>
    </>
  );
}
