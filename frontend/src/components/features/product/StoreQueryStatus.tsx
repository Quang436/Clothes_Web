import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StoreQueryStatusProps {
  label: string;
  query: { error?: unknown; retry: () => void };
}

export default function StoreQueryStatus({ label, query }: StoreQueryStatusProps) {
  if (query.error) {
    return (
      <div role="alert" className="tw-flex tw-flex-col tw-items-center tw-gap-3 tw-py-5 tw-text-center tw-text-sm">
        Không thể tải {label}.
        <Button variant="outline" size="sm" onClick={query.retry}>Thử lại</Button>
      </div>
    );
  }

  return (
    <div role="status" className="tw-flex tw-items-center tw-justify-center tw-gap-2 tw-py-5 tw-text-sm tw-text-muted-foreground">
      <LoaderCircle aria-hidden="true" className="tw-size-4 motion-safe:tw-animate-spin" />
      Đang tải {label}…
    </div>
  );
}
