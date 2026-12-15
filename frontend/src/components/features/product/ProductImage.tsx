import { useState } from "react";
import { ImageOff } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { resolveImageUrl } from "@/core/config/api";
import type { Product } from "@/types";

export default function ProductImage({ product }: { product: Product }) {
  const [failedImage, setFailedImage] = useState<string>();
  return (
    <AspectRatio ratio={3 / 4} className="tw-overflow-hidden tw-rounded-lg tw-bg-secondary">
      {product.image && product.image !== failedImage ? (
        <img
          src={resolveImageUrl(product.image)}
          alt=""
          loading="lazy"
          onError={() => setFailedImage(product.image)}
          className="tw-size-full tw-object-cover motion-safe:tw-transition-transform motion-safe:tw-duration-500 motion-safe:group-hover:tw-scale-105"
        />
      ) : (
        <div className="tw-grid tw-h-full tw-place-items-center tw-text-muted-foreground">
          <ImageOff aria-label="Chưa có ảnh sản phẩm" />
        </div>
      )}
    </AspectRatio>
  );
}
