import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import CartRow from "@/components/features/cart/CartRow";
import PriceDisplay from "@/components/shared/PriceDisplay";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/context/CartContext";
import type { CartItem } from "@/types";

function stockIssue({ product, size, quantity }: CartItem, max: number) {
  if (product.isDeleted) return "Sản phẩm đã ngừng bán. Hãy xóa sản phẩm khỏi giỏ hàng.";
  if (product.quantity <= 0) return "Sản phẩm đã hết hàng.";
  if (!product.sizes.includes(size)) return `Cỡ ${size} không còn được bán. Hãy chọn lại kích thước.`;
  if (quantity > max) return `Chỉ còn ${product.quantity} sản phẩm cho tất cả kích thước. Hãy giảm số lượng.`;
}

export default function Cart() {
  const { items, totalQuantity, totalAmount, quantityFor, refreshCart } = useCart();
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    refreshCart(controller.signal).then(
      () => { if (!controller.signal.aborted) setStatus("ready"); },
      () => { if (!controller.signal.aborted) setStatus("error"); }
    );
    return () => controller.abort();
  }, [refreshCart, attempt]);

  if (!items.length) {
    return (
      <section className="tw-flex tw-flex-col tw-items-center tw-py-16 tw-text-center md:tw-py-24">
        <ShoppingBag aria-hidden="true" size={52} strokeWidth={1.2} className="tw-mb-6" />
        <h1 className="store-heading">Giỏ hàng trống</h1>
        <p className="tw-mb-7 tw-mt-4 tw-text-muted-foreground">Bạn chưa thêm sản phẩm nào vào giỏ hàng.</p>
        <Button asChild size="lg" variant="store" className="tw-h-12">
          <Link to="/shop">Khám phá cửa hàng <ArrowRight /></Link>
        </Button>
      </section>
    );
  }

  const rows = items.map((item) => {
    const max = item.product.quantity - quantityFor(item.product._id) + item.quantity;
    return { item, max, issue: stockIssue(item, max) };
  });
  const hasIssue = rows.some((row) => row.issue);
  const canCheckout = status === "ready" && !hasIssue;

  return (
    <>
      <h1 className="store-heading tw-mb-8 tw-text-center md:tw-mb-14">Giỏ hàng</h1>
      <div className="tw-grid tw-items-start tw-gap-9 lg:tw-grid-cols-[minmax(0,1fr)_20rem] xl:tw-grid-cols-[minmax(0,1fr)_23rem] xl:tw-gap-16">
        <section aria-label="Sản phẩm trong giỏ hàng">
          <div className="tw-grid tw-gap-4 tw-border-b tw-pb-4 tw-text-sm tw-font-medium sm:tw-grid-cols-[minmax(0,1fr)_7rem_7rem]">
            <span>Sản phẩm</span>
            <span className="tw-hidden tw-text-center sm:tw-block">Số lượng</span>
            <span className="tw-hidden tw-text-right sm:tw-block">Thành tiền</span>
          </div>
          <ul className="tw-m-0 tw-list-none tw-p-0">
            {rows.map(({ item, max, issue }) => (
              <CartRow key={item.product._id + ":" + item.size} item={item} max={max} issue={issue} />
            ))}
          </ul>
          <Link to="/shop" className="store-link tw-mt-6 tw-inline-flex tw-items-center tw-gap-2 tw-text-sm">
            <ArrowLeft size={16} /> Tiếp tục mua sắm
          </Link>
        </section>
        <Card className="tw-rounded-lg tw-border-0 tw-bg-secondary tw-shadow-none">
          <CardContent className="tw-p-6 xl:tw-p-8">
            <h2 className="store-subheading tw-text-2xl">Tóm tắt đơn hàng</h2>
            <div className="tw-mt-6 tw-flex tw-justify-between tw-text-sm tw-text-muted-foreground">
              <span>Số lượng</span><span>{totalQuantity} sản phẩm</span>
            </div>
            <div aria-live="polite" className="tw-my-6 tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-2 tw-border-t tw-pt-5 tw-font-medium">
              <span>Tổng tiền</span>
              <PriceDisplay amount={totalAmount} className="tw-text-lg tw-text-black" />
            </div>
            {status === "loading" && <p role="status" className="tw-text-sm">Đang kiểm tra giá và tồn kho…</p>}
            {status === "error" && (
              <div role="alert" className="tw-mb-4 tw-text-sm tw-text-destructive">
                Không thể kiểm tra giá và tồn kho.{" "}
                <Button variant="link" className="tw-px-0 tw-underline" onClick={() => setAttempt(attempt + 1)}>Thử lại</Button>
              </div>
            )}
            {canCheckout ? (
              <Button asChild variant="store" size="lg" className="tw-h-12 tw-w-full">
                <Link to="/checkout">Thanh toán <ArrowRight /></Link>
              </Button>
            ) : (
              <Button disabled variant="store" size="lg" className="tw-h-12 tw-w-full">Thanh toán</Button>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

