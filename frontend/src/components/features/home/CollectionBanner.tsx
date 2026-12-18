import api,{resolveImageUrl} from "@/core/config/api";
import {useStoreQuery} from "@/core/hooks/useStoreQuery";
const loadBanner=(signal:AbortSignal)=>api.get<{image:string;title:string;category:string}|null>("/store/banner",{signal});
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import leftPortrait from "@/assets/collection/left.webp";
import rightPortrait from "@/assets/collection/right.webp";
import topStrip from "@/assets/collection/top.webp";
import bottomStrip from "@/assets/collection/bottom.webp";

export default function CollectionBanner() {
  const {data}=useStoreQuery(loadBanner);
  if(data)return <section className="store-container"><Link to={data.category?"/shop?category="+encodeURIComponent(data.category):"/shop"} className="tw-relative tw-block tw-overflow-hidden tw-rounded-lg"><img alt="" className="tw-h-[52vh] tw-w-full tw-object-cover" src={resolveImageUrl(data.image)}/><h1 className="tw-absolute tw-inset-x-0 tw-bottom-0 tw-m-0 tw-bg-gradient-to-t tw-from-black/80 tw-p-8 tw-pt-24 tw-text-white">{data.title}</h1></Link></section>;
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
