import type { Product } from "@/types";
import { cn } from "@/lib/utils";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products, featured = false }: { products: Product[]; featured?: boolean }) {
  if (!products.length) {
    return (
      <p role="status" className="tw-m-0 tw-py-16 tw-text-center tw-text-muted-foreground">
        Không tìm thấy sản phẩm phù hợp.
      </p>
    );
  }

  return (
    <ul className={cn(
      "tw-m-0 tw-grid tw-list-none tw-grid-cols-2 tw-gap-x-3 tw-gap-y-7 tw-p-0 sm:tw-gap-x-6",
      featured
        ? "tw-justify-center lg:tw-grid-cols-[repeat(auto-fit,calc(25%_-_1.125rem))]"
        : "md:tw-grid-cols-3"
    )}>
      {products.map((product) => (
        <li key={product._id}>
          <ProductCard product={product} featured={featured} />
        </li>
      ))}
    </ul>
  );
}
