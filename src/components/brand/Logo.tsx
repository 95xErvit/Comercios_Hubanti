import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

/** Logo Hubanti exportado del Figma: versión oscura (encabezados) o clara (pie de página). */
export function Logo({
  variant = "oscuro",
  href = "/",
  className,
}: {
  variant?: "oscuro" | "claro";
  href?: string;
  className?: string;
}) {
  const src = variant === "oscuro" ? "/brand/logo-hubanti.png" : "/brand/logo-hubanti-claro.png";
  return (
    <Link
      href={href}
      className={cn("inline-flex shrink-0 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-verde", className)}
    >
      <Image src={src} alt="Hubanti" width={1266} height={304} priority={variant === "oscuro"} className="h-full w-auto" />
    </Link>
  );
}
