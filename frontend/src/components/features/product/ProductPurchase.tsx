import {FitGuide} from "./Discovery";
import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import QuantitySelector from "@/components/shared/QuantitySelector";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/types";

export default function ProductPurchase({ product }: { product: Product }) {
  const { addToCart, quantityFor } = useCart();
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [needsSize, setNeedsSize] = useState(false);
  const [added, setAdded] = useState("");
  const inCart = quantityFor(product._id,product.sizeStock&&size?size:undefined);
  const available = (product.sizeStock?.[size]??product.quantity) - inCart;
  const canBuy = available > 0 && product.sizes.length > 0;

  function purchase(buyNow: boolean) {
    if (loading) return;
    if (!user) {
      navigate("/login", { state: { from: location, requireCartLogin: true } });
      return;
    }
    if (!size) {
      setNeedsSize(true);
      return;
    }
    if (!canBuy || quantity > available) return;
    addToCart(product, size, quantity);
    if (buyNow) {
      navigate("/checkout");
      return;
    }
    setAdded(`Đã thêm ${quantity} sản phẩm cỡ ${size}.`);
    setQuantity(1);
  }

  if (product.quantity <= 0 || !product.sizes.length) {
    return (
      <div className="tw-space-y-5">
        <p role="status">{product.quantity <= 0 ? "Hết hàng" : "Chưa có kích thước để chọn."}</p>
        <Button asChild variant="store" size="lg"><Link to="/shop">Xem sản phẩm khác</Link></Button>
      </div>
    );
  }

  return (
    <div className="tw-space-y-6">
      <div>
        <h2 className="tw-mb-3 tw-text-sm tw-font-medium">Kích thước</h2>
        <ToggleGroup type="single" aria-label="Kích thước" value={size} variant="outline"
          className="tw-flex-wrap tw-justify-start tw-gap-2.5"
          onValueChange={(value) => {
            setSize(value);setQuantity(1);
            setNeedsSize(false);
            setAdded("");
          }}>
          {product.sizes.map((option) => (
            <ToggleGroupItem disabled={!!product.sizeStock && (product.sizeStock[option]??0)<=quantityFor(product._id,option)} key={option} value={option}
              className="tw-h-11 tw-min-w-11 tw-px-3 tw-font-normal tw-shadow-none data-[state=on]:tw-border-black data-[state=on]:tw-bg-black/95 data-[state=on]:tw-text-white data-[state=on]:hover:tw-bg-black/75">
              {option}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <FitGuide sizes={product.sizes}/>
        {needsSize && <p role="alert" className="tw-mb-0 tw-mt-2 tw-text-sm tw-text-destructive">Vui lòng chọn kích thước.</p>}
      </div>
      {canBuy && (
        <div>
          <h2 className="tw-mb-3 tw-text-sm tw-font-medium">Số lượng</h2>
          <div className="tw-flex tw-flex-wrap tw-items-center tw-gap-4">
            <QuantitySelector value={quantity} max={available} onChange={(value) => {
              setQuantity(value);
              setAdded("");
            }} />
            <span className="tw-text-sm tw-text-muted-foreground">
              {inCart ? `Có thể thêm ${available} sản phẩm` : `Còn ${available} sản phẩm`}
            </span>
          </div>
        </div>
      )}
      <div className="tw-grid tw-gap-3">
        <Button variant="outline" size="lg" className="tw-h-12 tw-border-black/80 tw-text-black tw-shadow-none hover:tw-border-black/50 hover:tw-bg-black/5 hover:tw-backdrop-blur-sm"
          disabled={loading || !canBuy} onClick={() => purchase(false)}>
          <ShoppingBag /> Thêm vào giỏ hàng
        </Button>
        <Button variant="store" size="lg" className="tw-h-12" disabled={loading || !canBuy} onClick={() => purchase(true)}>
          Mua ngay
        </Button>
      </div>
      {(added || !canBuy) && (
        <div role="status" className="tw-flex tw-flex-wrap tw-items-center tw-gap-2 tw-text-sm">
          {added && <Check size={17} aria-hidden="true" />}
          {added} {!canBuy && "Giỏ hàng đã đạt số lượng tối đa."}
          <Link to="/cart" className="store-link tw-font-medium tw-underline">Xem giỏ hàng</Link>
        </div>
      )}
    </div>
  );
}
