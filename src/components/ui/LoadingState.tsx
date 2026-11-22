import { cn } from "@/lib/utils/cn";

interface LoadingStateProps {
  text?: string;
  fullScreen?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const spinnerSizes = {
  sm: "h-4 w-4 border-2",
  md: "h-7 w-7 border-[3px]",
  lg: "h-10 w-10 border-4",
};

export function LoadingState({
  text = "Loading...",
  fullScreen = false,
  size = "md",
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3",
        fullScreen && "min-h-screen",
        !fullScreen && "py-10",
        className
      )}
    >
      <span
        className={cn(
          "animate-spin rounded-full border-blue-600 border-t-transparent",
          spinnerSizes[size]
        )}
      />

      <span className="text-sm text-slate-500">{text}</span>
    </div>
  );
}
