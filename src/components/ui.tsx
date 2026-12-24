import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/trip-model";

type ButtonVariant = "primary" | "pine" | "surface" | "ghost" | "danger";

const BUTTON: Record<ButtonVariant, string> = {
  primary: "bg-clay text-on-clay hover:bg-clay-deep",
  pine: "bg-pine text-on-pine hover:bg-pine-deep",
  surface: "border border-line bg-card text-ink hover:bg-paper-deep",
  ghost: "text-ink hover:bg-paper-deep",
  danger: "text-clay-deep hover:bg-clay-soft",
};

export function Button({
  variant = "surface",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        BUTTON[variant],
        className,
      )}
      {...props}
    />
  );
}

export function Field({
  label,
  required,
  error,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
        {required ? <span className="text-clay"> *</span> : null}
      </label>
      {hint ? <p className="text-sm text-pretty text-muted">{hint}</p> : null}
      {children}
      {error ? (
        <p role="alert" className="text-sm text-clay-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const controlClass =
  "min-h-11 w-full rounded-xl border border-line bg-card px-3 text-base text-ink placeholder:text-muted/70";

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(controlClass, className)} {...props} />;
}

export function TextArea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(controlClass, "min-h-24 py-2", className)} {...props} />;
}

export function SelectInput({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(controlClass, className)} {...props} />;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  layout = "card",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  layout?: "card" | "sheet";
  children: ReactNode;
}) {
  const sheet = layout === "sheet";
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="no-print fixed inset-0 z-50 bg-ink/40" />
        <Dialog.Content
          className={
            sheet
              ? "no-print fixed inset-0 z-50 flex h-dvh max-h-dvh flex-col overflow-hidden bg-paper outline-none sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-[min(92dvh,880px)] sm:w-[min(40rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border sm:border-line sm:bg-card sm:shadow-lift"
              : "no-print fixed top-1/2 left-1/2 z-50 max-h-[min(92dvh,880px)] w-[min(40rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-line bg-card shadow-lift outline-none"
          }
        >
          <div
            className={
              sheet
                ? "flex shrink-0 items-start justify-between gap-3 border-b border-line bg-paper px-4 py-4 sm:bg-card sm:px-6"
                : "flex items-start justify-between gap-3 border-b border-line px-4 py-4 sm:px-6"
            }
          >
            <div className="min-w-0">
              <Dialog.Title className="font-display text-2xl font-semibold text-ink">{title}</Dialog.Title>
              <Dialog.Description className={description ? "mt-1 text-sm text-pretty text-muted" : "sr-only"}>
                {description || title}
              </Dialog.Description>
            </div>
            <Dialog.Close
              className="grid size-11 shrink-0 place-items-center rounded-full text-ink hover:bg-paper-deep"
              aria-label="Cerrar"
            >
              <X className="size-5" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Avatar({ name, tone = "clay" }: { name: string; tone?: "clay" | "pine" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full text-xs font-semibold",
        tone === "pine" ? "bg-pine-soft text-pine-deep" : "bg-clay-soft text-clay-deep",
      )}
    >
      {initials(name)}
    </span>
  );
}

export function Callout({ children, tone = "paper" }: { children: ReactNode; tone?: "paper" | "pine" | "clay" }) {
  return (
    <div
      className={cn(
        "rounded-xl px-3 py-3 text-sm text-pretty",
        tone === "pine" && "bg-pine-soft text-pine-deep",
        tone === "clay" && "bg-clay-soft text-clay-deep",
        tone === "paper" && "bg-paper-deep text-ink",
      )}
    >
      {children}
    </div>
  );
}
