import { ArrowUp } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/core/hooks/useAuth";
import { accountLinks, shopLinks } from "./storeNavigation";

export default function Footer() {
  const { user, loading } = useAuth();
  const columns = [
    { title: "Mua sắm", links: [...shopLinks, { to: "/cart", label: "Giỏ hàng" }] },
    { title: "Tài khoản", links: loading ? [] : accountLinks(Boolean(user)) },
  ];

  return (
    <footer className="tw-bg-secondary">
      <div className="store-container">
        <div className="tw-relative tw-grid tw-grid-cols-2 tw-gap-y-9 tw-py-10 md:tw-grid-cols-[2fr_1fr_1fr_auto] md:tw-py-14">
          <div className="tw-col-span-2 md:tw-col-span-1">
            <Link className="store-wordmark" to="/">Clothes Web</Link>
            <p className="tw-mb-0 tw-mt-3 tw-text-sm tw-text-muted-foreground">
              Trang phục tối giản cho mỗi ngày.
            </p>
          </div>
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title} className="tw-flex tw-flex-col tw-items-start tw-text-sm">
              <h2 className="store-label tw-mb-3">{title}</h2>
              {links.map(({ to, label }) => (
                <Link key={to} to={to} className="store-link tw-py-1.5">{label}</Link>
              ))}
            </nav>
          ))}
          <a href="#store-top" aria-label="Về đầu trang" className="store-icon tw-absolute tw-right-0 tw-top-8 tw-rounded-full tw-border tw-border-foreground/25 md:tw-static">
            <ArrowUp />
          </a>
        </div>
        <div className="tw-flex tw-flex-wrap tw-justify-between tw-gap-2 tw-border-t tw-py-5 tw-text-xs tw-text-muted-foreground">
          <span>© {new Date().getFullYear()} Clothes Web</span>
          <span>Đồ án MERN Stack · Quang, Trường, Dương</span>
        </div>
      </div>
    </footer>
  );
}

