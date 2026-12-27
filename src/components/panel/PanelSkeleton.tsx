"use client";

import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";

/**
 * Esqueleto del panel mientras se lee el borrador del navegador.
 * Copia la estructura real (encabezado, menú y la pantalla actual) para que nada salte al cargar.
 */
export function PanelSkeleton() {
  const pathname = usePathname();
  return (
    <div role="status" aria-live="polite" className="flex min-h-screen flex-col">
      <span className="sr-only">Cargando tu panel…</span>
      <header className="flex h-[102px] items-center justify-between border-b border-gris-150 bg-gris-100 px-8">
        <Logo className="h-[38px]" />
        <div className="flex items-center gap-4">
          <Bone className="size-9 rounded-full" />
          <Bone className="size-7 rounded-full" />
          <div className="flex flex-col gap-1.5">
            <Bone className="h-2.5 w-24" />
            <Bone className="h-2 w-14" />
          </div>
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="flex w-[200px] shrink-0 flex-col gap-3 bg-white px-2 pt-10">
          <Bone className="h-20 rounded-lg" />
          {[0, 1, 2, 3, 4].map((item) => (
            <div key={item} className="flex items-center gap-3 px-3 py-2">
              <Bone className="size-5 rounded" />
              <Bone className="h-3 flex-1" />
            </div>
          ))}
        </aside>
        <main className="min-w-0 flex-1 bg-gris-100 px-12 pt-10 pb-16">
          {pathname.startsWith("/admin/editor") ? <EditorBones /> : pathname === "/admin" ? <HomeBones /> : <GenericBones />}
        </main>
      </div>
    </div>
  );
}

function Bone({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden="true" style={style} className={cn("esqueleto block", className?.includes("rounded") ? "" : "rounded-md", className)} />;
}

function TitleBones({ actions = 2 }: { actions?: number }) {
  return (
    <div className="flex flex-col gap-4">
      <Bone className="h-6 w-56 rounded-full" />
      <div className="flex items-center justify-between">
        <Bone className="h-12 w-64" />
        <div className="flex gap-4">
          {Array.from({ length: actions }, (_, index) => (
            <Bone key={index} className="h-[42px] w-40 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

function CardBones({ className, lines = 3 }: { className?: string; lines?: number }) {
  return (
    <div className={cn("flex flex-col gap-3 rounded-xl border border-gris-150 bg-white p-6", className)}>
      <Bone className="h-6 w-1/2" />
      {Array.from({ length: lines }, (_, index) => (
        <Bone key={index} className={cn("h-3", index % 2 ? "w-3/4" : "w-full")} />
      ))}
    </div>
  );
}

function EditorBones() {
  return (
    <div className="flex flex-col gap-6">
      <TitleBones actions={3} />
      <Bone className="h-4 w-3/4" />
      <div className="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_312px]">
        <div className="flex flex-col gap-4">
          {/* Perfil: portada, logo y datos */}
          <div className="overflow-hidden rounded-xl border border-gris-150 bg-white">
            <Bone className="h-60 rounded-none" />
            <div className="flex items-end gap-5 px-6 pb-6">
              <Bone className="-mt-10 size-32 shrink-0 rounded-full border-4 border-white" />
              <div className="flex flex-1 flex-col gap-2.5 pb-2">
                <Bone className="h-8 w-2/3" />
                <Bone className="h-3 w-1/2" />
                <div className="flex gap-2">
                  <Bone className="h-4 w-24" />
                  <Bone className="h-4 w-28" />
                  <Bone className="h-4 w-24" />
                </div>
              </div>
            </div>
          </div>
          {/* Pestañas */}
          <div className="flex gap-6 rounded-xl border border-gris-150 bg-white px-6 py-4">
            {[16, 14, 28, 18].map((width, index) => (
              <Bone key={index} className="h-4" style={{ width: width * 4 }} />
            ))}
          </div>
          <CardBones lines={3} />
          <div className="rounded-xl border border-gris-150 bg-white p-6">
            <Bone className="mb-4 h-6 w-40" />
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <Bone key={item} className="h-40 rounded-lg" />
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-xl border border-gris-150 bg-white p-5">
            <Bone className="h-6 w-2/3" />
            <div className="flex gap-4">
              {[0, 1, 2].map((item) => (
                <Bone key={item} className="size-[68px] rounded-full" />
              ))}
            </div>
          </div>
          <CardBones lines={2} className="p-5" />
          <div className="flex flex-col gap-2.5 rounded-xl border border-gris-150 bg-white p-5">
            <Bone className="h-6 w-3/4" />
            {[0, 1, 2].map((item) => (
              <Bone key={item} className="h-10" />
            ))}
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((item) => (
                <Bone key={item} className="h-16" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HomeBones() {
  return (
    <div className="flex flex-col gap-6">
      <TitleBones />
      <Bone className="h-[68px] max-w-[700px] rounded-lg" />
      <div className="grid grid-cols-3 gap-6">
        {[0, 1, 2].map((item) => (
          <CardBones key={item} lines={2} className="p-4" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-6">
        <CardBones lines={5} className="h-80" />
        <div className="flex h-80 flex-col gap-3 rounded-xl border border-gris-150 bg-white p-6">
          <Bone className="h-6 w-1/3" />
          <Bone className="flex-1 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

function GenericBones() {
  return (
    <div className="flex flex-col gap-6">
      <TitleBones />
      <div className="grid grid-cols-3 gap-6">
        {[0, 1, 2].map((item) => (
          <CardBones key={item} lines={4} className="h-64" />
        ))}
      </div>
    </div>
  );
}
