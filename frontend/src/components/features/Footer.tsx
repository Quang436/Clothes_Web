import { ArrowUp } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/core/hooks/useAuth";
import { accountLinks, shopLinks } from "./storeNavigation";

export default function Footer() {
  const { user, loading } = useAuth();
  const links = [
    ...shopLinks,
    { to: "/cart", label: "Giỏ hàng" },
    ...(loading ? [] : accountLinks(Boolean(user))),
  ];

  return (
    <footer className="tw-border-t tw-bg-background">
      <div className="store-container tw-py-8 md:tw-pt-12">
        <div className="tw-grid tw-grid-cols-[1fr_auto] tw-items-center tw-gap-6 lg:tw-grid-cols-[auto_1fr_auto]">
          <div>
            <Link className="store-wordmark" to="/">Clothes Web</Link>
            <p className="tw-mb-0 tw-mt-2 tw-text-xs tw-text-muted-foreground">
              Trang phục tối giản cho mỗi ngày.
            </p>
          </div>
          <nav aria-label="Chân trang" className="tw-col-span-2 tw-grid tw-grid-cols-2 tw-gap-x-6 tw-text-sm sm:tw-flex sm:tw-flex-wrap lg:tw-col-span-1 lg:tw-justify-end">
            {links.map(({ to, label }) => (
              <Link key={to} to={to} className="store-link tw-py-2">{label}</Link>
            ))}
          </nav>
          <a href="#store-top" aria-label="Về đầu trang" className="store-icon tw-col-start-2 tw-row-start-1 tw-rounded-full tw-border tw-border-foreground lg:tw-col-start-3">
            <ArrowUp />
          </a>
        </div>
        <p className="tw-mb-0 tw-mt-8 tw-text-balance tw-text-center tw-text-xs tw-leading-6 tw-text-muted-foreground">
          © {new Date().getFullYear()} Clothes Web · Đồ án MERN Stack · Quang, Trường, Dương
        </p>
      </div>
    </footer>
  );
}

