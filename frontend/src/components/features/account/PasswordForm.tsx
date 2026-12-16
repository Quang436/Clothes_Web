import { userService } from "@/core/services/user.service";
import AuthField from "../auth/AuthField";
import AccountForm from "./AccountForm";

async function changePassword(fields: FormData) {
  const oldPassword = String(fields.get("oldPassword") ?? "");
  const newPassword = String(fields.get("newPassword") ?? "");
  const confirmation = fields.get("confirmPassword");
  const errors: Record<string, string> = {};
  if (!oldPassword) errors.oldPassword = "Vui lòng nhập mật khẩu hiện tại.";
  if (newPassword.length < 6) errors.newPassword = "Mật khẩu mới phải có ít nhất 6 ký tự.";
  if (!confirmation) errors.confirmPassword = "Vui lòng nhập lại mật khẩu mới.";
  else if (confirmation !== newPassword) errors.confirmPassword = "Mật khẩu xác nhận không khớp.";
  if (Object.keys(errors).length) return errors;

  const { data } = await userService.changePassword({ oldPassword, newPassword });
  return data.message;
}

export default function PasswordForm({ email }: { email: string }) {
  return (
    <AccountForm title="Đổi mật khẩu" action="Đổi mật khẩu" onSave={changePassword}>
      {(errors) => (
        <>
          <input type="hidden" name="username" autoComplete="username" value={email} />
          <AuthField name="oldPassword" label="Mật khẩu hiện tại" type="password" autoComplete="current-password"
            placeholder="Nhập mật khẩu hiện tại" error={errors.oldPassword} />
          <AuthField name="newPassword" label="Mật khẩu mới" type="password" autoComplete="new-password"
            placeholder="Ít nhất 6 ký tự" error={errors.newPassword} />
          <AuthField name="confirmPassword" label="Xác nhận mật khẩu mới" type="password" autoComplete="new-password"
            placeholder="Nhập lại mật khẩu mới" error={errors.confirmPassword} />
        </>
      )}
    </AccountForm>
  );
}
