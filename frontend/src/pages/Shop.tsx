import { Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import CategoryFilter from "@/components/features/product/CategoryFilter";
import ProductGrid from "@/components/features/product/ProductGrid";
import StoreQueryStatus from "@/components/features/product/StoreQueryStatus";
import { PRODUCT_COLOR_SWATCHES } from "@/core/config/constant";
import { useProducts, useStoreQuery } from "@/core/hooks/useStoreQuery";
import { productService } from "@/core/services/product.service";

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const name = params.get("name") ?? "";
  const size = params.get("size") ?? "";
  const color = params.get("color") ?? "";
  const ageGroup = params.get("ageGroup") ?? "";
  const pageParam = Number(params.get("page"));
  const page = Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const options = useStoreQuery(productService.getOptions);
  const products = useProducts({ category, name, size, color, ageGroup, page });
  const result = products.data;

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  function changePage(value: number) {
    const next = new URLSearchParams(params);
    if (value > 1) next.set("page", String(value));
    else next.delete("page");
    setParams(next);
    window.scrollTo({ top: 0 });
  }

  const hasActiveFilters = Boolean(name || category || size || color || ageGroup);

  return (
    <>
      <h1 className="store-heading tw-mb-8 tw-text-center md:tw-mb-14">Cửa hàng</h1>
      <div className="tw-grid tw-gap-7 lg:tw-grid-cols-[15rem_1fr] lg:tw-gap-12">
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
          {options.data ? (
            <>
              <div>
                <h2 className="store-subheading tw-mb-3">Danh mục</h2>
                <CategoryFilter
                  sidebar
                  categories={options.data.categories}
                  value={category}
                  onChange={(slug) => setFilter("category", slug)}
                />
              </div>

              {options.data.sizes.length > 0 && (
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
                    {options.data.sizes.map((label) => (
                      <ToggleGroupItem
                        key={label}
                        value={label}
                        className="tw-h-9 tw-min-w-9 tw-px-2 tw-font-normal tw-shadow-none data-[state=on]:tw-bg-black data-[state=on]:tw-text-white"
                      >
                        {label}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </div>
              )}

              {options.data.colors && options.data.colors.length > 0 && (
                <div>
                  <h2 className="store-subheading tw-mb-3">Màu sắc</h2>
                  <ToggleGroup
                    type="single"
                    aria-label="Màu sắc"
                    value={color}
                    onValueChange={(value) => setFilter("color", value)}
                    className="tw-flex-wrap tw-justify-start tw-gap-2"
                    variant="outline"
                  >
                    {options.data.colors.map((label) => {
                      const swatch = PRODUCT_COLOR_SWATCHES[label];
                      return (
                        <ToggleGroupItem
                          key={label}
                          value={label}
                          className="tw-h-9 tw-gap-1.5 tw-px-2.5 tw-text-xs tw-font-normal tw-shadow-none data-[state=on]:tw-border-black data-[state=on]:tw-bg-black data-[state=on]:tw-text-white"
                        >
                          {swatch && (
                            <span
                              aria-hidden="true"
                              className="tw-inline-block tw-size-3 tw-shrink-0 tw-rounded-full tw-border tw-border-neutral-300"
                              style={{ backgroundColor: swatch }}
                            />
                          )}
                          <span>{label}</span>
                        </ToggleGroupItem>
                      );
                    })}
                  </ToggleGroup>
                </div>
              )}

              {options.data.ageGroups && options.data.ageGroups.length > 0 && (
                <div>
                  <h2 className="store-subheading tw-mb-3">Độ tuổi</h2>
                  <ToggleGroup
                    type="single"
                    aria-label="Độ tuổi"
                    value={ageGroup}
                    onValueChange={(value) => setFilter("ageGroup", value)}
                    className="tw-flex-wrap tw-justify-start tw-gap-2"
                    variant="outline"
                  >
                    {options.data.ageGroups.map((label) => (
                      <ToggleGroupItem
                        key={label}
                        value={label}
                        className="tw-h-9 tw-px-3 tw-text-xs tw-font-normal tw-shadow-none data-[state=on]:tw-border-black data-[state=on]:tw-bg-black data-[state=on]:tw-text-white"
                      >
                        {label}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </div>
              )}
            </>
          ) : <StoreQueryStatus query={options} label="bộ lọc" />}
        </aside>
        <div>
          <div className="tw-mb-4 tw-flex tw-min-h-11 tw-items-center tw-justify-between tw-border-t lg:tw-border-0">
            <span role="status" className="tw-text-sm">{result && `${result.total} sản phẩm`}</span>
            {hasActiveFilters && (
              <Button variant="ghost" onClick={() => setParams({}, { replace: true })}>Xóa bộ lọc</Button>
            )}
          </div>
          {result ? (
            <ProductGrid products={result.products} />
          ) : <StoreQueryStatus query={products} label="sản phẩm" />}
          {result && (result.totalPages > 1 || page > 1) && (
            <nav aria-label="Phân trang" className="tw-mt-9 tw-flex tw-items-center tw-justify-center tw-gap-3 tw-text-sm">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => changePage(Math.min(page - 1, result.totalPages))}>
                Trang trước
              </Button>
              {page <= result.totalPages && <span>{page} / {result.totalPages}</span>}
              <Button variant="outline" size="sm" disabled={page >= result.totalPages} onClick={() => changePage(page + 1)}>
                Trang sau
              </Button>
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
