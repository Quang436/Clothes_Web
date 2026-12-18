import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { AxiosResponse } from "axios";
import { productService, type ProductQueryParams } from "@/core/services/product.service";

export function useStoreQuery<T>(
  load: (signal: AbortSignal) => Promise<AxiosResponse<T>>,
  { search, keepPrevious = false }: { search?: string; keepPrevious?: boolean } = {}
) {
  const previousSearch = useRef(search);
  const [result, setResult] = useState<{ data?: T; error?: unknown; refreshing?: boolean }>({});
  const [attempt, retry] = useReducer((count: number) => count + 1, 0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const delay = search && previousSearch.current !== search ? 180 : 0;
    previousSearch.current = search;
    setResult(prev => keepPrevious && prev.data !== undefined
      ? { data: prev.data, refreshing: true }
      : {});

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
  }, [load, search, keepPrevious, attempt]);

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
  sort,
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

  return useStoreQuery(load, { search, keepPrevious: true });
}
