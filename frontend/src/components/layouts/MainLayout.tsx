import { useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import Header from "../features/Header";
import Footer from "../features/Footer";

export default function MainLayout() {
  const { pathname } = useLocation();

  const pageKey = /^\/(login|signup)\/?$/i.test(pathname) ? "customer-auth" : pathname;

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pageKey]);

  return (
    <div id="store-top" className="tw-flex tw-min-h-dvh tw-flex-col tw-bg-background tw-font-sans tw-text-foreground">
      <a href="#content" className="tw-sr-only focus:tw-not-sr-only focus:tw-p-3 focus:tw-text-foreground">
        Đến nội dung chính
      </a>
      <Header />
      <main
        key={pageKey}
        id="content"
        tabIndex={-1}
        className={cn("page-enter tw-flex-1 tw-scroll-mt-28", pathname !== "/" && "store-container tw-pt-5 tw-pb-14 md:tw-pt-10 md:tw-pb-20")}
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

