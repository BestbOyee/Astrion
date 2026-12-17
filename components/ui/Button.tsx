import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md";

const BASE_CLASSES =
  "inline-flex max-w-full shrink-0 select-none items-center justify-center gap-2 whitespace-normal text-center leading-tight rounded-control font-medium transition-[color,background-color,border-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal disabled:cursor-not-allowed disabled:opacity-45";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-signal text-abyss hover:bg-signal-strong active:bg-signal aria-pressed:bg-signal-strong",
  secondary:
    "border border-line-strong bg-navy/60 text-frost hover:border-signal/45 hover:bg-signal/[0.07] aria-pressed:border-signal/60 aria-pressed:bg-signal/[0.1] aria-pressed:text-signal-strong",
  ghost: "text-mist hover:bg-frost/[0.05] hover:text-frost",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 py-2 text-[13px]",
  md: "min-h-11 px-5 py-2.5 text-sm",
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/** Shared button styles so links and buttons stay visually consistent. */
export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: ButtonStyleOptions = {}): string {
  return cn(BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className);
}

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonStyleOptions {}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    />
  );
}
