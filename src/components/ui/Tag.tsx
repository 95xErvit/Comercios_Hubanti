import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/** "Etiquetas" del Figma: fondo menta, Inter Light 12, verde, con flecha hacia arriba. */
export function Tag({ children, className, icon = true }: { children: React.ReactNode; className?: string; icon?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1 rounded px-2 py-0.5 text-xs font-light whitespace-nowrap",
        "bg-menta text-verde",
        className,
      )}
    >
      {children}
      {icon && <Icon name="arrow-up" className="size-3" />}
    </span>
  );
}
