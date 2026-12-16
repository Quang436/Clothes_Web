import { useState, type FormEvent, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAuthError } from "../auth/getAuthError";

type FieldErrors = Record<string, string>;

interface AccountFormProps {
  title: string;
  action: string;
  children: (errors: FieldErrors) => ReactNode;
  onSave: (fields: FormData) => Promise<string | FieldErrors>;
}

export default function AccountForm({ title, action, children, onSave }: AccountFormProps) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);

  function handleChange({ target }: FormEvent<HTMLFormElement>) {
    if (!(target instanceof HTMLInputElement)) return;
    const remaining = { ...errors };
    delete remaining[target.name];
    if (target.name === "newPassword") delete remaining.confirmPassword;
    setErrors(remaining);
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    setErrors({});
    setError("");
    setSuccess("");
    setPending(true);
    try {
      const result = await onSave(new FormData(form));
      if (typeof result !== "string") {
        setErrors(result);
        const field = form.elements.namedItem(Object.keys(result)[0]);
        if (field instanceof HTMLInputElement) requestAnimationFrame(() => field.focus());
        return;
      }
      setSuccess(result);
      // Reload saved defaults and clear password values and visibility.
      setRevision((current) => current + 1);
    } catch (err) {
      setError(getAuthError(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <form noValidate aria-label={title} onSubmit={handleSubmit} onChange={handleChange}>
      <h2 className="store-subheading tw-mb-6 tw-text-2xl">{title}</h2>
      <fieldset key={revision} disabled={pending} className="tw-grid tw-gap-5">
        {children(errors)}
      </fieldset>
      <Button type="submit" variant="store" size="lg" disabled={pending} className="tw-mt-7 tw-h-12 tw-w-full">
        {pending && <LoaderCircle aria-hidden="true" className="tw-animate-spin" />}
        {pending ? "Đang lưu…" : action}
      </Button>
      {error && <p role="alert" className="tw-mb-0 tw-mt-3 tw-text-sm tw-text-destructive">{error}</p>}
      {success && <p role="status" className="tw-mb-0 tw-mt-3 tw-text-sm tw-text-green-700">{success}</p>}
    </form>
  );
}
