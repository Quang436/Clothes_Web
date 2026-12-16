import { useCallback, useRef } from "react";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import ProductGrid from "@/components/features/product/ProductGrid";
import StoreQueryStatus from "@/components/features/product/StoreQueryStatus";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/core/hooks/useAuth";
import { useStoreQuery } from "@/core/hooks/useStoreQuery";
import { wishlistService } from "@/core/services/wishlist.service";
import type { Product } from "@/types";

export default function Wishlist() {
  const { user, setUser } = useAuth();
  const userId = user?._id;
  const initialWishlist = useRef(user?.wishlist);
  const load = useCallback(async (signal: AbortSignal) => {
    const response = await wishlistService.getAll(signal);
    if (!signal.aborted) {
      // Keep changes made while the initial request was in flight.
      setUser((current) => current && current._id === userId && current.wishlist === initialWishlist.current
        ? { ...current, wishlist: response.data.wishlist }
        : current);
    }
    return response;
  }, [setUser, userId]);
  const query = useStoreQuery(load);
  const products = user?.wishlist?.filter((item): item is Product => typeof item !== "string") ?? [];

  return (
    <section className="tw-mx-auto tw-max-w-5xl">
      <h1 className="store-heading tw-mb-8 tw-text-center md:tw-mb-14">Danh sách yêu thích</h1>
      {!query.data ? (
        <StoreQueryStatus query={query} label="danh sách yêu thích" />
      ) : products.length ? (
        <ProductGrid products={products} />
      ) : (
        <div className="tw-flex tw-flex-col tw-items-center tw-gap-5 tw-py-12 tw-text-center">
          <Heart aria-hidden="true" size={40} strokeWidth={1.25} />
          <p role="status" className="tw-m-0 tw-text-muted-foreground">Bạn chưa có sản phẩm yêu thích.</p>
          <Button variant="store" size="lg" asChild><Link to="/shop">Khám phá cửa hàng</Link></Button>
        </div>
      )}
    </section>
  );
}

