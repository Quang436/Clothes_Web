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
    <article className="tw-mx-auto tw-max-w-5xl">
      <Link
        to={{ pathname: state?.fromHome ? "/" : "/shop", search: state?.search }}
        className="store-link tw-mb-6 tw-inline-flex tw-items-center tw-gap-2 tw-text-sm"
      >
        <ArrowLeft size={16} aria-hidden="true" /> {state?.fromHome ? "Trang chủ" : "Cửa hàng"}
      </Link>
      <div className="tw-grid tw-items-center tw-gap-6 md:tw-grid-cols-2 md:tw-gap-14">
        <ProductImage product={product} />
        <div>
          <p className="store-label tw-mb-3 tw-text-muted-foreground">{product.category.name}</p>
          <h1 className="store-heading">{product.name}</h1>
          <PriceDisplay amount={product.price} className="tw-mt-4 tw-block tw-text-lg" />
          <p className="tw-my-6 tw-border-t tw-pt-6 tw-leading-7 tw-text-muted-foreground">{product.description}</p>
          {product.quantity > 0 ? (
            <div className="tw-flex tw-flex-wrap tw-items-center tw-gap-2">
              <span className="tw-mr-2 tw-text-sm">Kích thước</span>
              {product.sizes.map((size) => (
                <Badge key={size} variant="outline" className="tw-rounded-sm tw-p-2">{size}</Badge>
              ))}
            </div>
          ) : <Badge>Hết hàng</Badge>}
          <Button asChild className="tw-mt-8 tw-h-12 tw-gap-4 tw-px-6">
            <Link to="/shop">Xem thêm sản phẩm <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

