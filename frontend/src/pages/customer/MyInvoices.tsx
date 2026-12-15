import { useState } from "react";
import { ChevronRight, PackageOpen } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import OrderDetails from "@/components/features/order/OrderDetails";
import OrderStatus from "@/components/features/order/OrderStatus";
import ProductImage from "@/components/features/product/ProductImage";
import StoreQueryStatus from "@/components/features/product/StoreQueryStatus";
import PriceDisplay from "@/components/shared/PriceDisplay";
import { INVOICE_STATUS_LABELS } from "@/core/config/constant";
import { useStoreQuery } from "@/core/hooks/useStoreQuery";
import { invoiceService } from "@/core/services/invoice.service";
import type { Invoice } from "@/types";

function OrderRow({ invoice }: { invoice: Invoice }) {
  const first = invoice.items[0];
  const quantity = invoice.items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <li className="tw-border-b">
      <Link to={"?order=" + invoice._id} replace
        className="tw-grid tw-grid-cols-[4rem_minmax(0,1fr)_auto] tw-items-center tw-gap-x-4 tw-gap-y-3 tw-py-5 tw-text-foreground hover:tw-bg-secondary hover:tw-text-black sm:tw-grid-cols-[5rem_minmax(0,1fr)_9rem_8rem_auto] sm:tw-px-3">
        <div className="tw-row-span-2 sm:tw-row-span-1">
          <ProductImage product={first.product} />
        </div>
        <div className="tw-min-w-0">
          <p className="tw-mb-1 tw-text-xs tw-text-muted-foreground">
            #{invoice._id.slice(-8).toUpperCase()}
            {invoice.createdAt && " · " + new Date(invoice.createdAt).toLocaleDateString("vi-VN")}
          </p>
          <h2 className="tw-mb-1 tw-truncate tw-text-base tw-font-medium">{first.product.name}</h2>
          <span className="tw-text-sm tw-text-muted-foreground">{quantity} sản phẩm</span>
        </div>
        <div className="tw-col-start-2 tw-flex tw-flex-wrap tw-items-center tw-gap-2 sm:tw-contents">
          <OrderStatus invoice={invoice} />
          <PriceDisplay amount={invoice.totalAmount} className="tw-text-right tw-text-sm tw-font-medium sm:tw-text-base" />
        </div>
        <ChevronRight aria-hidden="true" size={18} className="tw-col-start-3 tw-row-span-2 tw-row-start-1 sm:tw-col-start-auto sm:tw-row-span-1" />
      </Link>
    </li>
  );
}

export default function MyInvoices() {
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const query = useStoreQuery(invoiceService.getMyInvoices);
  const invoices = query.data?.invoices || [];
  const visible = invoices.filter((invoice) => filter === "all" || invoice.status === filter);
  const selected = invoices.find((invoice) => invoice._id === params.get("order"));
  const close = () => setParams({}, { replace: true });

  return (
    <section className="tw-mx-auto tw-max-w-5xl">
      <h1 className="store-heading tw-mb-8 tw-text-center md:tw-mb-12">Đơn hàng của tôi</h1>
      {!query.data ? (
        <StoreQueryStatus query={query} label="đơn hàng" />
      ) : (
        <>
          {invoices.length > 0 && (
            <ToggleGroup type="single" aria-label="Trạng thái đơn hàng" value={filter}
              onValueChange={(value) => { if (value) setFilter(value); setNotice(""); }}
              className="tw-mb-6 tw-flex-wrap tw-gap-2">
              {Object.entries({ all: "Tất cả", ...INVOICE_STATUS_LABELS, pending: "Đang chờ" }).map(([key, label]) => (
                <ToggleGroupItem key={key} value={key}
                  className="tw-bg-secondary tw-px-3 tw-text-xs tw-font-normal data-[state=on]:tw-bg-black data-[state=on]:tw-text-white sm:tw-text-sm">
                  {label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
          {notice && <p role="status" className="tw-text-center tw-text-sm">{notice}</p>}
          {params.has("order") && !selected && (
            <p role="alert" className="tw-text-center tw-text-sm">Không tìm thấy đơn hàng. <Button variant="link" onClick={close}>Đóng</Button></p>
          )}
          {visible.length ? (
            <ul className="tw-m-0 tw-list-none tw-border-t tw-p-0">
              {visible.map((invoice) => <OrderRow key={invoice._id} invoice={invoice} />)}
            </ul>
          ) : (
            <div className="tw-py-14 tw-text-center">
              <PackageOpen size={44} strokeWidth={1.25} aria-hidden="true" />
              <p className="tw-my-5">{invoices.length ? "Không có đơn hàng ở trạng thái này." : "Bạn chưa có đơn hàng nào."}</p>
              {invoices.length ? (
                <Button variant="outline" onClick={() => setFilter("all")}>Xem tất cả đơn hàng</Button>
              ) : (
                <Button asChild variant="store" size="lg"><Link to="/shop">Khám phá cửa hàng</Link></Button>
              )}
            </div>
          )}
          {selected && (
            <OrderDetails invoice={selected} onClose={close} onCancelled={() => {
              close();
              setNotice("Đã hủy đơn #" + selected._id.slice(-8).toUpperCase() + ".");
              query.retry();
            }} />
          )}
        </>
      )}
    </section>
  );
}

