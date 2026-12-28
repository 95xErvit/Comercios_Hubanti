import { cn } from "@/lib/cn";
import type { Layout } from "@/lib/layouts";

/**
 * Esquema gris de una disposición, como en el Figma: se arma con sus variantes
 * (portada y catálogo; en la landing, el marco de las secciones), así cada una se ve distinta.
 * Es decorativo: el nombre y la descripción van al lado.
 */
export function LayoutThumb({ layout, multiPage = false, compact = false, className }: { layout: Layout; multiPage?: boolean; compact?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex flex-col overflow-hidden bg-gris-150", compact ? "gap-1 rounded-md p-1.5" : "gap-2 rounded-lg p-3", className)}
    >
      <span className="flex basis-[46%] flex-col">
        <Hero layout={layout} />
      </span>
      {multiPage && !compact && <Tabs layout={layout} />}
      <span className="flex min-h-0 flex-1 flex-col">{layout.siteType === "landing" ? <Frames layout={layout} /> : <Catalog layout={layout} />}</span>
    </span>
  );
}

const block = "rounded-[3px] bg-gris-300";
const dark = "rounded-full bg-gris-700";
const mid = "rounded-full bg-gris-500";
const light = "rounded-full bg-gris-300";

function Hero({ layout }: { layout: Layout }) {
  switch (layout.hero) {
    case "titular":
      return (
        <span className="flex flex-1 gap-2">
          <span className="flex flex-1 flex-col justify-center gap-[6%]">
            <span className={cn(dark, "h-[18%] w-[90%]")} />
            <span className={cn(dark, "h-[18%] w-[70%]")} />
            <span className={cn(light, "h-[8%] w-[55%]")} />
          </span>
          <span className={cn(block, "w-[22%]")} />
        </span>
      );
    case "dividido":
      return (
        <span className="flex flex-1 overflow-hidden rounded-[3px]">
          <span className="flex flex-1 flex-col justify-center gap-[8%] bg-gris-700 px-[6%]">
            <span className="h-[14%] w-[75%] rounded-full bg-white/80" />
            <span className="h-[8%] w-[50%] rounded-full bg-white/50" />
            <span className="h-[16%] w-[30%] rounded-sm bg-white" />
          </span>
          <span className="flex-1 bg-gris-300" />
        </span>
      );
    case "inmersivo":
      return (
        <span className="flex flex-1 flex-col justify-end gap-[6%] rounded-[3px] bg-gris-500 p-[5%]">
          <span className="h-[16%] w-[45%] rounded-full bg-white/90" />
          <span className="h-[8%] w-[30%] rounded-full bg-white/60" />
        </span>
      );
    case "centrado":
      return (
        <span className="flex flex-1 flex-col items-center justify-center gap-[7%]">
          <span className="aspect-square h-[34%] rounded-full bg-gris-500" />
          <span className={cn(mid, "h-[10%] w-[36%]")} />
          <span className="h-[12%] w-[18%] rounded-sm bg-gris-700" />
        </span>
      );
    case "collage":
      return (
        <span className="flex flex-1 items-center gap-[6%]">
          <span className="flex h-[62%] shrink-0">
            {["bg-gris-500", "bg-gris-300", "bg-white"].map((tone, index) => (
              <span key={tone} className={cn("aspect-square h-full rounded-full border-2 border-gris-150", tone, index > 0 && "-ml-[12%]")} />
            ))}
          </span>
          <span className="flex flex-1 flex-col gap-[10%]">
            <span className={cn(dark, "h-[14%] w-[80%]")} />
            <span className={cn(light, "h-[8%] w-[60%]")} />
          </span>
        </span>
      );
    case "sello":
      return (
        <span className="relative flex flex-1 flex-col">
          <span className={cn(block, "h-[62%]")} />
          <span className="absolute top-[38%] left-1/2 aspect-square h-[48%] -translate-x-1/2 rounded-full border-[3px] border-double border-gris-700 bg-white" />
          <span className={cn(mid, "mx-auto mt-auto h-[9%] w-[30%]")} />
        </span>
      );
    case "banda":
      return (
        <span className="flex flex-1 items-start">
          <span className="flex h-[48%] w-full items-center gap-[4%] rounded-[3px] bg-white px-[4%]">
            <span className="aspect-square h-[60%] rounded-full bg-gris-500" />
            <span className={cn(dark, "h-[18%] w-[30%]")} />
            <span className="ml-auto h-[30%] w-[18%] rounded-sm bg-gris-700" />
          </span>
        </span>
      );
    case "formas":
      return (
        <span className="relative flex flex-1 overflow-hidden rounded-[3px] bg-white">
          <span className="flex flex-1 flex-col justify-center gap-[8%] px-[6%]">
            <span className={cn(dark, "h-[16%] w-[70%]")} />
            <span className={cn(light, "h-[8%] w-[50%]")} />
          </span>
          <span className="relative w-[42%]">
            <span className="absolute -top-[20%] -right-[20%] aspect-square h-[110%] rounded-full bg-gris-300" />
            <span className="absolute bottom-[10%] left-[8%] aspect-square h-[40%] rotate-12 bg-gris-700" />
          </span>
        </span>
      );
    case "impacto":
      return (
        <span className="flex flex-1 flex-col overflow-hidden rounded-[3px]">
          <span className="flex-1 bg-gris-300" />
          <span className="flex h-[30%] items-center gap-[5%] bg-gris-700 px-[5%]">
            {[0, 1, 2].map((item) => (
              <span key={item} className="h-[30%] flex-1 rounded-full bg-white/70" />
            ))}
          </span>
        </span>
      );
    default:
      return (
        <span className="relative flex flex-1 flex-col">
          <span className={cn(block, "h-[62%]")} />
          <span className="flex flex-1 items-center gap-[4%] px-[4%]">
            <span className="-mt-[8%] aspect-square h-[70%] rounded-full border-2 border-gris-150 bg-gris-500" />
            <span className={cn(mid, "h-[18%] w-[35%]")} />
          </span>
        </span>
      );
  }
}

