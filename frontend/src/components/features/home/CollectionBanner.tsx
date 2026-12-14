import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import autumnEdit from "@/assets/autumn-edit.webp";

export default function CollectionBanner() {
  return (
    <section className="store-hero" aria-labelledby="collection">
      <img className="store-hero-image" src={autumnEdit} width={1921} height={819} alt="" />
      <div className="store-container tw-relative tw-pb-12 md:tw-pb-0">
        <p className="store-label tw-mb-4 tw-flex tw-items-center tw-gap-4">
          <span className="tw-h-px tw-w-10 tw-bg-current" />
          Bộ sưu tập mới
        </p>
        <h1 id="collection" className="store-display tw-mb-8">
          Autumn <em>Edit</em>
        </h1>
        <Button asChild className="tw-h-12 tw-gap-6 tw-rounded-sm tw-bg-background tw-px-6 tw-text-foreground tw-shadow-none hover:tw-bg-secondary">
          <Link to="/shop">
            Khám phá ngay <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
