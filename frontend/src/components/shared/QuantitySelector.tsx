import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QuantitySelectorProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label?: string;
}

export default function QuantitySelector({ value, max, onChange, label = "Số lượng" }: QuantitySelectorProps) {
  return (
    <div role="group" aria-label={label} className="tw-inline-flex tw-w-fit tw-items-center tw-rounded-md tw-border tw-border-neutral-300">
      <Button type="button" size="icon" variant="ghost" aria-label="Giảm số lượng"
        disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus />
      </Button>
      <output className="tw-min-w-8 tw-px-1 tw-text-center tw-text-sm tw-tabular-nums">{value}</output>
      <Button type="button" size="icon" variant="ghost" aria-label="Tăng số lượng"
        disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus />
      </Button>
    </div>
  );
}
