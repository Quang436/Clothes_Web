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
      <div className="tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-5">
        <h1 className="store-heading">Cửa hàng</h1>
        <div className="tw-relative tw-w-full sm:tw-w-72">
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
      </div>
      <div className="tw-mt-6 tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-3 tw-border-y tw-py-3">
        <CategoryFilter categories={catalogCategories} value={category} onChange={(slug) => setFilter("category", slug)} />
        <ToggleGroup type="single" aria-label="Kích thước" value={size} onValueChange={(value) => setFilter("size", value)}>
          {CLOTHING_SIZES.map((label) => (
            <ToggleGroupItem key={label} value={label} className="tw-rounded-sm data-[state=on]:tw-bg-primary data-[state=on]:tw-text-primary-foreground">
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div className="tw-my-3 tw-flex tw-min-h-10 tw-items-center tw-justify-between">
        <span role="status" className="tw-text-sm tw-text-muted-foreground">{products.length} sản phẩm</span>
        {(name || category || size) && (
          <Button variant="ghost" onClick={() => setParams({}, { replace: true })}>Xóa bộ lọc</Button>
        )}
      </div>
      <ProductGrid products={products} />
    </>
  );
}

