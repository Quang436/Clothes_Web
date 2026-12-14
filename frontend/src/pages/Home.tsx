import { ArrowRight } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import CollectionBanner from "@/components/features/home/CollectionBanner";
import CategoryFilter from "@/components/features/product/CategoryFilter";
import ProductGrid from "@/components/features/product/ProductGrid";
import { catalogCategories, getProducts } from "@/data/catalog";

export default function Home() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const arrivals = getProducts({ category }).slice(0, 4);

  return (
    <>
      <CollectionBanner />
      <section className="store-container tw-py-10 md:tw-py-16" aria-labelledby="arrivals">
        <div className="tw-mb-6 tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-x-6 tw-gap-y-3">
          <h2 id="arrivals" className="store-heading">Sản phẩm mới</h2>
          <div className="tw-order-last tw-w-full lg:tw-order-none lg:tw-w-auto">
            <CategoryFilter
              categories={catalogCategories}
              value={category}
              onChange={(slug) => setParams(slug ? { category: slug } : {}, { replace: true })}
            />
          </div>
          <Link className="store-link tw-inline-flex tw-items-center tw-gap-2 tw-py-2 tw-text-sm" to="/shop">
            Xem tất cả <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <ProductGrid products={arrivals} />
      </section>
    </>
  );
}

