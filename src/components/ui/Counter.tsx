import { cn } from "@/lib/cn";

/** "Contadores" del Figma: círculo de 32 px, relleno (hecho o actual) o con borde (pendiente). */
export function Counter({
  value,
  filled = true,
  className,
}: {
  value: React.ReactNode;
  filled?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-lg font-light",
        filled ? "bg-verde text-white" : "border border-verde text-verde",
        className,
      )}
    >
      {value}
    </span>
  );
}
