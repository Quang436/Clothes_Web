import ProductImage from "@/components/features/product/ProductImage";
import PriceDisplay from "@/components/shared/PriceDisplay";
import type { InvoiceItem } from "@/types";

interface OrderItemsProps {
  items: InvoiceItem[];
  total: number;
  subtotal?: number;
  discountAmount?: number;
  couponCode?: string;
}

export default function OrderItems({
  items,
  total,
  subtotal,
  discountAmount = 0,
  couponCode,
}: OrderItemsProps) {
  const hasDiscount = discountAmount > 0;
  const displaySubtotal = subtotal ?? total + discountAmount;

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

      <div className="tw-mt-6 tw-space-y-2 tw-border-t tw-pt-5">
        {hasDiscount && (
          <>
            <div className="tw-flex tw-items-center tw-justify-between tw-text-sm tw-text-muted-foreground">
              <span>Tạm tính</span>
              <PriceDisplay amount={displaySubtotal} />
            </div>
            <div className="tw-flex tw-items-center tw-justify-between tw-text-sm tw-text-emerald-700">
              <span>
                Giảm giá {couponCode ? `(${couponCode})` : ""}
              </span>
              <span>
                -<PriceDisplay amount={discountAmount} />
              </span>
            </div>
          </>
        )}
        <div className="tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-2 tw-font-medium">
          <span>Tổng tiền</span>
          <PriceDisplay amount={total} className="tw-text-lg tw-text-black" />
        </div>
      </div>
    </>
  );
}
