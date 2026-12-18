import Notifications from "@/components/features/Notifications";
import React from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Settings2,
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ReceiptText,
  Tags,
  TicketPercent,
  Users,
} from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuth } from "../../core/hooks/useAuth";
import AdminThemeProvider from "./AdminThemeProvider";

const ADMIN_NAV_ITEMS = [
  {
    to: "/admin/dashboard",
    label: "Tổng quan",
    eyebrow: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/admin/products",
    label: "Sản phẩm",
    eyebrow: "Kho hàng",
    icon: Package,
  },
  {
    to: "/admin/categories",
    label: "Danh mục",
    eyebrow: "Phân loại",
    icon: Tags,
  },
  {
    to: "/admin/invoices",
    label: "Hóa đơn",
    eyebrow: "Đơn hàng",
    icon: ReceiptText,
  },
  {
    to: "/admin/users",
    label: "Người dùng",
    eyebrow: "Tài khoản",
    icon: Users,
  },
  {
    to: "/admin/coupons",
    label: "Mã giảm giá",
    eyebrow: "Khuyến mãi",
    icon: TicketPercent,
  },
  {to:"/admin/tools",label:"Vận hành",eyebrow:"Quản lý",icon:Settings2},
];

// Phụ trách: Quang (đồng bộ phong cách tối giản FASCO)
const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const currentNav =
    ADMIN_NAV_ITEMS.find((item) => location.pathname.startsWith(item.to)) ||
    ADMIN_NAV_ITEMS[0];

  const navIndex = ADMIN_NAV_ITEMS.indexOf(currentNav);
  const previousIndex = React.useRef(navIndex);
  const panel = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    const offset = navIndex < previousIndex.current ? -14 : 14;
    previousIndex.current = navIndex;
    window.scrollTo({ top: 0, behavior: "instant" });
    panel.current?.style.setProperty("--admin-offset", offset + "px");
  }, [navIndex]);

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  const renderNavLinks = (isMobile = false) => (
    <nav aria-label="Điều hướng quản trị" className="admin-nav tw-flex tw-flex-col tw-gap-1">
      {ADMIN_NAV_ITEMS.map(({ to, label, icon: Icon }) => {
        const linkEl = (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "tw-flex tw-items-center tw-gap-3 tw-rounded-md tw-px-3.5 tw-py-2.5 tw-text-sm tw-font-normal tw-no-underline tw-transition-colors",
                isActive
                  ? "tw-bg-black tw-text-white hover:tw-text-white"
                  : "tw-text-muted-foreground hover:tw-bg-secondary hover:tw-text-black"
              )
            }
          >
            <Icon size={17} strokeWidth={1.6} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        );

        return isMobile ? (
          <SheetClose key={to} asChild>
            {linkEl}
          </SheetClose>
        ) : (
          linkEl
        );
      })}
    </nav>
  );

  return (
    <AdminThemeProvider>
      <div className="tw-flex tw-min-h-screen tw-bg-secondary">
        {/* Sidebar Desktop */}
        <aside className="tw-sticky tw-top-0 tw-hidden tw-h-dvh tw-w-64 tw-shrink-0 tw-overflow-y-auto tw-flex-col tw-border-r tw-border-border tw-bg-background lg:tw-flex">
          <div className="tw-border-b tw-border-border tw-px-6 tw-py-6">
            <Link
              to="/admin/dashboard"
              className="store-wordmark tw-block"
              style={{ fontSize: "1.45rem" }}
            >
              Clothes Web
            </Link>
            <p className="store-label tw-mb-0 tw-mt-2 tw-text-muted-foreground">
              Quản trị cửa hàng
            </p>
          </div>

          <div className="tw-flex-1 tw-px-4 tw-py-6">{renderNavLinks(false)}</div>

          <div className="tw-border-t tw-border-border tw-p-4">
            {user && (
              <div className="tw-mb-3 tw-rounded-md tw-bg-secondary tw-px-3 tw-py-2.5">
                <p className="tw-mb-0 tw-truncate tw-text-sm tw-font-medium tw-text-foreground">
                  {user.name}
                </p>
                <p className="tw-mb-0 tw-truncate tw-text-xs tw-text-muted-foreground">
                  {user.email}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="pressable tw-flex tw-w-full tw-items-center tw-justify-center tw-gap-2 tw-rounded-md tw-border tw-border-border tw-bg-background tw-px-3 tw-py-2 tw-text-sm tw-text-foreground tw-transition-colors hover:tw-border-black hover:tw-bg-black hover:tw-text-white"
            >
              <LogOut size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="tw-flex tw-min-w-0 tw-flex-1 tw-flex-col">
          <header className="tw-sticky tw-top-0 tw-z-30 tw-flex tw-h-16 tw-items-center tw-justify-between tw-border-b tw-border-border tw-bg-background/95 tw-px-4 tw-backdrop-blur sm:tw-px-8">
            <div className="tw-flex tw-items-center tw-gap-3">
              {/* Mobile Sidebar Drawer */}
              <Sheet>
                <SheetTrigger
                  aria-label="Mở menu quản trị"
                  className="store-icon lg:tw-hidden"
                >
                  <Menu />
                </SheetTrigger>
                <SheetContent
                  side="left"
                  aria-describedby={undefined}
                  className="tw-flex tw-flex-col tw-font-sans tw-text-foreground"
                >
                  <SheetTitle className="tw-mb-6">
                    <span
                      className="store-wordmark tw-block"
                      style={{ fontSize: "1.35rem" }}
                    >
                      Clothes Web
                    </span>
                    <span className="store-label tw-mt-1 tw-block tw-text-muted-foreground">
                      Quản trị cửa hàng
                    </span>
                  </SheetTitle>
                  <div className="tw-flex-1">{renderNavLinks(true)}</div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="pressable tw-mt-6 tw-flex tw-w-full tw-items-center tw-justify-center tw-gap-2 tw-rounded-md tw-border tw-border-border tw-py-2.5 tw-text-sm hover:tw-bg-black hover:tw-text-white"
                  >
                    <LogOut size={15} strokeWidth={1.6} />
                    <span>Đăng xuất</span>
                  </button>
                </SheetContent>
              </Sheet>

              <div key={currentNav.to} className="page-enter">
                <p className="store-label tw-mb-0 tw-text-muted-foreground">
                  {currentNav.eyebrow}
                </p>
                <p className="tw-mb-0 tw-text-sm tw-font-medium tw-text-foreground">
                  {currentNav.label}
                </p>
              </div>
            </div>

            <div className="tw-flex tw-items-center tw-gap-4">
            {user && <Notifications key={user._id} id={user._id}/>}
              <Link
                to="/"
                className="store-link tw-inline-flex tw-items-center tw-gap-1.5 tw-text-sm"
              >
                <span>Xem cửa hàng</span>
                <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="pressable tw-inline-flex tw-items-center tw-gap-1.5 tw-rounded-md tw-border tw-border-border tw-px-3 tw-py-1.5 tw-text-xs tw-text-foreground tw-transition-colors hover:tw-border-black hover:tw-bg-black hover:tw-text-white lg:tw-hidden"
              >
                <LogOut size={14} strokeWidth={1.6} />
                <span>Thoát</span>
              </button>
            </div>
          </header>

          <main className="tw-flex-1 tw-p-4 sm:tw-p-8">
            <div ref={panel} key={currentNav.to} className="admin-panel tw-mx-auto tw-max-w-7xl">
              <React.Suspense fallback={<p role="status" className="tw-py-8 tw-text-center">Đang tải…</p>}>
                <Outlet />
              </React.Suspense>
            </div>
          </main>
        </div>
      </div>
    </AdminThemeProvider>
  );
};

export default AdminLayout;
