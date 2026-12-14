import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import leftPortrait from "@/assets/collection/left.webp";
import rightPortrait from "@/assets/collection/right.webp";
import topStrip from "@/assets/collection/top.webp";
import bottomStrip from "@/assets/collection/bottom.webp";

export default function CollectionBanner() {
  return (
    <section className="store-container store-hero" aria-labelledby="collection">
      <img className="store-portrait" src={leftPortrait} alt="" />
      <div className="store-campaign">
        <img src={topStrip} alt="" />
        <div className="store-campaign-copy">
          <h1 id="collection">Autumn <span>Edit</span></h1>
          <p>Bộ sưu tập mới</p>
          <Button asChild variant="store" size="lg" className="tw-uppercase">
            <Link to="/shop">Khám phá ngay</Link>
          </Button>
        </div>
        <img src={bottomStrip} alt="" />
      </div>
      <img className="store-portrait" src={rightPortrait} alt="" />
    </section>
  );
}
