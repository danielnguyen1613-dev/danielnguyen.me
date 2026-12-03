"use client";

import {
  Children,
  useId,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type StepSliderProps = {
  /** One `<Step>` per child. */
  children: ReactNode;
  className?: string;
};

type Direction = "next" | "previous";

/** Ignore arrow keys when the user is interacting with something that uses them. */
function usesArrowKeys(target: EventTarget) {
  if (!(target instanceof HTMLElement)) return false;

  return (
    target.isContentEditable ||
    target.closest("input, textarea, select, pre, [role='slider']") !== null
  );
}

export function StepSlider({ children, className }: StepSliderProps) {
  const id = useId();
  const steps = Children.toArray(children).filter(
    (child) => !(typeof child === "string" && child.trim() === ""),
  );
  const total = steps.length;

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<Direction>("next");

  if (total === 0) return null;

  // Clamp in case steps are removed while the component is mounted.
  const current = Math.min(index, total - 1);
  const isFirst = current === 0;
  const isLast = current === total - 1;

  function goTo(next: number) {
    if (next < 0 || next >= total || next === current) return;
    setDirection(next > current ? "next" : "previous");
    setIndex(next);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (usesArrowKeys(event.target)) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(current + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(current - 1);
    }
  }

  return (
    <section
      aria-roledescription="step slider"
      aria-label="Step by step guide"
      onKeyDown={handleKeyDown}
      className={cn(
        "my-6 border border-surface-foreground/15 bg-surface-foreground/5",
        className,
      )}
    >
      <div className="px-4 pt-4 sm:px-6 sm:pt-5">
        <p
          aria-live="polite"
          className="font-mono text-xs font-semibold tracking-widest text-primary uppercase"
        >
          Step {current + 1} of {total}
        </p>
      </div>

      <div className="px-4 py-4 sm:px-6">
        {steps.map((step, i) => {
          const active = i === current;

          return (
            <div
              key={i}
              id={`${id}-panel-${i}`}
              role="group"
              aria-label={`Step ${i + 1} of ${total}`}
              hidden={!active}
              className={cn(
                "min-w-0",
                active &&
                  "animate-in duration-300 fade-in motion-reduce:animate-none",
                active &&
                  (direction === "next"
                    ? "slide-in-from-right-4"
                    : "slide-in-from-left-4"),
              )}
            >
              {step}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-surface-foreground/15 px-4 py-3 sm:px-6">
        <Button
          type="button"
          size="sm"
          className="rounded-none"
          disabled={isFirst}
          onClick={() => goTo(current - 1)}
        >
          <ChevronLeft data-icon="inline-start" aria-hidden />
          <span className="max-sm:sr-only">Previous</span>
        </Button>

        <div className="flex items-center" role="group" aria-label="Steps">
          {steps.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to step ${i + 1}`}
              aria-controls={`${id}-panel-${i}`}
              aria-current={i === current ? "step" : undefined}
              onClick={() => goTo(i)}
              className="group flex size-6 items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <span
                className={cn(
                  "block h-2 rounded-full transition-all duration-300",
                  i === current
                    ? "w-5 bg-primary"
                    : "w-2 bg-surface-foreground/25 group-hover:bg-surface-foreground/50",
                )}
              />
            </button>
          ))}
        </div>

        <Button
          type="button"
          size="sm"
          className="rounded-none"
          disabled={isLast}
          onClick={() => goTo(current + 1)}
        >
          <span className="max-sm:sr-only">Next</span>
          <ChevronRight data-icon="inline-end" aria-hidden />
        </Button>
      </div>
    </section>
  );
}
