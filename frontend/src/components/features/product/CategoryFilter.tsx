import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

interface CategoryFilterProps {
  categories: Category[];
  value: string;
  onChange: (slug: string) => void;
  sidebar?: boolean;
}

export default function CategoryFilter({ categories, value, onChange, sidebar }: CategoryFilterProps) {
  return (
    <ToggleGroup
      type="single"
      aria-label="Danh mục sản phẩm"
      value={value || "__all__"}
      onValueChange={(slug) => onChange(slug === "__all__" ? "" : slug)}
      className={cn(
        "tw-flex-wrap tw-gap-1 sm:tw-gap-2",
        sidebar ? "tw-justify-start lg:tw-flex-col lg:tw-items-stretch" : "md:tw-gap-4"
      )}
    >
      {[{ slug: "__all__", name: "Tất cả" }, ...categories].map(({ slug, name }) => (
        <ToggleGroupItem
          key={slug}
          value={slug}
          className={cn(
            "tw-h-10 tw-rounded-md tw-px-0.5 tw-text-xs tw-font-normal min-[380px]:tw-px-2 sm:tw-px-3 sm:tw-text-sm",
            "tw-bg-secondary tw-text-muted-foreground hover:tw-bg-neutral-200 hover:tw-text-black",
            "data-[state=on]:tw-bg-black data-[state=on]:tw-text-white",
            sidebar
              ? [
                  "lg:tw-justify-start lg:tw-bg-transparent lg:tw-px-0 lg:tw-underline-offset-4",
                  "lg:hover:tw-bg-transparent lg:hover:tw-underline",
                  "lg:data-[state=on]:tw-bg-transparent lg:data-[state=on]:tw-font-medium lg:data-[state=on]:tw-text-black lg:data-[state=on]:tw-underline",
                ]
              : "sm:tw-min-w-24 md:tw-h-12 lg:tw-min-w-40 lg:data-[state=on]:tw-shadow-lg"
          )}
        >
          {name}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
