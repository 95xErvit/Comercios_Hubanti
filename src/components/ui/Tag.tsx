import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

/** "Etiquetas" del Figma: fondo menta, Inter Light 12, verde, con flecha hacia arriba (u otro ícono). */
export function Tag({
  children,
  className,
  icon = true,
}: {
  children: React.ReactNode;
  className?: string;
  /** true: flecha hacia arriba; false: sin ícono; o el nombre de otro ícono. */
  icon?: boolean | IconName;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1 rounded px-2 py-0.5 text-xs font-light whitespace-nowrap",
        "bg-menta text-verde",
        className,
      )}
    >
      {children}
      {icon && <Icon name={icon === true ? "arrow-up" : icon} className="size-3" />}
    </span>
  );
}
