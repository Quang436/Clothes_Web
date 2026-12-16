import { useCallback, useEffect, useReducer, useState } from "react";
import type { AxiosResponse } from "axios";
import { productService, type ProductQueryParams } from "@/core/services/product.service";

export function useStoreQuery<T>(
  load: (signal: AbortSignal) => Promise<AxiosResponse<T>>,
  delay = 0
) {
  const [result, setResult] = useState<{ data?: T; error?: unknown }>({});
  const [attempt, retry] = useReducer((count: number) => count + 1, 0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setResult({});

    const timer = window.setTimeout(async () => {
      try {
        const { data } = await load(signal);
        if (!signal.aborted) setResult({ data });
      } catch (error) {
        if (!signal.aborted) setResult({ error });
      }
    }, delay);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [load, delay, attempt]);

  return { ...result, retry };
}

export function useProducts({
  category,
  name,
  size,
  color,
  ageGroup,
  minPrice,
  maxPrice,
  sort = "newest",
  page = 1,
  limit = 12,
}: Pick<
  ProductQueryParams,
  "category" | "name" | "size" | "color" | "ageGroup" | "minPrice" | "maxPrice" | "sort" | "page" | "limit"
>) {
  const search = name?.trim() || undefined;
  const load = useCallback(
    (signal: AbortSignal) => productService.getAll({
      category: category || undefined,
      name: search,
      size: size || undefined,
      color: color || undefined,
      ageGroup: ageGroup || undefined,
      minPrice,
      maxPrice,
      sort,
      page,
      limit,
    }, signal),
    [category, search, size, color, ageGroup, minPrice, maxPrice, sort, page, limit]
  );

  return useStoreQuery(load, search ? 300 : 0);
}
