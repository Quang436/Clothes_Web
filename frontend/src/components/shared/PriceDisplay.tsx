import { cn } from "@/lib/utils";

const currency = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });

export default function PriceDisplay({ amount, className }: { amount: number; className?: string }) {
  return <span className={cn("tw-whitespace-nowrap tw-tabular-nums", className)}>{currency.format(amount)}</span>;
}
