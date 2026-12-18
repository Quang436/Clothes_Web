import Discovery from "@/components/features/product/Discovery";
import { Link, useSearchParams } from "react-router-dom";
import ReviewTicker from "@/components/features/home/ReviewTicker";
import CollectionBanner from "@/components/features/home/CollectionBanner";
import CategoryFilter from "@/components/features/product/CategoryFilter";
import ProductGrid from "@/components/features/product/ProductGrid";
import { Button } from "@/components/ui/button";
import StoreQueryStatus from "@/components/features/product/StoreQueryStatus";
import { useProducts, useStoreQuery } from "@/core/hooks/useStoreQuery";
import { categoryService } from "@/core/services/category.service";

export default function Home() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const categories = useStoreQuery(categoryService.getAll);
  const arrivals = useProducts({ category, limit: 4 });

  return (
    <>
      <CollectionBanner />
      <ReviewTicker />
      <section className="store-container tw-py-10 lg:tw-py-14" aria-labelledby="arrivals">
        <h2 id="arrivals" className="store-heading tw-text-center">Sản phẩm mới</h2>
        <div className="tw-my-6 md:tw-my-10">
          {categories.data ? (
            <CategoryFilter
              categories={categories.data}
              value={category}
              onChange={(slug) => setParams(slug ? { category: slug } : {}, { replace: true })}
            />
          ) : <StoreQueryStatus query={categories} label="danh mục" />}
        </div>
        {arrivals.data ? (
          <ProductGrid products={arrivals.data.products} featured />
        ) : <StoreQueryStatus query={arrivals} label="sản phẩm mới" />}
        <div className="tw-mt-10 tw-text-center">
          <Button asChild variant="store" size="lg">
            <Link to="/shop">Xem tất cả</Link>
          </Button>
        </div>
        <Discovery/>
      </section>
    </>
  );
}

