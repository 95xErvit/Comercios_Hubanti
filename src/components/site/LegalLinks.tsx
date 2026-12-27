"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { openDocument } from "@/lib/documents";
import type { Site } from "@/lib/types";

/** Términos, tratamiento de datos y demás PDFs del pie. Solo aparecen los que ya tienen archivo. */
export function LegalLinks({ site, className, linkClass }: { site: Site; className?: string; linkClass?: string }) {
  const [missing, setMissing] = useState<string | null>(null);
  const documents = site.footer.legal.filter((document) => document.fileName);
  if (!documents.length) return null;
  return (
    <div className={className}>
      <ul aria-label="Documentos legales" className="flex flex-wrap gap-x-[1.25em] gap-y-[0.35em]">
        {documents.map((document) => (
          <li key={document.id}>
            <button
              type="button"
              onClick={async () => setMissing((await openDocument(document.id)) ? null : document.id)}
              className={cn(
                "cursor-pointer text-[0.75em] underline-offset-4 transition-opacity hover:underline focus-visible:outline-2 focus-visible:outline-offset-2",
                linkClass,
              )}
            >
              {document.title}
              <span className="sr-only"> (PDF, se abre en una pestaña nueva)</span>
            </button>
          </li>
        ))}
      </ul>
      {missing && (
        <p role="status" className="mt-[0.35em] text-[0.7em] opacity-80">
          Este documento no está disponible en este navegador.
        </p>
      )}
    </div>
  );
}
