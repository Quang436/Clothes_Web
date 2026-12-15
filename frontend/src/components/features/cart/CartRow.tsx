import { Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import PriceDisplay from "@/components/shared/PriceDisplay";
import QuantitySelector from "@/components/shared/QuantitySelector";
import ProductImage from "@/components/features/product/ProductImage";
import type { CartItem } from "@/types";

interface CartRowProps {
  item: CartItem;
  max: number;
  issue?: string;
}

export default function CartRow({ item, max, issue }: CartRowProps) {
  const { product, size, quantity } = item;
  const { removeFromCart, updateQuantity } = useCart();
  const label = `${product.name}, cỡ ${size}`;
  const detail = "/product/" + product._id;
  const unavailable = product.isDeleted || product.quantity <= 0 || !product.sizes.includes(size);

  return (
    <li className="tw-grid tw-grid-cols-[5rem_minmax(0,1fr)] tw-items-start tw-gap-x-4 tw-gap-y-3 tw-border-b tw-py-6 sm:tw-grid-cols-[6rem_minmax(0,1fr)_7rem_7rem] sm:tw-items-center">
      <div className="tw-row-span-3 sm:tw-row-span-1">
        <ProductImage product={product} />
      </div>
      <div className="tw-min-w-0">
        {product.isDeleted ? (
          <span className="tw-break-words tw-font-medium">{product.name}</span>
        ) : (
          <Link to={detail} state={{ fromCart: true }} className="store-link tw-break-words tw-font-medium">
            {product.name}
          </Link>
        )}
        <p className="tw-mb-1 tw-mt-2 tw-text-sm tw-text-muted-foreground">Kích thước {size}</p>
        <PriceDisplay amount={product.price} className="tw-block tw-text-sm" />
        <Button type="button" variant="link" aria-label={"Xóa " + label}
          className="tw-mt-1 tw-h-8 tw-gap-1.5 tw-px-0 tw-text-xs tw-font-normal tw-text-muted-foreground hover:tw-text-destructive [&_svg]:tw-size-3.5"
          onClick={() => removeFromCart(product._id, size)}>
          <Trash2 /> Xóa
        </Button>
      </div>
      <div className="tw-col-start-2 sm:tw-col-start-auto sm:tw-justify-self-center">
        {unavailable ? (
          <span className="tw-text-sm">Số lượng {quantity}</span>
        ) : (
          <QuantitySelector label={label} value={quantity} max={max}
            onChange={(value) => updateQuantity(product._id, size, value)} />
        )}
      </div>
      <div className="tw-col-start-2 tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-1 tw-text-sm sm:tw-col-start-auto sm:tw-justify-end">
        <span className="tw-text-muted-foreground sm:tw-hidden">Thành tiền</span>
        <PriceDisplay amount={product.price * quantity} className="tw-font-medium" />
      </div>
      {issue && <p role="alert" className="tw-col-span-full tw-m-0 tw-text-sm tw-text-destructive">{issue}</p>}
    </li>
  );
}
