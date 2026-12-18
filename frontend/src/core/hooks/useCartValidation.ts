import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import type { CartItem } from "@/types";

function stockIssue({ product, size, quantity }: CartItem, max: number) {
  if (product.isDeleted) return "Sản phẩm đã ngừng bán. Hãy xóa sản phẩm khỏi giỏ hàng.";
  if (product.quantity <= 0) return "Sản phẩm đã hết hàng.";
  if (!product.sizes.includes(size)) return `Cỡ ${size} không còn được bán. Hãy chọn lại kích thước.`;
  if (quantity > max && product.sizeStock) return "Cỡ "+size+" còn "+max+" sản phẩm.";
  if (quantity > max) return `Chỉ còn ${product.quantity} sản phẩm cho tất cả kích thước. Hãy giảm số lượng.`;
}

export function useCartValidation() {
  const { items, quantityFor, refreshCart } = useCart();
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

  const rows = items.map((item) => {
    const max = item.product.sizeStock?.[item.size] ?? item.product.quantity - quantityFor(item.product._id) + item.quantity;
    return { item, max, issue: stockIssue(item, max) };
  });
  const hasIssue = rows.some((row) => row.issue);
  const canCheckout = items.length > 0 && status === "ready" && !hasIssue;

  return { rows, status, hasIssue, canCheckout, retry: () => setAttempt((n) => n + 1) };
}
