import Discovery from "@/components/features/product/Discovery";
import { useCallback } from "react";
import { isAxiosError } from "axios";
import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import PriceDisplay from "@/components/shared/PriceDisplay";
import ProductImage from "@/components/features/product/ProductImage";
import ProductPurchase from "@/components/features/product/ProductPurchase";
import WishlistButton from "@/components/features/product/WishlistButton";
import StoreQueryStatus from "@/components/features/product/StoreQueryStatus";
import ReviewSection from "@/components/features/ReviewSection";
import { PRODUCT_COLOR_SWATCHES } from "@/core/config/constant";
import { useStoreQuery } from "@/core/hooks/useStoreQuery";
import { productService } from "@/core/services/product.service";

export default function ProductDetail() {
  const { id = "" } = useParams();
  const { state } = useLocation();
  const loadProduct = useCallback((signal: AbortSignal) => productService.getById(id, signal), [id]);
  const query = useStoreQuery(loadProduct);
  const product = query.data;
  const [back, backLabel] = state?.fromCart ? ["/cart", "Giỏ hàng"]
    : state?.fromWishlist ? ["/wishlist", "Yêu thích"]
    : state?.fromHome ? ["/", "Trang chủ"]
    : ["/shop", "Cửa hàng"];

  const status = isAxiosError(query.error) ? query.error.response?.status : undefined;
  if (status === 400 || status === 404) {
    return (
      <div className="tw-space-y-6 tw-py-12 tw-text-center">
        <h1 className="store-heading">Không tìm thấy sản phẩm</h1>
        <Button asChild variant="store"><Link to={back}>Về {backLabel.toLowerCase()}</Link></Button>
      </div>
    );
  }

  if (!product) return <StoreQueryStatus query={query} label="chi tiết sản phẩm" />;

  return (
    <article key={product._id} className="tw-mx-auto tw-max-w-6xl">
      <Link to={{ pathname: back, search: state?.search }}
        className="store-link tw-mb-6 tw-inline-flex tw-items-center tw-gap-2 tw-text-sm">
        <ArrowLeft size={16} aria-hidden="true" /> {backLabel}
      </Link>
      <div className="tw-grid tw-items-start tw-gap-7 md:tw-grid-cols-2 md:tw-gap-10 lg:tw-gap-20">
        <div className="tw-mx-auto tw-w-full tw-max-w-[29rem]">
          <div className="product-zoom" onMouseMove={e=>{const rect=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty("--focus",((e.clientX-rect.left)/rect.width*100)+"% "+((e.clientY-rect.top)/rect.height*100)+"%")}}><ProductImage product={product} /></div>
        </div>
        <div className="tw-min-w-0 md:tw-pt-3">
          <div className="tw-flex tw-items-start tw-justify-between tw-gap-4">
            <div className="tw-min-w-0 tw-break-words">
              {product.category && typeof product.category !== "string" && (
                <p className="store-label tw-mb-3 tw-text-muted-foreground">{product.category.name}</p>
              )}
              <h1 className="store-heading tw-text-[clamp(1.875rem,3vw,2.5rem)]">{product.name}</h1>
            </div>
            <WishlistButton productId={product._id} />
          </div>
          <PriceDisplay amount={product.price} className="tw-mt-5 tw-block tw-text-2xl tw-text-black" />
          {(product.color || product.ageGroup) && (
            <div className="tw-mt-4 tw-flex tw-flex-wrap tw-items-center tw-gap-4 tw-text-sm tw-text-muted-foreground">
              {product.color && (
                <span className="tw-inline-flex tw-items-center tw-gap-2">
                  <span>Màu sắc:</span>
                  {PRODUCT_COLOR_SWATCHES[product.color] && (
                    <span
                      aria-hidden="true"
                      className="tw-inline-block tw-size-3.5 tw-rounded-full tw-border tw-border-neutral-300"
                      style={{ backgroundColor: PRODUCT_COLOR_SWATCHES[product.color] }}
                    />
                  )}
                  <strong className="tw-font-medium tw-text-foreground">{product.color}</strong>
                </span>
              )}
              {product.ageGroup && (
                <span className="tw-inline-flex tw-items-center tw-gap-1.5">
                  <span>Độ tuổi:</span>
                  <strong className="tw-font-medium tw-text-foreground">{product.ageGroup}</strong>
                </span>
              )}
            </div>
          )}
          {product.description && (
            <p className="tw-mb-0 tw-mt-4 tw-whitespace-pre-line tw-break-words tw-text-sm tw-leading-7 tw-text-muted-foreground">
              {product.description}
            </p>
          )}
          <div className="tw-mt-6 tw-border-t tw-pt-6">
            <ProductPurchase product={product} />
          </div>
        </div>
      </div>
      <ReviewSection productId={product._id} />
      <Discovery product={product}/>
    </article>
  );
}

