import { useState } from "react";
import { Heart, LoaderCircle } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/core/hooks/useAuth";
import { wishlistService } from "@/core/services/wishlist.service";

export default function WishlistButton({ productId }: { productId: string }) {
  const { user, loading, setUser } = useAuth();
  const location = useLocation();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const saved = user?.wishlist?.some((item) => (typeof item === "string" ? item : item._id) === productId);
  const label = saved ? "Bỏ yêu thích" : "Thêm vào yêu thích";

  async function toggle() {
    if (pending || !user) return;
    setPending(true);
    setError(false);
    try {
      const { data } = await (saved ? wishlistService.remove(productId) : wishlistService.add(productId));
      setUser((current) => current?._id === user._id ? { ...current, wishlist: data.wishlist } : current);
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  const style = "tw-size-11 tw-shrink-0 tw-rounded-full tw-text-foreground tw-shadow-none [&_svg]:tw-size-5 [&_svg]:tw-stroke-[1.6]";
  if (!user && !loading) {
    return (
      <Button variant="outline" size="icon" className={style} asChild>
        <Link to="/login" state={{ from: location }} aria-label={label} title={label}><Heart /></Link>
      </Button>
    );
  }

  return (
    <div className="tw-relative">
      <Button variant="outline" size="icon" className={style} aria-label={label} title={label}
        aria-pressed={Boolean(saved)} disabled={pending || loading} onClick={toggle}>
        {pending ? <LoaderCircle className="tw-animate-spin" /> : <Heart fill={saved ? "currentColor" : "none"} />}
      </Button>
      {error && (
        <p role="alert" className="tw-absolute tw-right-0 tw-top-12 tw-z-10 tw-w-52 tw-rounded-md tw-border tw-bg-white tw-p-3 tw-text-sm tw-text-destructive">
          Không thể cập nhật yêu thích. Vui lòng thử lại.
        </p>
      )}
    </div>
  );
}
