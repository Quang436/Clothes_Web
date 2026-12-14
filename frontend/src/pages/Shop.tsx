import { Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import CategoryFilter from "@/components/features/product/CategoryFilter";
import ProductGrid from "@/components/features/product/ProductGrid";
import { CLOTHING_SIZES } from "@/core/config/constant";
import { catalogCategories, getProducts } from "@/data/catalog";

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const name = params.get("name") ?? "";
  const size = params.get("size") ?? "";
  const products = getProducts({ category, name, size });

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  return (
    <>
      <h1 className="store-heading tw-mb-8 tw-text-center md:tw-mb-14">Cửa hàng</h1>
      <div className="tw-grid tw-gap-7 lg:tw-grid-cols-[14rem_1fr] lg:tw-gap-12">
        <aside aria-label="Bộ lọc" className="tw-space-y-5 lg:tw-space-y-8">
          <div className="tw-relative">
            <Search size={18} aria-hidden="true" className="tw-absolute tw-left-3 tw-top-3 tw-text-muted-foreground" />
            <Input
              className="tw-h-11 tw-rounded-sm tw-pl-10 tw-shadow-none"
              type="search"
              placeholder="Tìm sản phẩm"
              aria-label="Tìm sản phẩm"
              value={name}
              onChange={(event) => setFilter("name", event.target.value)}
            />
          </div>
          <div>
            <h2 className="store-subheading tw-mb-3">Danh mục</h2>
            <CategoryFilter
              sidebar
              categories={catalogCategories}
              value={category}
              onChange={(slug) => setFilter("category", slug)}
            />
          </div>
          <div>
            <h2 className="store-subheading tw-mb-3">Kích thước</h2>
            <ToggleGroup
              type="single"
              aria-label="Kích thước"
              value={size}
              onValueChange={(value) => setFilter("size", value)}
              className="tw-flex-wrap tw-justify-start tw-gap-2"
              variant="outline"
            >
              {CLOTHING_SIZES.map((label) => (
                <ToggleGroupItem key={label} value={label} className="tw-size-9 tw-font-normal tw-shadow-none data-[state=on]:tw-bg-black data-[state=on]:tw-text-white">
                  {label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </aside>
        <div>
          <div className="tw-mb-4 tw-flex tw-min-h-11 tw-items-center tw-justify-between tw-border-t lg:tw-border-0">
            <span role="status" className="tw-text-sm">{products.length} sản phẩm</span>
            {(name || category || size) && (
              <Button variant="ghost" onClick={() => setParams({}, { replace: true })}>Xóa bộ lọc</Button>
            )}
          </div>
          <ProductGrid products={products} />
        </div>
      </div>
    </>
  );
}

