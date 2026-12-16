import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface AuthFieldProps extends ComponentProps<"input"> {
  name: string;
  label: string;
  error?: string;
}

export default function AuthField({ name, label, error, type = "text", ...props }: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const errorId = name + "-error";

  return (
    <div>
      <label htmlFor={name} className="tw-mb-2 tw-block tw-text-sm tw-font-medium">
        {label}
      </label>
      <div className="tw-relative">
        <Input
          {...props}
          id={name}
          name={name}
          type={isPassword && visible ? "text" : type}
          required={props.required ?? true}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "tw-h-12 tw-scroll-mt-40 tw-border-neutral-300 tw-px-4 tw-shadow-none",
            isPassword && "tw-pr-12",
            error && "tw-border-destructive focus-visible:tw-ring-destructive"
          )}
        />
        {isPassword && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="tw-absolute tw-right-1 tw-top-1 tw-size-10 tw-text-muted-foreground [&_svg]:tw-size-5 [&_svg]:tw-stroke-[1.5]"
            aria-label={(visible ? "Ẩn " : "Hiện ") + label.toLowerCase()}
            aria-controls={name}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </Button>
        )}
      </div>
      {error && (
        <p id={errorId} className="tw-mb-0 tw-mt-1.5 tw-text-sm tw-text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
