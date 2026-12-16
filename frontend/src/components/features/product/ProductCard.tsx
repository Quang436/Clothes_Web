import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import PriceDisplay from "@/components/shared/PriceDisplay";
import type { Product } from "@/types";
import ProductImage from "./ProductImage";
import WishlistButton from "./WishlistButton";

export default function ProductCard({ product, featured }: { product: Product; featured?: boolean }) {
  const { pathname, search } = useLocation();

  return (
    <Card className={cn(
      "tw-relative tw-h-full tw-border-0 tw-shadow-none",
      featured && "tw-shadow-[0_5px_28px_rgb(0_0_0/0.09)]"
    )}>
      <Link
        to={`/product/${product._id}`}
        state={{ fromHome: pathname === "/", fromWishlist: pathname === "/wishlist", search }}
        className={cn("tw-group tw-block tw-h-full tw-text-foreground hover:tw-text-black focus-visible:tw-outline-offset-4", featured && "tw-p-2 sm:tw-p-4")}
      >
        <div className="tw-relative">
          <ProductImage product={product} />
          {product.quantity <= 0 && (
            <Badge className="tw-absolute tw-bottom-2 tw-left-2 tw-rounded-sm">Hết hàng</Badge>
          )}
        </div>
        <CardContent className="tw-p-0 tw-pt-4">
          <CardTitle className={cn("tw-text-sm tw-font-medium tw-leading-5 md:tw-text-base", !featured && "store-subheading")}>
            {product.name}
          </CardTitle>
          <div className="tw-mt-2 tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-1 tw-text-muted-foreground">
            <PriceDisplay amount={product.price} className={featured ? "tw-font-medium tw-text-foreground md:tw-text-lg" : "tw-text-sm"} />
            {product.numReviews > 0 && (
              <span className="tw-inline-flex tw-items-center tw-gap-1">
                <Star size={14} fill="currentColor" className="tw-text-amber-400" aria-label="Điểm đánh giá" />
                {product.averageRating.toFixed(1)}
              </span>
            )}
          </div>
        </CardContent>
      </Link>
      <div className={cn("tw-absolute tw-right-2 tw-top-2", featured && "tw-right-4 tw-top-4 sm:tw-right-6 sm:tw-top-6")}>
        <WishlistButton productId={product._id} productName={product.name} />
      </div>
    </Card>
  );
}
