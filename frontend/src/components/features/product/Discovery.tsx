import { useEffect, useState } from "react";
import type { Product } from "@/types";
import api from "@/core/config/api";
import ProductGrid from "./ProductGrid";

const key = "cw-recent-products";
export default function Discovery({ product }: { product?: Product }) {
  const [recent, setRecent] = useState<Product[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    const ids = (localStorage.getItem(key) || "").split(",").filter((id) => id && id !== product?._id);
    if (ids.length)
      api
        .get<Product[]>("/store/viewed", { params: { ids: ids.slice(0, 4).join(",") }, signal })
        .then((r) => setRecent(r.data))
        .catch(() => {});
    if (product) {
      localStorage.setItem(key, [product._id, ...ids].slice(0, 12).join(","));
      const cat = typeof product.category === "string" ? product.category : product.category?._id;
      api
        .get<{ products: Product[] }>("/products", { params: { limit: 100, sort: "rating" }, signal })
        .then(({ data }) => {
          const rank = (p: Product) =>
            4 * Number((typeof p.category === "string" ? p.category : p.category?._id) === cat) +
            2 * Number(p.brand === product.brand) +
            Number(p.color === product.color);
          setRelated(
            data.products
              .filter((p) => p._id !== product._id && p.quantity > 0)
              .sort((a, b) => rank(b) - rank(a))
              .slice(0, 4),
          );
        })
        .catch(() => {});
    }
    return () => controller.abort();
  }, [product]);
  return (
    <>
      {!!related.length && (
        <section className="tw-mt-14">
          <h2 className="store-heading tw-mb-7">Có thể bạn sẽ thích</h2>
          <ProductGrid products={related} featured />
        </section>
      )}
      {!!recent.length && (
        <section className="tw-mt-14">
          <div className="tw-mb-7 tw-flex tw-items-center tw-justify-between">
            <h2 className="store-heading">Đã xem gần đây</h2>
            <button
              type="button"
              className="tw-bg-transparent tw-text-sm tw-underline"
              onClick={() => {
                localStorage.removeItem(key);
                setRecent([]);
              }}
            >
              Xóa lịch sử
            </button>
          </div>
          <ProductGrid products={recent} featured />
        </section>
      )}
    </>
  );
}

export function FitGuide({ sizes }: { sizes: string[] }) {
  const [height, setHeight] = useState(0),
    [weight, setWeight] = useState(0);
  const valid = height >= 140 && height <= 210 && weight >= 35 && weight <= 130;
  const steps = Math.max(
    [155, 165, 175, 182, 190].filter((h) => height > h).length,
    [45, 55, 67, 78, 90].filter((w) => weight > w).length,
  );
  const recommended = ["XS", "S", "M", "L", "XL", "XXL"][steps];
  if (!sizes.some((s) => ["XS", "S", "M", "L", "XL", "XXL"].includes(s)))
    return (
      <p className="tw-mt-3 tw-text-sm">
        Với quần dùng cỡ số, đo vòng eo (cm) rồi chia 2,54 để ước tính cỡ inch. Các cỡ có sẵn gồm{" "}
        {sizes.join(", ")}.
      </p>
    );
  return (
    <details className="tw-mt-4 tw-text-sm">
      <summary>Gợi ý chọn cỡ</summary>
      <div className="tw-my-3 tw-grid tw-grid-cols-2 tw-gap-3">
        <label>
          Chiều cao (cm)
          <input
            type="number"
            min={140}
            max={210}
            className="form-control"
            onChange={(e) => setHeight(+e.target.value)}
          />
        </label>
        <label>
          Cân nặng (kg)
          <input
            type="number"
            min={35}
            max={130}
            className="form-control"
            onChange={(e) => setWeight(+e.target.value)}
          />
        </label>
      </div>
      {valid ? (
        <p>
          Cỡ tham khảo <strong>{recommended}</strong>
          {!sizes.includes(recommended) && " · Mẫu này chưa có cỡ tương ứng"}. Phom và số đo từng hãng có
          thể khác nhau.
        </p>
      ) : (
        "Nhập chiều cao 140–210 cm và cân nặng 35–130 kg để ước tính cỡ áo."
      )}
    </details>
  );
}
