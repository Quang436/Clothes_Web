import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { LoaderCircle } from "lucide-react";
import { Link, Navigate, useLocation } from "react-router-dom";
import campaign from "@/assets/autumn-edit.webp";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/core/hooks/useAuth";
import { userService } from "@/core/services/user.service";
import AuthField from "./AuthField";

type FieldErrors = Partial<Record<"name" | "email" | "password" | "confirmPassword", string>>;

function getAuthError(error: unknown) {
  if (isAxiosError(error)) {
    if (!error.response) return "Không thể kết nối đến máy chủ. Vui lòng thử lại.";
    const { status, data } = error.response;
    if (status < 500 && typeof data?.error === "string") return data.error;
  }
  return "Đã xảy ra lỗi. Vui lòng thử lại sau.";
}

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
    <section className="tw-grid tw-items-center md:tw-grid-cols-2 md:tw-gap-10 lg:tw-gap-16">
      <div className="tw-relative tw-hidden tw-min-h-[clamp(34rem,68vh,45rem)] tw-self-stretch md:tw-block">
        <img
          src={campaign}
          alt=""
          className="tw-absolute tw-inset-0 tw-size-full tw-rounded-lg tw-object-cover tw-object-[79%_top] lg:tw-object-[83%_top] xl:tw-object-[86%_top]"
        />
      </div>
      <div className="tw-mx-auto tw-w-full tw-max-w-[26rem] tw-py-4">
        <h1 className="store-heading">{isSignup ? "Tạo tài khoản" : title}</h1>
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
    </section>
  );
}