function Tabs({ layout }: { layout: Layout }) {
  const widths = [10, 8, 12, 9];
  if (layout.nav === "pildoras" || layout.nav === "segmentos") {
    return (
      <span className={cn("flex gap-1", layout.nav === "segmentos" && "rounded bg-white p-0.5")}>
        {widths.map((width, index) => (
          <span key={index} className={cn("h-2.5", layout.nav === "pildoras" ? "rounded-full" : "rounded-sm", index === 0 ? "bg-gris-700" : "bg-gris-300")} style={{ width: width * 3.5 }} />
        ))}
      </span>
    );
  }
  return (
    <span className={cn("flex gap-3 border-gris-300 pb-1", layout.nav === "centrada" ? "justify-center border-y pt-1" : "border-b")}>
      {widths.map((width, index) => (
        <span key={index} className={cn("h-1.5 rounded-full", index === 0 ? "bg-gris-700" : "bg-gris-300")} style={{ width: width * 3.5 }} />
      ))}
    </span>
  );
}

function Catalog({ layout }: { layout: Layout }) {
  const cell = cn(block, layout.card === "contorno" && "border border-gris-700", layout.card === "forma" && "shadow-[2px_2px_0_var(--color-gris-500)]");
  switch (layout.catalog) {
    case "densa":
      return (
        <span className="grid flex-1 grid-cols-4 grid-rows-2 gap-1">
          {Array.from({ length: 8 }, (_, index) => (
            <span key={index} className={cell} />
          ))}
        </span>
      );
    case "mosaico":
      return (
        <span className={cn("grid flex-1 grid-cols-3 grid-rows-2", layout.rhythm.cardRadius === "recto" ? "gap-px" : "gap-1")}>
          <span className={cn(cell, "row-span-2")} />
          {[0, 1, 2, 3].map((index) => (
            <span key={index} className={cell} />
          ))}
        </span>
      );
    case "editorial":
      return (
        <span className="grid flex-1 grid-cols-12 grid-rows-2 gap-1">
          <span className={cn(cell, "col-span-7 row-span-2")} />
          <span className={cn(cell, "col-span-5")} />
          <span className={cn(cell, "col-span-5")} />
        </span>
      );
    case "vertical":
      return (
        <span className="grid flex-1 grid-cols-3 gap-1.5">
          {[0, 1, 2].map((index) => (
            <span key={index} className={cell} />
          ))}
        </span>
      );
    case "lista":
    case "tabla":
      return (
        <span className="flex flex-1 flex-col justify-between gap-1">
          {[0, 1, 2].map((index) => (
            <span key={index} className="flex flex-1 items-center gap-[4%] rounded-sm bg-white px-[4%]">
              <span className={cn("aspect-square h-[55%] bg-gris-300", layout.catalog === "lista" ? "rounded-full" : "rounded-sm")} />
              <span className={cn(mid, "h-[22%] w-[30%]")} />
              {layout.catalog === "tabla" && (
                <>
                  <span className={cn(light, "h-[22%] w-[16%]")} />
                  <span className={cn(light, "h-[22%] w-[10%]")} />
                </>
              )}
              <span className={cn(dark, "ml-auto h-[22%] w-[12%]")} />
            </span>
          ))}
        </span>
      );
    case "capitulos":
      return (
        <span className="flex flex-1 flex-col gap-1">
          <span className={cn(dark, "h-1.5 w-[25%]")} />
          <span className="flex flex-1 gap-1">
            {[0, 1, 2, 3].map((index) => (
              <span key={index} className={cn(cell, "w-[28%] shrink-0")} />
            ))}
          </span>
        </span>
      );
    default:
      return (
        <span className="grid flex-1 grid-cols-3 gap-1.5">
          {[0, 1, 2].map((index) => (
            <span key={index} className="flex flex-col gap-1">
              <span className={cn(cell, "flex-1")} />
              <span className={cn(mid, "h-1 w-[70%]")} />
            </span>
          ))}
        </span>
      );
  }
}

