import Access from "./Access";
import { useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/core/hooks/useAuth";
import { userService } from "@/core/services/user.service";
import AuthField from "./AuthField";
import { getAuthError } from "./getAuthError";

type FieldErrors = Partial<Record<"name" | "email" | "password" | "confirmPassword", string>>;

export default function CustomerAuth({ mode }: { mode: "login" | "signup" }) {
  const { user, loading, login } = useAuth();
  const { state } = useLocation();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isSignup = mode === "signup";
  const title = isSignup ? "Đăng ký" : "Đăng nhập";

  if (loading) {
    return <p role="status" className="tw-py-20 tw-text-center">Đang kiểm tra phiên đăng nhập…</p>;
  }
  if (user) return <Navigate to={state?.from ?? "/"} replace />;

  function handleChange({ target }: FormEvent<HTMLFormElement>) {
    if (!(target instanceof HTMLInputElement)) return;
    setMessage("");
    const field = target.name as keyof FieldErrors;
    if (field === "password" && errors.confirmPassword) {
      setErrors({ ...errors, password: undefined, confirmPassword: undefined });
    } else if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name") ?? "").trim();
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    const issues: FieldErrors = {};
    if (isSignup && !name) issues.name = "Vui lòng nhập họ và tên.";
    if (!email) issues.email = "Vui lòng nhập email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) issues.email = "Email không hợp lệ.";
    if (!password) issues.password = "Vui lòng nhập mật khẩu.";
    else if (isSignup && password.length < 6) issues.password = "Mật khẩu phải có ít nhất 6 ký tự.";
    if (isSignup) {
      const confirmation = fields.get("confirmPassword");
      if (!confirmation) issues.confirmPassword = "Vui lòng nhập lại mật khẩu.";
      else if (confirmation !== password) issues.confirmPassword = "Mật khẩu xác nhận không khớp.";
    }

    setMessage("");
    setErrors(issues);
    const firstError = Object.keys(issues)[0];
    if (firstError) {
      const field = form.elements.namedItem(firstError);
      if (field instanceof HTMLInputElement) field.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { data } = isSignup
        ? await userService.signup({ name, email, password })
        : await userService.login({ email, password });
      login(data.token, data.user);
    } catch (error) {
      setMessage(getAuthError(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-form tw-py-4" data-mode={mode}>
      <h1 className="store-heading">{isSignup ? "Tạo tài khoản" : title}</h1>
      {!isSignup && state?.requireCartLogin && (
        <p role="status" className="tw-mt-3 tw-text-sm tw-text-muted-foreground">
          Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng hoặc mua ngay.
        </p>
      )}
      <form
        noValidate
        onSubmit={handleSubmit}
        onChange={handleChange}
        className="tw-mt-8 tw-grid tw-gap-5"
      >
        {isSignup && (
          <AuthField
            name="name"
            label="Họ và tên"
            autoComplete="name"
            placeholder="Nhập họ và tên"
            error={errors.name}
          />
        )}
        <AuthField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="ban@example.com"
          error={errors.email}
        />
        <AuthField
          name="password"
          label="Mật khẩu"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          placeholder={isSignup ? "Ít nhất 6 ký tự" : "Nhập mật khẩu"}
          error={errors.password}
        />
        {isSignup && (
          <AuthField
            name="confirmPassword"
            label="Xác nhận mật khẩu"
            type="password"
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu"
            error={errors.confirmPassword}
          />
        )}
        {message && <p role="alert" className="tw-m-0 tw-text-sm tw-text-destructive">{message}</p>}
        <Button
          type="submit"
          variant="store"
          size="lg"
          disabled={submitting}
          className="tw-mt-2 tw-h-12 tw-text-base"
        >
          {submitting && <LoaderCircle aria-hidden="true" className="tw-animate-spin" />}
          {submitting ? "Đang xử lý…" : title}
        </Button>
      </form>
      {!isSignup&&<Access/>}
      <p className="tw-mb-0 tw-mt-7 tw-text-center tw-text-sm tw-text-muted-foreground">
        {isSignup ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
        <Link
          to={isSignup ? "/login" : "/signup"}
          state={state}
          replace
          className="store-link tw-font-medium tw-underline"
        >
          {isSignup ? "Đăng nhập" : "Đăng ký"}
        </Link>
      </p>
    </div>
  );
}
