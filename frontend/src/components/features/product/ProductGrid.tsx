import type { Product } from "@/types";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) {
    return (
      <p className="tw-m-0 tw-py-16 tw-text-center tw-text-muted-foreground">
        Không tìm thấy sản phẩm phù hợp. Hãy thử một danh mục hoặc kích thước khác.
      </p>
    );
  }

  return (
    <ul className="tw-m-0 tw-grid tw-list-none tw-grid-cols-2 tw-gap-x-3 tw-gap-y-8 tw-p-0 sm:tw-gap-x-5 lg:tw-grid-cols-4">
      {products.map((product) => (
        <li key={product._id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