/** En la landing (sin catálogo) se dibuja el marco de las secciones. */
function Frames({ layout }: { layout: Layout }) {
  const rows = [0, 1];
  switch (layout.frame) {
    case "filete":
      return (
        <span className="flex flex-1 flex-col gap-1.5">
          {rows.map((row) => (
            <span key={row} className="flex flex-1 flex-col gap-1 border-t border-gris-500 pt-1">
              <span className={cn(dark, "h-1.5 w-[30%]")} />
              <span className={cn(light, "h-1 w-[80%]")} />
            </span>
          ))}
        </span>
      );
    case "banda":
      return (
        <span className="-mx-3 flex flex-1 flex-col">
          {rows.map((row) => (
            <span key={row} className={cn("flex flex-1 flex-col justify-center gap-1 px-3", row === 0 ? "bg-white" : "bg-gris-300")}>
              <span className={cn(dark, "h-1.5 w-[30%]")} />
              <span className={cn(mid, "h-1 w-[60%]")} />
            </span>
          ))}
        </span>
      );
    case "nota":
      return (
        <span className="flex flex-1 flex-col gap-2 pr-1 pb-1">
          {rows.map((row) => (
            <span key={row} className="flex flex-1 flex-col justify-center gap-1 rounded-[10px_4px_12px_5px] bg-white px-2 shadow-[3px_3px_0_var(--color-gris-300)]">
              <span className={cn(dark, "h-1.5 w-[30%]")} />
              <span className={cn(light, "h-1 w-[70%]")} />
            </span>
          ))}
        </span>
      );
    case "doble":
      return (
        <span className="flex flex-1 flex-col gap-1.5">
          {rows.map((row) => (
            <span key={row} className="flex flex-1 flex-col items-center justify-center gap-1 rounded-sm border-[3px] border-double border-gris-500 bg-white">
              <span className={cn(dark, "h-1.5 w-[30%]")} />
            </span>
          ))}
        </span>
      );
    default:
      return (
        <span className="flex flex-1 flex-col gap-1.5">
          {rows.map((row) => (
            <span key={row} className="flex flex-1 flex-col justify-center gap-1 rounded border border-gris-300 bg-white px-2">
              <span className={cn(dark, "h-1.5 w-[30%]")} />
              <span className={cn(light, "h-1 w-[70%]")} />
            </span>
          ))}
        </span>
      );
  }
}
