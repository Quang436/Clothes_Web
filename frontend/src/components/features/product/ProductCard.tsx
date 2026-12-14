import { ArrowUpRight, Star } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import PriceDisplay from "@/components/shared/PriceDisplay";
import type { Product } from "@/types";
import ProductImage from "./ProductImage";

export default function ProductCard({ product }: { product: Product }) {
  const { pathname, search } = useLocation();

  return (
    <Card className="tw-h-full tw-rounded-none tw-border-0 tw-shadow-none">
      <Link
        to={`/product/${product._id}`}
        state={{ fromHome: pathname === "/", search }}
        className="tw-group tw-block tw-text-foreground hover:tw-text-foreground focus-visible:tw-outline-offset-4"
      >
        <div className="tw-relative">
          <ProductImage product={product} />
          {product.quantity <= 0 && (
            <Badge className="tw-absolute tw-left-2 tw-top-2 tw-rounded-sm">Hết hàng</Badge>
          )}
        </div>
        <CardContent className="tw-p-0 tw-pt-3">
          <CardTitle className="tw-flex tw-items-start tw-justify-between tw-gap-1 tw-text-sm tw-font-medium tw-leading-5 sm:tw-text-base">
            {product.name}
            <ArrowUpRight size={17} strokeWidth={1.5} aria-hidden="true" className="tw-mt-0.5 tw-shrink-0" />
          </CardTitle>
          <div className="tw-mt-1 tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-1 tw-text-sm tw-text-muted-foreground">
            <PriceDisplay amount={product.price} />
            {product.numReviews > 0 && (
              <span className="tw-inline-flex tw-items-center tw-gap-1">
                <Star size={14} fill="currentColor" aria-label="Điểm đánh giá" />
                {product.averageRating.toFixed(1)}
              </span>
            )}
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
