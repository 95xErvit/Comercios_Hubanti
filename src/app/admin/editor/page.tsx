"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { WallEditor } from "@/components/panel/editor/WallEditor";

/** Editor de la página del comercio. ?editar=perfil abre el perfil; ?editar=practicas, la Huella verde. */
export default function EditorPage() {
  return (
    <Suspense>
      <EditorWithParams />
    </Suspense>
  );
}

function EditorWithParams() {
  const editar = useSearchParams().get("editar");
  // La llave reinicia el editor cuando se llega desde el menú con otro destino.
  return <WallEditor key={editar ?? "muro"} editar={editar} />;
}
