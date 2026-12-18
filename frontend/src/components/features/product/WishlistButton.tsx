import { useState } from "react";
import { Heart, LoaderCircle } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/core/hooks/useAuth";
import { wishlistService } from "@/core/services/wishlist.service";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  productId: string;
  productName?: string;
}

export default function WishlistButton({ productId, productName }: WishlistButtonProps) {
  const { user, loading, setUser } = useAuth();
  const location = useLocation();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const saved = user?.wishlist?.some((item) => (typeof item === "string" ? item : item._id) === productId);
  const action = saved ? "Bỏ yêu thích" : "Thêm vào yêu thích";
  const label = productName ? `${action} – ${productName}` : action;

  async function toggle() {
    if (pending || !user) return;
    setPending(true);
    setError(false);
    try {
      const { data } = await (saved ? wishlistService.remove(productId) : wishlistService.add(productId));
      setUser((current) => {
        if (current?._id !== user._id) return current;
        if (current.wishlist === user.wishlist || typeof current.wishlist?.[0] === "string") {
          return { ...current, wishlist: data.wishlist };
        }

        // Another card finished first. Apply only this product's change.
        const products = (current.wishlist ?? []).flatMap((item) =>
          typeof item === "string" || item._id === productId ? [] : [item]
        );
        const added = data.wishlist.find((item) => item._id === productId);
        return { ...current, wishlist: added ? [...products, added] : products };
      });
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  const style = cn(
    "tw-shrink-0 tw-rounded-full tw-text-foreground tw-shadow-none [&_svg]:tw-stroke-[1.6]",
    productName
      ? "tw-size-9 tw-border-0 tw-bg-white/90 hover:tw-bg-white/65 hover:tw-backdrop-blur-md"
      : "tw-size-11 [&_svg]:tw-size-5 hover:tw-bg-black/5 hover:tw-backdrop-blur-sm"
  );
  if (!user && !loading) {
    return (
      <Button variant="outline" size="icon" className={style} asChild>
        <Link to="/login" state={{ from: location }} aria-label={label} title={action}><Heart /></Link>
      </Button>
    );
  }

  return (
    <div className="tw-relative">
      <Button variant="outline" size="icon" className={style} aria-label={label} title={action}
        aria-pressed={Boolean(saved)} disabled={pending || loading} onClick={toggle}>
        {pending ? <LoaderCircle className="tw-animate-spin" /> : <Heart fill={saved ? "currentColor" : "none"} />}
      </Button>
      {error && (
        <p role="alert" className="tw-absolute tw-right-0 tw-top-full tw-z-10 tw-mt-1 tw-w-28 tw-rounded-md tw-border tw-bg-white tw-p-2 tw-text-xs tw-text-destructive sm:tw-w-52 sm:tw-text-sm">
          Không thể cập nhật yêu thích. Vui lòng thử lại.
        </p>
      )}
    </div>
  );
}
