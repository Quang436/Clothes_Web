import { Heart, LogOut, Menu, ShoppingBag, UserRound } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/core/hooks/useAuth";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { accountLinks, shopLinks } from "./storeNavigation";

function StoreMenu({ mobile = false }: { mobile?: boolean }) {
  const { user, loading, logout } = useAuth();
  const title = mobile ? "Menu" : "Tài khoản";
  const links = [
    ...(mobile ? shopLinks : []),
    ...(loading ? [] : accountLinks(Boolean(user))),
  ];

  return (
    <Sheet>
      <SheetTrigger
        aria-label={title}
        className={mobile ? "store-icon md:tw-hidden" : "store-icon tw-hidden md:tw-inline-flex"}
      >
        {mobile ? <Menu /> : <UserRound />}
      </SheetTrigger>
      <SheetContent
        side={mobile ? "left" : "right"}
        aria-describedby={undefined}
        className="tw-overflow-y-auto tw-font-sans tw-text-foreground"
      >
        <SheetTitle className="tw-mb-8 tw-pr-10">{title}</SheetTitle>
        {user && <p className="tw-break-words tw-text-sm tw-text-muted-foreground">{user.name}</p>}
        <nav aria-label={title} className="tw-flex tw-flex-col">
          {links.map(({ to, label }) => (
            <SheetClose key={to} asChild>
              <NavLink to={to} className="store-link tw-border-b tw-py-4">
                {label}
              </NavLink>
            </SheetClose>
          ))}
        </nav>
        {loading && <p role="status" className="tw-mt-4 tw-text-sm">Đang tải tài khoản…</p>}
        {user && (
          <SheetClose onClick={logout} className="store-link tw-mt-6 tw-inline-flex tw-items-center tw-gap-2">
            <LogOut size={18} aria-hidden="true" />
            Đăng xuất
          </SheetClose>
        )}
      </SheetContent>
    </Sheet>
  );
}

export default function Header() {
  const { totalQuantity } = useCart();

  return (
    <header className="tw-sticky tw-top-0 tw-z-40 tw-border-b tw-bg-background">
      <div className="store-container tw-grid tw-h-16 tw-grid-cols-[1fr_auto_1fr] tw-items-center md:tw-h-20">
        <div className="tw-flex -tw-ml-2 md:tw-ml-0">
          <StoreMenu mobile />
          <nav aria-label="Điều hướng chính" className="tw-hidden tw-gap-8 tw-text-sm md:tw-flex">
            {shopLinks.map(({ to, label }) => (
              <NavLink key={to} to={to} className="store-link tw-py-2">
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
        <Link to="/" className="store-wordmark">Clothes Web</Link>
        <div className="-tw-mr-2 tw-flex tw-items-center tw-justify-end md:tw-gap-1">
          <StoreMenu />
          <NavLink to="/wishlist" aria-label="Yêu thích" className="store-icon">
            <Heart />
          </NavLink>
          <NavLink to="/cart" aria-label={`Giỏ hàng, ${totalQuantity} sản phẩm`} className="store-icon tw-relative">
            <ShoppingBag />
            {totalQuantity > 0 && (
              <span className="tw-absolute tw-right-0 tw-top-0 tw-min-w-4 tw-rounded-full tw-bg-primary tw-px-1 tw-text-center tw-text-[10px] tw-leading-4 tw-text-primary-foreground">
                {totalQuantity > 99 ? "99+" : totalQuantity}
              </span>
            )}
          </NavLink>
        </div>
      </div>
    </header>
  );
}

