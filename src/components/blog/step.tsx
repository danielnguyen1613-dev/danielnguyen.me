import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type StepProps = {
  children: ReactNode;
  className?: string;
};

/**
 * A single step inside `<StepSlider>`. Accepts arbitrary MDX/React content;
 * `StepSlider` owns navigation, state, and layout.
 *
 * Server component on purpose: its output is what `StepSlider` receives as
 * children, so MDX content (code blocks, images, custom components) keeps
 * rendering on the server.
 */
export function Step({ children, className }: StepProps) {
  return (
    <div
      data-slot="step"
      className={cn("[&>:first-child]:mt-0 [&>:last-child]:mb-0", className)}
    >
      {children}
    </div>
  );
}
