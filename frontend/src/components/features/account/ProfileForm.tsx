import { useAuth } from "@/core/hooks/useAuth";
import { userService } from "@/core/services/user.service";
import { isValidPhone, normalizePhone } from "@/lib/phone";
import type { User } from "@/types";
import AuthField from "../auth/AuthField";
import AccountForm from "./AccountForm";

export default function ProfileForm({ user }: { user: User }) {
  const { setUser } = useAuth();

  async function saveProfile(fields: FormData) {
    const name = String(fields.get("name") ?? "").trim();
    const rawPhone = String(fields.get("phone") ?? "").trim();
    const phone = normalizePhone(rawPhone);
    const address = String(fields.get("address") ?? "").trim();
    const errors: Record<string, string> = {};
    if (!name) errors.name = "Vui lòng nhập họ và tên.";
    if (rawPhone && !isValidPhone(phone)) errors.phone = "Số điện thoại không hợp lệ.";
    if (Object.keys(errors).length) return errors;

    const { data } = await userService.updateProfile({ name, phone, address });
    const updated = data.user;
    setUser((current) => current?._id === updated._id
      ? { ...current, name: updated.name, phone: updated.phone, address: updated.address }
      : current);
    return data.message;
  }

  return (
    <AccountForm title="Thông tin cá nhân" action="Lưu thay đổi" onSave={saveProfile}>
      {(errors) => (
        <>
          <AuthField name="name" label="Họ và tên" autoComplete="name"
            defaultValue={user.name} error={errors.name} />
          <AuthField name="phone" label="Số điện thoại" type="tel" autoComplete="tel" required={false}
            placeholder="Số điện thoại nhận hàng" defaultValue={user.phone} error={errors.phone} />
          <AuthField name="address" label="Địa chỉ giao hàng" autoComplete="street-address" required={false}
            placeholder="Số nhà, đường, phường/xã, tỉnh/thành" defaultValue={user.address} />
        </>
      )}
    </AccountForm>
  );
}
