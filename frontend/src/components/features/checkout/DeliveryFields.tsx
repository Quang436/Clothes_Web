import {useState} from "react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/core/hooks/useAuth";
import { cn } from "@/lib/utils";

export type DeliveryErrors = Partial<Record<"recipientName" | "phoneNumber" | "address", string>>;

export default function DeliveryFields({ errors }: { errors: DeliveryErrors }) {
  const { user } = useAuth();
  const [selected,setSelected]=useState(-1);
  const address=user?.addresses?.[selected];
  const fields = [
    { name: "recipientName", label: "Họ và tên", initial: address?.recipient??user?.name, autoComplete: "name", placeholder: "Tên người nhận" },
    { name: "phoneNumber", label: "Số điện thoại", initial: address?.phone??user?.phone, autoComplete: "tel", placeholder: "Số điện thoại nhận hàng" },
    { name: "address", label: "Địa chỉ giao hàng", initial: address?.address??user?.address, autoComplete: "street-address", placeholder: "Số nhà, đường, phường/xã, tỉnh/thành" },
  ] as const;

  return (
    <section>
      <h2 className="store-subheading tw-mb-6 tw-text-2xl">Thông tin nhận hàng</h2>
      {!!user?.addresses?.length&&<select aria-label="Địa chỉ đã lưu" value={selected} className="form-select tw-mb-4" onChange={e=>setSelected(+e.target.value)}><option value={-1}>Dùng hồ sơ chính</option>{user.addresses.map((a,i)=><option key={i} value={i}>{a.label} · {a.address}</option>)}</select>}
      <div key={selected} className="tw-grid tw-gap-5 sm:tw-grid-cols-2">
        {fields.map(({ name, label, initial, autoComplete, placeholder }) => (
          <div key={name} className={name === "address" ? "sm:tw-col-span-2" : undefined}>
            <label className="tw-mb-2 tw-block tw-text-sm tw-font-medium" htmlFor={name}>{label}</label>
            <Input required name={name} id={name} type={name === "phoneNumber" ? "tel" : "text"}
              defaultValue={initial} autoComplete={autoComplete} placeholder={placeholder}
              aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? name + "-error" : undefined}
              className={cn("tw-h-12 tw-scroll-mt-40 tw-border-neutral-300 tw-shadow-none", errors[name] && "tw-border-destructive")} />
            {errors[name] && <p id={name + "-error"} className="tw-mb-0 tw-mt-2 tw-text-sm tw-text-destructive">{errors[name]}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
