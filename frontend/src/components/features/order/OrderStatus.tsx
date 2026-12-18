import { Badge } from "@/components/ui/badge";
import { INVOICE_STATUS_LABELS } from "@/core/config/constant";
import { cn } from "@/lib/utils";
import type { Invoice, InvoiceStatus } from "@/types";

const colors: Record<InvoiceStatus, string> = {
  confirmed: "tw-bg-blue-50 tw-text-blue-900",
  pending: "tw-bg-amber-50 tw-text-amber-900",
  paid: "tw-bg-emerald-50 tw-text-emerald-800",
  shipped: "tw-bg-sky-50 tw-text-sky-900",
  completed: "tw-bg-neutral-100 tw-text-neutral-800",
  cancelled: "tw-bg-red-50 tw-text-red-800",
};

export default function OrderStatus({ invoice }: { invoice: Invoice }) {
  const { status, paymentMethod } = invoice;
  const label = status === "pending" && paymentMethod === "stripe"
    ? "Chờ thanh toán"
    : INVOICE_STATUS_LABELS[status];

  return (
    <Badge variant="outline" className={cn("tw-w-fit tw-whitespace-nowrap tw-rounded-full tw-border-0 tw-py-1.5 tw-font-medium", colors[status])}>
      {label}
    </Badge>
  );
}
