import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import PriceDisplay from "@/components/shared/PriceDisplay";
import ProductImage from "@/components/features/product/ProductImage";
import { catalog } from "@/data/catalog";

export default function ProductDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const product = catalog.find((item) => item._id === id && !item.isDeleted);

  if (!product) {
    return (
      <div className="tw-space-y-6 tw-py-12 tw-text-center">
        <h1 className="store-heading">Không tìm thấy sản phẩm</h1>
        <Button asChild><Link to="/shop">Về cửa hàng</Link></Button>
      </div>
    );
  }

  return (
    <article className="tw-mx-auto tw-max-w-6xl">
      <Link
        to={{ pathname: state?.fromHome ? "/" : "/shop", search: state?.search }}
        className="store-link tw-mb-6 tw-inline-flex tw-items-center tw-gap-2 tw-text-sm"
      >
        <ArrowLeft size={16} aria-hidden="true" /> {state?.fromHome ? "Trang chủ" : "Cửa hàng"}
      </Link>
      <div className="tw-grid tw-items-start tw-gap-7 md:tw-grid-cols-2 md:tw-gap-12 lg:tw-gap-16">
        <ProductImage product={product} />
        <div className="md:tw-pt-3">
          <p className="store-label tw-mb-3 tw-text-muted-foreground">{product.category.name}</p>
          <h1 className="store-heading tw-text-[clamp(1.875rem,3vw,2.5rem)]">{product.name}</h1>
          <PriceDisplay amount={product.price} className="tw-mt-5 tw-block tw-text-2xl tw-text-black" />
          <p className="tw-my-7 tw-border-y tw-py-6 tw-leading-7 tw-text-muted-foreground">{product.description}</p>
          {product.quantity > 0 ? (
            <div>
              <h2 className="store-subheading tw-mb-4">Kích thước</h2>
              <div className="tw-flex tw-flex-wrap tw-gap-3">
                {product.sizes.map((size) => (
                  <Badge key={size} variant="outline" className="tw-size-11 tw-justify-center tw-text-sm tw-font-normal">{size}</Badge>
                ))}
              </div>
            </div>
          ) : <Badge>Hết hàng</Badge>}
          <Button asChild variant="store" className="tw-mt-9 tw-h-12 tw-w-full tw-gap-4">
            <Link to="/shop">Xem thêm sản phẩm <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

