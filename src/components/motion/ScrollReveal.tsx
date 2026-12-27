"use client";

import { useEffect } from "react";

/**
 * Activa las entradas por scroll: cada elemento con `data-revelar` aparece cuando entra en pantalla
 * (una sola vez). Los estilos viven en globals.css y se apagan con prefers-reduced-motion.
 * Variantes: data-revelar="" (sube), "izquierda", "derecha", "zoom".
 */
export function ScrollReveal() {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-revelar]:not(.revelado)"));
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("revelado"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("revelado");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0, rootMargin: "0px 0px -24px 0px" },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return null;
}
