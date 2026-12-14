import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Category } from "@/types";

interface CategoryFilterProps {
  categories: Category[];
  value: string;
  onChange: (slug: string) => void;
}

export default function CategoryFilter({ categories, value, onChange }: CategoryFilterProps) {
  return (
    <ToggleGroup
      type="single"
      aria-label="Danh mục sản phẩm"
      value={value || "all"}
      onValueChange={(slug) => onChange(slug === "all" ? "" : slug)}
      className="tw-flex-wrap tw-justify-between tw-gap-x-2 tw-gap-y-0 sm:tw-justify-start sm:tw-gap-x-6"
    >
      {[{ slug: "all", name: "Tất cả" }, ...categories].map(({ slug, name }) => (
        <ToggleGroupItem
          key={slug}
          value={slug}
          className="tw-h-10 tw-rounded-none tw-px-0 tw-text-xs tw-font-normal tw-text-muted-foreground tw-underline-offset-8 hover:tw-bg-transparent hover:tw-text-foreground data-[state=on]:tw-bg-transparent data-[state=on]:tw-text-foreground data-[state=on]:tw-underline sm:tw-text-sm"
        >
          {name}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
