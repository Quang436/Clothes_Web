import { useEffect, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import CategoryFilter from "@/components/features/product/CategoryFilter";
import ProductGrid from "@/components/features/product/ProductGrid";
import StoreQueryStatus from "@/components/features/product/StoreQueryStatus";
import { PRICE_RANGE_PRESETS, PRODUCT_COLOR_SWATCHES } from "@/core/config/constant";
import { useProducts, useStoreQuery } from "@/core/hooks/useStoreQuery";
import { productService } from "@/core/services/product.service";
import type { ProductSortOption } from "@/types";

const SORT_OPTIONS: Array<{ value: ProductSortOption; label: string }> = [
  { value: "newest", label: "Mới nhất" },
  { value: "price_asc", label: "Giá: Thấp → Cao" },
  { value: "price_desc", label: "Giá: Cao → Thấp" },
  { value: "rating", label: "Đánh giá cao nhất" },
];

const parseOptionalNumber = (raw: string | null) => {
  if (!raw || !raw.trim()) return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
};

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const name = params.get("name") ?? "";
  const size = params.get("size") ?? "";
  const color = params.get("color") ?? "";
  const ageGroup = params.get("ageGroup") ?? "";
  const minPrice = parseOptionalNumber(params.get("minPrice"));
  const maxPrice = parseOptionalNumber(params.get("maxPrice"));
  const rawSort = params.get("sort");
  const searching = Boolean(name.trim());
  const defaultSort = searching ? undefined : "newest";
  const sort = SORT_OPTIONS.find((o) => o.value === rawSort)?.value ?? defaultSort;
  const pageParam = Number(params.get("page"));
  const page = Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 1;

  const [minInput, setMinInput] = useState(minPrice !== undefined ? String(minPrice) : "");
  const [maxInput, setMaxInput] = useState(maxPrice !== undefined ? String(maxPrice) : "");

  useEffect(() => {
    setMinInput(minPrice !== undefined ? String(minPrice) : "");
    setMaxInput(maxPrice !== undefined ? String(maxPrice) : "");
  }, [minPrice, maxPrice]);

  const options = useStoreQuery(productService.getOptions);
  const products = useProducts({
    category,
    name,
    size,
    color,
    ageGroup,
    minPrice,
    maxPrice,
    sort,
    page,
  });
  const result = products.data;

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  function applyPriceRange(min?: number, max?: number) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (min !== undefined) next.set("minPrice", String(min));
    else next.delete("minPrice");
    if (max !== undefined) next.set("maxPrice", String(max));
    else next.delete("maxPrice");
    setParams(next, { replace: true });
  }

  function handleCustomPriceSubmit(event: FormEvent) {
    event.preventDefault();
    const min = parseOptionalNumber(minInput);
    const max = parseOptionalNumber(maxInput);
    applyPriceRange(min, max);
  }

  function changePage(value: number) {
    const next = new URLSearchParams(params);
    if (value > 1) next.set("page", String(value));
    else next.delete("page");
    setParams(next);
    window.scrollTo({ top: 0 });
  }

  const activePresetId =
    PRICE_RANGE_PRESETS.find(
      (preset) => preset.minPrice === minPrice && preset.maxPrice === maxPrice
    )?.id ?? "";

  const hasActiveFilters = Boolean(
    name || category || size || color || ageGroup || minPrice !== undefined || maxPrice !== undefined || sort !== "newest"
  );

  return (
    <>
      <h1 className="store-heading tw-mb-8 tw-text-center md:tw-mb-14">Cửa hàng</h1>
      <div className="tw-grid tw-gap-7 lg:tw-grid-cols-[15.5rem_1fr] lg:tw-items-start lg:tw-gap-12">
        <aside
          aria-label="Bộ lọc"
          className="store-filter-scroll tw-space-y-5 lg:tw-sticky lg:tw-top-32 lg:tw-max-h-[calc(100vh-9rem)] lg:tw-space-y-7 lg:tw-overflow-y-auto lg:tw-pr-2"
        >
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

              <div>
                <h2 className="store-subheading tw-mb-3">Khoảng giá</h2>
                <ToggleGroup
                  type="single"
                  aria-label="Khoảng giá nhanh"
                  value={activePresetId}
                  onValueChange={(value) => {
                    if (!value) {
                      applyPriceRange(undefined, undefined);
                      return;
                    }
                    const preset = PRICE_RANGE_PRESETS.find((p) => p.id === value);
                    if (preset) applyPriceRange(preset.minPrice, preset.maxPrice);
                  }}
                  className="tw-flex-wrap tw-justify-start tw-gap-2"
                  variant="outline"
                >
                  {PRICE_RANGE_PRESETS.map((preset) => (
                    <ToggleGroupItem
                      key={preset.id}
                      value={preset.id}
                      className="tw-h-9 tw-px-2.5 tw-text-xs tw-font-normal tw-shadow-none data-[state=on]:tw-border-black data-[state=on]:tw-bg-black/95 data-[state=on]:tw-text-white data-[state=on]:hover:tw-bg-black/75"
                    >
                      {preset.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <form onSubmit={handleCustomPriceSubmit} className="tw-mt-3 tw-space-y-2">
                  <div className="tw-grid tw-grid-cols-2 tw-gap-2">
                    <Input
                      type="number"
                      min={0}
                      step={50000}
                      placeholder="Từ (₫)"
                      aria-label="Giá tối thiểu"
                      value={minInput}
                      onChange={(e) => setMinInput(e.target.value)}
                      className="tw-h-9 tw-rounded-sm tw-text-xs tw-shadow-none"
                    />
                    <Input
                      type="number"
                      min={0}
                      step={50000}
                      placeholder="Đến (₫)"
                      aria-label="Giá tối đa"
                      value={maxInput}
                      onChange={(e) => setMaxInput(e.target.value)}
                      className="tw-h-9 tw-rounded-sm tw-text-xs tw-shadow-none"
                    />
                  </div>
                  <Button type="submit" variant="outline" size="sm" className="tw-w-full">
                    Áp dụng giá
                  </Button>
                </form>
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
                        className="tw-h-9 tw-min-w-9 tw-px-2 tw-font-normal tw-shadow-none data-[state=on]:tw-bg-black/95 data-[state=on]:tw-text-white data-[state=on]:hover:tw-bg-black/75"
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
                          className="tw-h-9 tw-gap-1.5 tw-px-2.5 tw-text-xs tw-font-normal tw-shadow-none data-[state=on]:tw-border-black data-[state=on]:tw-bg-black/95 data-[state=on]:tw-text-white data-[state=on]:hover:tw-bg-black/75"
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
                        className="tw-h-9 tw-px-3 tw-text-xs tw-font-normal tw-shadow-none data-[state=on]:tw-border-black data-[state=on]:tw-bg-black/95 data-[state=on]:tw-text-white data-[state=on]:hover:tw-bg-black/75"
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
          <div className="tw-mb-4 tw-flex tw-min-h-11 tw-flex-wrap tw-items-center tw-justify-between tw-gap-3 tw-border-t tw-pt-3 lg:tw-border-0 lg:tw-pt-0">
            <span role="status" className="tw-text-sm">{result && `${result.total} sản phẩm`}</span>
            <div className="tw-flex tw-items-center tw-gap-3">
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={() => setParams({}, { replace: true })}>
                  Xóa bộ lọc
                </Button>
              )}
              <label className="tw-inline-flex tw-items-center tw-gap-2 tw-text-sm tw-text-muted-foreground">
                <span className="tw-hidden sm:tw-inline">Sắp xếp:</span>
                <select
                  aria-label="Sắp xếp sản phẩm"
                  value={sort ?? ""}
                  onChange={(e) => setFilter("sort", e.target.value === defaultSort ? "" : e.target.value)}
                  className="tw-h-9 tw-rounded-sm tw-border tw-border-border tw-bg-background tw-px-3 tw-text-sm tw-text-foreground focus:tw-border-black focus:tw-outline-none"
                >
                  {searching && <option value="">Liên quan nhất</option>}
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          {result ? (
            <div className="product-results" aria-busy={Boolean(products.refreshing)}>
              <ProductGrid products={result.products} />
            </div>
          ) : <StoreQueryStatus query={products} label="sản phẩm" />}
          {result && (result.totalPages > 1 || page > 1) && (
            <nav aria-label="Phân trang" className="tw-mt-9 tw-flex tw-items-center tw-justify-center tw-gap-3 tw-text-sm">
              <Button variant="outline" size="sm" disabled={products.refreshing || page <= 1} onClick={() => changePage(Math.min(page - 1, result.totalPages))}>
                Trang trước
              </Button>
              {page <= result.totalPages && <span>{page} / {result.totalPages}</span>}
              <Button variant="outline" size="sm" disabled={products.refreshing || page >= result.totalPages} onClick={() => changePage(page + 1)}>
                Trang sau
              </Button>
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
