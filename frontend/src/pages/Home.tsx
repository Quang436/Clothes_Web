import { Link, useSearchParams } from "react-router-dom";
import CollectionBanner from "@/components/features/home/CollectionBanner";
import CategoryFilter from "@/components/features/product/CategoryFilter";
import ProductGrid from "@/components/features/product/ProductGrid";
import { Button } from "@/components/ui/button";
import { catalogCategories, getProducts } from "@/data/catalog";

export default function Home() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const arrivals = getProducts({ category }).slice(0, 4);

  return (
    <>
      <CollectionBanner />
      <section className="store-container tw-py-12 lg:tw-py-20" aria-labelledby="arrivals">
        <h2 id="arrivals" className="store-heading tw-text-center">Sản phẩm mới</h2>
        <div className="tw-my-6 md:tw-my-10">
          <CategoryFilter
            categories={catalogCategories}
            value={category}
            onChange={(slug) => setParams(slug ? { category: slug } : {}, { replace: true })}
          />
        </div>
        <ProductGrid products={arrivals} featured />
        <div className="tw-mt-10 tw-text-center">
          <Button asChild variant="store" size="lg">
            <Link to="/shop">Xem tất cả</Link>
          </Button>
        </div>
      </section>
    </>
  );
}

