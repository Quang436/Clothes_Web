import Notifications from "@/components/features/Notifications";
import { useEffect, useState, type FormEvent } from "react";
import { Heart, LogOut, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/core/hooks/useAuth";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { accountLinks, shopLinks } from "./storeNavigation";

function HeaderSearch({
  className = "",
  onSubmitted,
}: {
  className?: string;
  onSubmitted?: () => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (location.pathname === "/shop") {
      const params = new URLSearchParams(location.search);
      setQuery(params.get("name") ?? "");
    } else {
      setQuery("");
    }
  }, [location.pathname, location.search]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    const next = new URLSearchParams(location.pathname === "/shop" ? location.search : "");
    if (trimmed) {
      next.set("name", trimmed);
    } else {
      next.delete("name");
    }
    next.delete("page");
    const searchStr = next.toString();
    navigate({ pathname: "/shop", search: searchStr ? `?${searchStr}` : "" });
    onSubmitted?.();
  }

  function handleClear() {
    setQuery("");
    if (location.pathname === "/shop") {
      const next = new URLSearchParams(location.search);
      next.delete("name");
      next.delete("page");
      const searchStr = next.toString();
      navigate({ pathname: "/shop", search: searchStr ? `?${searchStr}` : "" }, { replace: true });
    }
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={`tw-relative tw-flex tw-items-center ${className}`}
    >
      <button
        type="submit"
        aria-label="Tìm kiếm sản phẩm"
        className="tw-absolute tw-left-3 tw-inline-flex tw-items-center tw-justify-center tw-text-muted-foreground tw-transition-colors hover:tw-text-black"
      >
        <Search size={16} strokeWidth={1.6} aria-hidden="true" />
      </button>
      <Input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Tìm sản phẩm…"
        aria-label="Tìm kiếm sản phẩm"
        className="tw-h-10 tw-rounded-sm tw-border-border tw-bg-background tw-pl-9 tw-pr-8 tw-text-sm tw-shadow-none placeholder:tw-text-muted-foreground focus-visible:tw-border-black focus-visible:tw-ring-0"
      />
      {query && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Xóa từ khóa tìm kiếm"
          className="tw-absolute tw-right-2.5 tw-inline-flex tw-items-center tw-justify-center tw-text-muted-foreground tw-transition-colors hover:tw-text-black"
        >
          <X size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
      )}
    </form>
  );
}

function StoreMenu({ mobile = false }: { mobile?: boolean }) {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const title = mobile ? "Menu" : "Tài khoản";
  const links = [
    ...(mobile ? shopLinks : []),
    ...(loading ? [] : accountLinks(Boolean(user))),
  ];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={title}
        className={mobile ? "store-icon lg:tw-hidden" : "store-icon tw-hidden lg:tw-inline-flex"}
      >
        {mobile ? <Menu /> : <UserRound />}
      </SheetTrigger>
      <SheetContent
        side="right"
        aria-describedby={undefined}
        className="tw-overflow-y-auto tw-font-sans tw-text-foreground"
      >
        <SheetTitle className="tw-mb-6 tw-pr-10">{title}</SheetTitle>
        {mobile && (
          <HeaderSearch
            className="tw-mb-6 tw-w-full"
            onSubmitted={() => setOpen(false)}
          />
        )}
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
  const { user, loading } = useAuth();

  return (
    <header className="tw-sticky tw-top-0 tw-z-40 tw-bg-background">
      <div className="store-container tw-flex tw-min-h-20 tw-items-center tw-justify-between tw-gap-4 lg:tw-min-h-28">
        <Link to="/" className="store-wordmark">Clothes Web</Link>
        <nav aria-label="Điều hướng chính" className="tw-hidden tw-items-center tw-gap-10 lg:tw-flex">
          {shopLinks.map(({ to, label }) => (
            <NavLink key={to} to={to} className="store-link tw-py-2">
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="-tw-mr-2 tw-flex tw-items-center tw-gap-1 sm:tw-gap-2">
          <HeaderSearch className="tw-mr-2 tw-hidden md:tw-flex md:tw-w-52 xl:tw-w-64" />
          {user || loading ? (
            <StoreMenu />
          ) : (
            <div className="tw-mr-4 tw-hidden tw-items-center tw-gap-6 lg:tw-flex">
              <NavLink to="/login" className="store-link">Đăng nhập</NavLink>
              <Button asChild variant="store" size="lg">
                <Link to="/signup">Đăng ký</Link>
              </Button>
            </div>
          )}
            {user && <Notifications key={user._id} id={user._id}/>}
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
          <StoreMenu mobile />
        </div>
      </div>
    </header>
  );
}
